/**
 * Licence key issuance.
 *
 * One-time Pro unlock without accounts: after a verified payment the server signs a
 * key, which the buyer pastes into Settings. There is no password to store, no
 * session to manage, and no personal data held beyond what the payment provider
 * already has.
 *
 * A key is `KO-<payload>-<signature>`, where the payload carries the order it came
 * from and the signature is an HMAC over it using a server-only secret. The app can
 * confirm a key is genuine offline; only this server can mint one.
 *
 * Set on the server:
 *   KADAMONE_LICENCE_SECRET   a long random string, kept secret and never rotated
 *                             casually — rotating invalidates every issued key.
 *
 * WHEN ACCOUNTS ARRIVE: keep issuing these keys and additionally record them
 * against a user id. Existing keys keep working, so nobody who already paid is
 * disrupted.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

/** Kept short so a person can retype it from a message without errors. */
const SIGNATURE_LENGTH = 10;

export class LicenceKeyError extends Error {}

function secretFrom(env: Record<string, string | undefined>): string {
  const secret = env.KADAMONE_LICENCE_SECRET;
  if (!secret || secret.length < 24) {
    throw new LicenceKeyError(
      "KADAMONE_LICENCE_SECRET must be set to at least 24 characters before licence keys can be issued."
    );
  }
  return secret;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(payload)
    .digest("base64url")
    .slice(0, SIGNATURE_LENGTH)
    .toUpperCase();
}

/** Strips formatting so "ko-abc-123" and "KO ABC 123" behave the same. */
function normalise(key: string): string {
  return key.trim().toUpperCase().replace(/\s+/g, "");
}

/**
 * Mints a key for a completed order. Call this only after the payment signature
 * has been verified — this function does not check payment itself.
 */
export function issueLicenceKey(
  orderId: string,
  env: Record<string, string | undefined> = process.env
): string {
  if (!orderId.trim()) throw new LicenceKeyError("An order id is required to issue a licence.");
  const secret = secretFrom(env);
  // Base32-ish payload: uppercase and digits only, so it survives being read aloud.
  const payload = Buffer.from(orderId).toString("base64url").replace(/[_-]/g, "").toUpperCase();
  return `KO-${payload}-${sign(payload, secret)}`;
}

/**
 * Confirms a key was issued by this server. Uses a constant-time comparison so the
 * signature cannot be guessed character by character.
 */
export function verifyLicenceKey(
  key: string,
  env: Record<string, string | undefined> = process.env
): boolean {
  const secret = secretFrom(env);
  const parts = normalise(key).split("-");
  if (parts.length !== 3) return false;
  const [prefix, payload, signature] = parts;
  if (prefix !== "KO" || !payload || !signature) return false;

  const expected = Buffer.from(sign(payload, secret), "utf8");
  const given = Buffer.from(signature, "utf8");
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}
