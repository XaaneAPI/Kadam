import { describe, expect, it } from "vitest";
import {
  FREE_LICENCE,
  PRO_BILLING_PERIOD,
  PRO_PRICE_PAISE,
  formatPaise,
  obfuscate,
  priceAfterDiscount,
  redeemCode
} from "./licence";

describe("Pro licensing", () => {
  it("unlocks Pro with the owner's master code", () => {
    const result = redeemCode("ADY100", FREE_LICENCE);
    expect(result.kind).toBe("pro_unlocked");
    if (result.kind !== "pro_unlocked") return;
    expect(result.licence.pro).toBe(true);
    expect(result.licence.source).toBe("master_code");
    expect(result.licence.activatedAt).toBeTruthy();
  });

  it("accepts the master code regardless of case and stray spacing", () => {
    // Sellers copy codes out of chat messages.
    expect(redeemCode("  ady100 ", FREE_LICENCE).kind).toBe("pro_unlocked");
    expect(redeemCode("Ady100", FREE_LICENCE).kind).toBe("pro_unlocked");
  });

  it("applies a 10% discount instead of unlocking Pro", () => {
    const result = redeemCode("KADAM10", FREE_LICENCE);
    expect(result.kind).toBe("discount_applied");
    if (result.kind !== "discount_applied") return;
    expect(result.licence.pro).toBe(false);
    expect(result.licence.discountPercent).toBe(10);
  });

  it("rejects an unknown code without changing the licence", () => {
    const result = redeemCode("NOPE123", FREE_LICENCE);
    expect(result.kind).toBe("invalid");
    expect(FREE_LICENCE.pro).toBe(false);
  });

  it("rejects an empty code", () => {
    expect(redeemCode("   ", FREE_LICENCE).kind).toBe("invalid");
  });

  it("does not re-apply the same discount twice", () => {
    const first = redeemCode("KADAM10", FREE_LICENCE);
    expect(first.kind).toBe("discount_applied");
    if (first.kind !== "discount_applied") return;
    expect(redeemCode("KADAM10", first.licence).kind).toBe("invalid");
  });

  it("tells an existing Pro user that a code is unnecessary", () => {
    const pro = redeemCode("ADY100", FREE_LICENCE);
    if (pro.kind !== "pro_unlocked") throw new Error("expected unlock");
    expect(redeemCode("ADY100", pro.licence).kind).toBe("already_pro");
    expect(redeemCode("KADAM10", pro.licence).kind).toBe("already_pro");
  });

  it("keeps the accepted codes out of the bundle in readable form", () => {
    // The hash must not be reversible by reading it, and must differ per code.
    expect(obfuscate("ADY100")).not.toContain("ADY");
    expect(obfuscate("ADY100")).not.toBe(obfuscate("KADAM10"));
  });
});

describe("Pro pricing", () => {
  it("charges full price with no discount", () => {
    expect(priceAfterDiscount(FREE_LICENCE)).toBe(PRO_PRICE_PAISE);
  });

  it("takes 10% off when a discount is held", () => {
    const discounted = { ...FREE_LICENCE, discountPercent: 10 };
    expect(priceAfterDiscount(discounted)).toBe(13410);
    expect(priceAfterDiscount(discounted, 49900)).toBe(44910);
  });

  it("prices Pro at 149 rupees a month", () => {
    expect(PRO_PRICE_PAISE).toBe(14900);
    expect(formatPaise(PRO_PRICE_PAISE)).toBe("₹149");
    expect(PRO_BILLING_PERIOD).toBe("per month");
  });

  it("never produces a negative price", () => {
    expect(priceAfterDiscount({ ...FREE_LICENCE, discountPercent: 250 }, 49900)).toBe(0);
  });

  it("formats paise as rupees", () => {
    expect(formatPaise(49900)).toBe("₹499");
    expect(formatPaise(44910)).toBe("₹449.10");
    expect(formatPaise(44905)).toBe("₹449.05");
  });
});
