import { describe, expect, it } from "vitest";
import { LicenceKeyError, issueLicenceKey, verifyLicenceKey } from "./licence-keys.js";

const env = { KADAMONE_LICENCE_SECRET: "a-long-enough-development-secret-value" };

describe("licence key issuance", () => {
  it("issues a key that verifies", () => {
    const key = issueLicenceKey("order_ABC123", env);
    expect(key.startsWith("KO-")).toBe(true);
    expect(verifyLicenceKey(key, env)).toBe(true);
  });

  it("is stable for the same order", () => {
    expect(issueLicenceKey("order_1", env)).toBe(issueLicenceKey("order_1", env));
  });

  it("issues different keys for different orders", () => {
    expect(issueLicenceKey("order_1", env)).not.toBe(issueLicenceKey("order_2", env));
  });

  it("tolerates the ways people retype a key", () => {
    const key = issueLicenceKey("order_ABC123", env);
    expect(verifyLicenceKey(key.toLowerCase(), env)).toBe(true);
    expect(verifyLicenceKey(`  ${key}  `, env)).toBe(true);
    expect(verifyLicenceKey(key.replace(/-/g, " - "), env)).toBe(true);
  });

  it("rejects a tampered signature", () => {
    const key = issueLicenceKey("order_ABC123", env);
    const parts = key.split("-");
    const tampered = `${parts[0]}-${parts[1]}-AAAAAAAAAA`;
    expect(verifyLicenceKey(tampered, env)).toBe(false);
  });

  it("rejects a key minted with a different secret", () => {
    const key = issueLicenceKey("order_ABC123", {
      KADAMONE_LICENCE_SECRET: "another-secret-value-long-enough"
    });
    expect(verifyLicenceKey(key, env)).toBe(false);
  });

  it("rejects malformed input rather than throwing", () => {
    expect(verifyLicenceKey("", env)).toBe(false);
    expect(verifyLicenceKey("not-a-key", env)).toBe(false);
    expect(verifyLicenceKey("KO-ONLYTWO", env)).toBe(false);
  });

  it("refuses to run without a strong secret", () => {
    expect(() => issueLicenceKey("order_1", {})).toThrow(LicenceKeyError);
    expect(() => issueLicenceKey("order_1", { KADAMONE_LICENCE_SECRET: "short" })).toThrow(
      LicenceKeyError
    );
  });

  it("requires an order id", () => {
    expect(() => issueLicenceKey("  ", env)).toThrow(LicenceKeyError);
  });
});
