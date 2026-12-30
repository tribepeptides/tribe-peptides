export type CouponDefinition = {
  code: string;
  percentOff: number;
  label: string;
};

export type AppliedCoupon = {
  valid: true;
  code: string;
  percentOff: number;
  label: string;
  discountCents: number;
};

export type CouponLookup =
  | AppliedCoupon
  | { valid: false; error: string; discountCents: 0 };

/** Add or rename codes here. Keys must be uppercase. */
export const coupons: Record<string, CouponDefinition> = {
  FAMILY20: { code: "FAMILY20", percentOff: 20, label: "Family 20% off" },
};

export function normalizeCouponCode(input: string | null | undefined): string {
  return (input ?? "").trim().toUpperCase();
}

export function discountCentsFor(subtotalCents: number, percentOff: number): number {
  const subtotal = Number.isFinite(subtotalCents) ? Math.max(0, Math.trunc(subtotalCents)) : 0;
  const raw = Math.round(subtotal * (percentOff / 100));
  return Math.min(subtotal, Math.max(0, raw));
}

export function lookupCoupon(raw: string | null | undefined, subtotalCents = 0): CouponLookup {
  const code = normalizeCouponCode(raw);
  if (!code) {
    return { valid: false, error: "Enter a coupon code.", discountCents: 0 };
  }
  const coupon = coupons[code];
  if (!coupon) {
    return { valid: false, error: "That coupon code is not valid.", discountCents: 0 };
  }
  return {
    valid: true,
    code: coupon.code,
    percentOff: coupon.percentOff,
    label: coupon.label,
    discountCents: discountCentsFor(subtotalCents, coupon.percentOff),
  };
}
