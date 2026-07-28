/**
 * KadamOne Pro licensing.
 *
 * SECURITY NOTE — read before relying on this.
 * Codes are checked on the student's own device, so the values below travel inside
 * the installer and the JavaScript bundle. Hashing them keeps the plain strings out
 * of a casual `strings` dump or a search of the bundle; it does NOT make them secret.
 * Anyone determined can recover or bypass a client-side check.
 *
 * That is an accepted trade-off for offline seller demos. Before a public paid
 * launch, redemption should move behind `LicenceVerifier` (see below) so codes are
 * validated by the server, can be tied to a seller, and can be revoked when leaked.
 */

export type ProSource = "master_code" | "seller_code" | "purchase" | "none";

export interface Licence {
  pro: boolean;
  /** How Pro was obtained, so support can tell a demo unlock from a real purchase. */
  source: ProSource;
  /** ISO date the unlock happened. */
  activatedAt?: string;
  /** The code that was redeemed, kept for support and reconciliation. */
  redeemedCode?: string;
  /** Percentage discount held for the next purchase, 0 when none. */
  discountPercent: number;
  discountCode?: string;
}

export const FREE_LICENCE: Licence = {
  pro: false,
  source: "none",
  discountPercent: 0
};

/** Monthly price of KadamOne Pro in paise, so money is never held as a float. */
export const PRO_PRICE_PAISE = 14900;

/** How the price is billed, shown next to the amount so nobody expects a one-off charge. */
export const PRO_BILLING_PERIOD = "per month";

export type RedeemOutcome =
  | { kind: "pro_unlocked"; licence: Licence; message: string }
  | { kind: "discount_applied"; licence: Licence; message: string }
  | { kind: "already_pro"; message: string }
  | { kind: "invalid"; message: string };

/**
 * Obfuscation hash (FNV-1a, 32-bit). Chosen for being dependency-free and
 * synchronous. It is deliberately NOT presented as a security control.
 */
export function obfuscate(value: string): string {
  let hash = 0x811c9dc5;
  const normalised = value.trim().toUpperCase();
  for (let index = 0; index < normalised.length; index += 1) {
    hash ^= normalised.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

/**
 * Master code held by the owner and by people demonstrating or selling KadamOne.
 * It unlocks Pro in full so a seller can show every feature on any machine.
 */
const MASTER_CODE_HASHES = new Set([
  obfuscate("ADY100") // the owner's master unlock
]);

/** Codes that grant the standard 10% discount rather than unlocking Pro. */
const DISCOUNT_CODES: { hash: string; percent: number }[] = [
  { hash: obfuscate("KADAM10"), percent: 10 },
  { hash: obfuscate("STUDENT10"), percent: 10 },
  { hash: obfuscate("CAMPUS10"), percent: 10 }
];

/**
 * Applies a code a student or seller typed in.
 *
 * The comparison is on hashes so the accepted strings do not sit in the bundle in
 * readable form. Whitespace and letter case are ignored, because codes get copied
 * out of chat messages.
 */
export function redeemCode(rawCode: string, licence: Licence): RedeemOutcome {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { kind: "invalid", message: "Enter a code first." };
  }

  const hash = obfuscate(code);

  if (MASTER_CODE_HASHES.has(hash)) {
    if (licence.pro) {
      return { kind: "already_pro", message: "KadamOne Pro is already active on this device." };
    }
    return {
      kind: "pro_unlocked",
      message: "KadamOne Pro unlocked. Every Pro feature is now available on this device.",
      licence: {
        ...licence,
        pro: true,
        source: "master_code",
        activatedAt: new Date().toISOString(),
        redeemedCode: code
      }
    };
  }

  const discount = DISCOUNT_CODES.find((entry) => entry.hash === hash);
  if (discount) {
    if (licence.pro) {
      return {
        kind: "already_pro",
        message: "You already have Pro, so this discount is not needed."
      };
    }
    if (licence.discountCode === code) {
      return { kind: "invalid", message: "That discount is already applied." };
    }
    return {
      kind: "discount_applied",
      message: `${discount.percent}% discount applied. It will be used at checkout.`,
      licence: { ...licence, discountPercent: discount.percent, discountCode: code }
    };
  }

  return { kind: "invalid", message: "That code was not recognised. Check it and try again." };
}

/** Price after any held discount, in paise. */
export function priceAfterDiscount(licence: Licence, fullPricePaise = PRO_PRICE_PAISE): number {
  const percent = Math.min(100, Math.max(0, licence.discountPercent));
  // Round to whole paise, and never below zero.
  return Math.max(0, Math.round((fullPricePaise * (100 - percent)) / 100));
}

/** Formats paise as rupees for display, e.g. 44910 -> "₹449.10". */
export function formatPaise(paise: number): string {
  const rupees = Math.floor(paise / 100);
  const remainder = paise % 100;
  return remainder === 0 ? `₹${rupees}` : `₹${rupees}.${String(remainder).padStart(2, "0")}`;
}

/**
 * The seam a server-backed check would replace `redeemCode` through. Keeping the
 * shape here means moving redemption to the server later is a swap, not a rewrite.
 */
export interface LicenceVerifier {
  redeem(code: string, licence: Licence): Promise<RedeemOutcome>;
}

export class OfflineVerifier implements LicenceVerifier {
  async redeem(code: string, licence: Licence): Promise<RedeemOutcome> {
    return redeemCode(code, licence);
  }
}
