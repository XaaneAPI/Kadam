import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  PaymentsUnavailable,
  buildUpiLink,
  createOrder,
  paymentConfigFromEnvironment,
  verifyPaymentSignature
} from "./razorpay.js";

const config = {
  keyId: "rzp_test_key",
  keySecret: "test_secret",
  live: false,
  upiVpa: "owner@upi",
  upiName: "KadamOne"
};

describe("payment configuration", () => {
  it("keeps production capture disabled unless explicitly enabled", () => {
    expect(paymentConfigFromEnvironment({}).live).toBe(false);
    expect(paymentConfigFromEnvironment({ KADAMONE_PAYMENTS_LIVE: "1" }).live).toBe(false);
    expect(paymentConfigFromEnvironment({ KADAMONE_PAYMENTS_LIVE: "true" }).live).toBe(true);
  });

  it("carries no keys by default", () => {
    const resolved = paymentConfigFromEnvironment({});
    expect(resolved.keyId).toBeUndefined();
    expect(resolved.keySecret).toBeUndefined();
  });
});

describe("signature verification", () => {
  const orderId = "order_ABC123";
  const paymentId = "pay_XYZ789";
  const valid = createHmac("sha256", config.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  it("accepts a genuine signature", () => {
    expect(verifyPaymentSignature(orderId, paymentId, valid, config.keySecret)).toBe(true);
  });

  it("rejects a forged signature", () => {
    expect(verifyPaymentSignature(orderId, paymentId, "f".repeat(64), config.keySecret)).toBe(
      false
    );
  });

  it("rejects a signature meant for a different order", () => {
    const other = createHmac("sha256", config.keySecret)
      .update(`order_OTHER|${paymentId}`)
      .digest("hex");
    expect(verifyPaymentSignature(orderId, paymentId, other, config.keySecret)).toBe(false);
  });

  it("rejects anything missing rather than passing by default", () => {
    expect(verifyPaymentSignature("", paymentId, valid, config.keySecret)).toBe(false);
    expect(verifyPaymentSignature(orderId, paymentId, "", config.keySecret)).toBe(false);
    expect(verifyPaymentSignature(orderId, paymentId, valid, "")).toBe(false);
  });

  it("rejects a signature of the wrong length without throwing", () => {
    expect(verifyPaymentSignature(orderId, paymentId, "abc", config.keySecret)).toBe(false);
  });
});

describe("order creation", () => {
  it("refuses to run without keys", async () => {
    await expect(
      createOrder(49900, "receipt-1", { ...config, keyId: undefined, keySecret: undefined })
    ).rejects.toBeInstanceOf(PaymentsUnavailable);
  });

  it("refuses a non-positive or fractional amount", async () => {
    await expect(createOrder(0, "r", config)).rejects.toBeInstanceOf(PaymentsUnavailable);
    await expect(createOrder(-100, "r", config)).rejects.toBeInstanceOf(PaymentsUnavailable);
    await expect(createOrder(499.5, "r", config)).rejects.toBeInstanceOf(PaymentsUnavailable);
  });

  it("sends the amount in paise and returns the order id", async () => {
    let sentBody: string | undefined;
    const fakeFetch = (async (_url: string, init: RequestInit) => {
      sentBody = init.body as string;
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: "order_ABC123", amount: 44910 })
      } as unknown as Response;
    }) as unknown as typeof fetch;

    const order = await createOrder(44910, "receipt-9", config, fakeFetch);
    expect(order.orderId).toBe("order_ABC123");
    expect(order.amountPaise).toBe(44910);
    expect(JSON.parse(sentBody ?? "{}").amount).toBe(44910);
    expect(order.live).toBe(false);
  });

  it("surfaces a provider rejection instead of pretending it worked", async () => {
    const failing = (async () =>
      ({
        ok: false,
        status: 401,
        json: async () => ({})
      }) as unknown as Response) as unknown as typeof fetch;
    await expect(createOrder(49900, "r", config, failing)).rejects.toBeInstanceOf(
      PaymentsUnavailable
    );
  });
});

describe("UPI fallback link", () => {
  it("builds a payable intent with rupees, not paise", () => {
    const link = buildUpiLink(44910, "KO-2026-0001", config);
    expect(link).toContain("pa=owner%40upi");
    expect(link).toContain("am=449.10");
    expect(link).toContain("cu=INR");
    expect(link).toContain("KO-2026-0001");
  });

  it("refuses when no VPA is configured", () => {
    expect(() => buildUpiLink(49900, "ref", { ...config, upiVpa: undefined })).toThrow(
      PaymentsUnavailable
    );
  });
});
