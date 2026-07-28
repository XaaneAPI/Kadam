/**
 * Paying for KadamOne Pro from inside the app.
 *
 * KadamOne never handles card numbers, UPI PINs or banking credentials. It builds a
 * payment request and hands it to the student's own UPI application, which is where
 * every credential is entered.
 *
 * Verification is the honest weak point of the direct-UPI route: the app cannot know
 * whether a payment actually completed. Until a gateway with a webhook is configured,
 * a paid subscription is confirmed by the owner, who issues an unlock code against the
 * reference below. The interface says exactly that rather than unlocking on trust.
 */

/** The owner's collection address. */
export const UPI_VPA = "macbeast789@oksbi";
export const UPI_PAYEE_NAME = "KadamOne";

export interface PaymentRequest {
  /** Deep link that opens the student's UPI application with the amount filled in. */
  link: string;
  /** Short human-readable code tying a payment to this device's request. */
  reference: string;
  amountPaise: number;
}

/**
 * A short reference the student quotes when claiming their subscription.
 *
 * Derived from the date and a random suffix. It is an identifier, not a secret, and
 * carries nothing personal.
 */
export function paymentReference(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  // Excludes O/0, I/1 and L, which people mistype when reading a code aloud.
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const random = new Uint8Array(4);
  crypto.getRandomValues(random);
  for (const byte of random) suffix += alphabet[byte % alphabet.length];
  return `KO-${year}${month}${day}-${suffix}`;
}

/**
 * Builds a UPI payment request.
 *
 * The amount is formatted in rupees to two decimals, which is what the UPI intent
 * specification expects — sending paise here would ask for a hundred times the price.
 */
export function buildPaymentRequest(
  amountPaise: number,
  now: Date = new Date(),
  vpa: string = UPI_VPA
): PaymentRequest {
  if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
    throw new Error("A payment amount must be a positive whole number of paise.");
  }
  const reference = paymentReference(now);
  const params = new URLSearchParams({
    pa: vpa,
    pn: UPI_PAYEE_NAME,
    am: (amountPaise / 100).toFixed(2),
    cu: "INR",
    tn: `KadamOne Pro ${reference}`
  });
  // URLSearchParams encodes a space as "+", and several UPI applications show that
  // literally in the payment note ("KadamOne+Pro"). Percent-encoding displays correctly.
  const query = params.toString().replace(/\+/g, "%20");
  return { link: `upi://pay?${query}`, reference, amountPaise };
}
