/**
 * KadamOne Pro payments.
 *
 * Uses Razorpay, which covers UPI (plus cards and net banking) through one
 * integration. The important property is that the *server* decides whether a
 * payment happened: the client never gets to assert it.
 *
 * Flow:
 *   1. Client asks this server to create an order for the discounted amount.
 *   2. Client opens Razorpay checkout (or a UPI intent) with that order id.
 *   3. Razorpay returns a signature; the server verifies it with the key secret.
 *   4. Only a verified signature issues a Pro licence.
 *
 * KadamOne never sees, stores or transmits card or UPI credentials — those are
 * entered in Razorpay's own interface or the student's UPI app.
 *
 * Configure on the server only (never in the repository):
 *   RAZORPAY_KEY_ID
 *   RAZORPAY_KEY_SECRET
 *   KADAMONE_PAYMENTS_LIVE=true   to leave test mode
 *   KADAMONE_UPI_VPA              your VPA, for the direct-UPI fallback
 *   KADAMONE_UPI_NAME             payee name shown in the UPI app
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export interface PaymentConfig {
  keyId?: string;
  keySecret?: string;
  live: boolean;
  upiVpa?: string;
  upiName: string;
}

export function paymentConfigFromEnvironment(
  env: Record<string, string | undefined> = process.env
): PaymentConfig {
  return {
    keyId: env.RAZORPAY_KEY_ID,
    keySecret: env.RAZORPAY_KEY_SECRET,
    // Production capture stays off unless it is deliberately switched on.
    live: env.KADAMONE_PAYMENTS_LIVE === "true",
    // The owner's collection address. It is a receiving address, not a credential,
    // but it is still published to anyone who pays — override it per deployment
    // rather than editing this default.
    upiVpa: env.KADAMONE_UPI_VPA ?? "macbeast789@oksbi",
    upiName: env.KADAMONE_UPI_NAME ?? "KadamOne"
  };
}

export class PaymentsUnavailable extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "PaymentsUnavailable";
  }
}

export interface CreatedOrder {
  orderId: string;
  amountPaise: number;
  currency: "INR";
  keyId: string;
  live: boolean;
}

/**
 * Creates a Razorpay order for the given amount.
 *
 * `amountPaise` is decided by the caller from the server-side price list — never
 * taken from the client, or a discount could be forged by editing the request.
 */
export async function createOrder(
  amountPaise: number,
  receipt: string,
  config: PaymentConfig,
  fetchImpl: typeof fetch = fetch
): Promise<CreatedOrder> {
  if (!config.keyId || !config.keySecret) {
    throw new PaymentsUnavailable("Payments are not configured on this server.");
  }
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    throw new PaymentsUnavailable("A payment amount must be a positive whole number of paise.");
  }

  const auth = Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64");
  const response = await fetchImpl("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Basic ${auth}` },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: { product: "KadamOne Pro" }
    }),
    signal: AbortSignal.timeout(20_000)
  });

  if (!response.ok) {
    throw new PaymentsUnavailable(`The payment provider rejected the order (${response.status}).`);
  }
  const order = (await response.json()) as { id?: string; amount?: number };
  if (!order.id) throw new PaymentsUnavailable("The payment provider returned no order id.");

  return {
    orderId: order.id,
    amountPaise: order.amount ?? amountPaise,
    currency: "INR",
    keyId: config.keyId,
    live: config.live
  };
}

/**
 * Verifies the signature Razorpay returns after a successful payment.
 *
 * Uses a constant-time comparison so the check cannot be probed byte by byte.
 * A payment is only real if this returns true.
 */
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;

  const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");

  const given = Buffer.from(signature, "utf8");
  const mine = Buffer.from(expected, "utf8");
  if (given.length !== mine.length) return false;
  return timingSafeEqual(given, mine);
}

/**
 * Builds a UPI intent link for paying directly to the owner's VPA.
 *
 * This is the fallback for when a gateway account is not set up. It gets a student
 * to a payment screen, but nothing here proves the payment happened — the amount
 * and note are only a request. Do not grant Pro from this alone; reconcile against
 * the bank or use the gateway flow above.
 */
export function buildUpiLink(
  amountPaise: number,
  reference: string,
  config: PaymentConfig
): string {
  if (!config.upiVpa) {
    throw new PaymentsUnavailable("No UPI address is configured on this server.");
  }
  const rupees = (amountPaise / 100).toFixed(2);
  const params = new URLSearchParams({
    pa: config.upiVpa,
    pn: config.upiName,
    am: rupees,
    cu: "INR",
    tn: `KadamOne Pro ${reference}`
  });
  return `upi://pay?${params.toString()}`;
}
