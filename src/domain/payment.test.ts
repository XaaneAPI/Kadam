import { describe, expect, it } from "vitest";
import { UPI_VPA, buildPaymentRequest, paymentReference } from "./payment";
import { PRO_PRICE_PAISE } from "./licence";

describe("UPI payment request", () => {
  it("asks for rupees, not paise", () => {
    // The classic failure here is sending 14900, which asks for Rs 14,900.
    const request = buildPaymentRequest(PRO_PRICE_PAISE);
    expect(request.link).toContain("am=149.00");
    expect(request.link).not.toContain("am=14900");
  });

  it("pays the configured collection address", () => {
    expect(buildPaymentRequest(14900).link).toContain(encodeURIComponent(UPI_VPA));
  });

  it("declares the currency and a readable note", () => {
    const request = buildPaymentRequest(14900);
    expect(request.link).toContain("cu=INR");
    expect(decodeURIComponent(request.link)).toContain("KadamOne Pro KO-");
  });

  it("carries the reference so a payment can be matched to a request", () => {
    const request = buildPaymentRequest(14900);
    expect(decodeURIComponent(request.link)).toContain(request.reference);
  });

  it("formats a discounted amount correctly", () => {
    expect(buildPaymentRequest(13410).link).toContain("am=134.10");
  });

  it("refuses an invalid amount rather than asking for zero", () => {
    expect(() => buildPaymentRequest(0)).toThrow();
    expect(() => buildPaymentRequest(-100)).toThrow();
    expect(() => buildPaymentRequest(149.5)).toThrow();
  });
});

describe("payment reference", () => {
  it("encodes the date and stays readable", () => {
    const reference = paymentReference(new Date(2026, 6, 29));
    expect(reference).toMatch(/^KO-20260729-[A-Z2-9]{4}$/);
  });

  it("avoids characters people confuse when retyping", () => {
    for (let i = 0; i < 40; i += 1) {
      const suffix = paymentReference().split("-")[2] ?? "";
      expect(suffix).not.toMatch(/[OIL01]/);
    }
  });

  it("is different each time, so two requests never collide", () => {
    const seen = new Set(Array.from({ length: 25 }, () => paymentReference()));
    expect(seen.size).toBeGreaterThan(20);
  });
});
