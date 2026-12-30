import { FLAT_SHIPPING_CENTS, cartTotalCents, priceCents } from "@/lib/prices";
import { discountCentsFor, lookupCoupon, normalizeCouponCode } from "@/lib/coupons";

export const NON_PEPTIDE_SLUGS = new Set(["water"]);

export type DiscountType = "bulk" | "coupon" | "none";

export type CartLine = { slug: string; quantity: number };

export function isPeptideVial(slug: string): boolean {
  return !NON_PEPTIDE_SLUGS.has(slug);
}

export function peptideVialCount(items: CartLine[]): number {
  return items.reduce((sum, item) => sum + (isPeptideVial(item.slug) ? item.quantity : 0), 0);
}

export function peptideSubtotalCents(items: CartLine[], prices: Record<string, number> = priceCents): number {
  return items.reduce((sum, item) => {
    if (!isPeptideVial(item.slug)) return sum;
    const price = prices[item.slug];
    if (!price || price <= 0) throw new Error("One or more products don't have a price yet. Please contact us to order.");
    return sum + price * item.quantity;
  }, 0);
}

export function bulkPercentOff(vialCount: number): number {
  if (vialCount >= 10) return 20;
  if (vialCount >= 5) return 10;
  return 0;
}

export function bulkOfferMessage(vialCount: number): string {
  if (vialCount >= 10) return "20% multi-vial discount applied";
  if (vialCount >= 5) {
    const remaining = 10 - vialCount;
    return `10% multi-vial discount applied — add ${remaining} more peptide vial${remaining === 1 ? "" : "s"} for 20% off`;
  }
  const remaining = 5 - vialCount;
  return `Add ${remaining} more peptide vial${remaining === 1 ? "" : "s"} for 10% off`;
}

export function bulkDiscountLabel(percentOff: number, vialCount: number): string {
  return `Multi-vial ${percentOff}% off (${vialCount} vial${vialCount === 1 ? "" : "s"})`;
}

export function checkoutOfferMessage(
  vialCount: number,
  appliedDiscountType: DiscountType,
  couponCode: string | null,
): string {
  if (appliedDiscountType === "coupon" && couponCode) {
    if (vialCount >= 10) return `${couponCode} applied — 20% off items`;
    if (vialCount >= 5) {
      const remaining = 10 - vialCount;
      return `${couponCode} is the better discount — add ${remaining} more peptide vial${remaining === 1 ? "" : "s"} for 20% off`;
    }
  }
  return bulkOfferMessage(vialCount);
}

export function checkoutOrderTotals(
  items: CartLine[],
  couponCode?: string | null,
  prices: Record<string, number> = priceCents,
) {
  const subtotalCents = cartTotalCents(items, prices);
  const vialCount = peptideVialCount(items);
  const peptideSubtotal = peptideSubtotalCents(items, prices);
  const bulkPercent = bulkPercentOff(vialCount);
  const bulkDiscountCents = bulkPercent ? discountCentsFor(peptideSubtotal, bulkPercent) : 0;

  const normalized = normalizeCouponCode(couponCode);
  let couponDiscountCents = 0;
  let couponPercentOff = 0;
  let couponLabel: string | null = null;
  let validCouponCode: string | null = null;
  if (normalized) {
    const applied = lookupCoupon(normalized, subtotalCents);
    if (!applied.valid) throw new Error(applied.error);
    couponDiscountCents = applied.discountCents;
    couponPercentOff = applied.percentOff;
    couponLabel = applied.label;
    validCouponCode = applied.code;
  }

  let appliedDiscountType: DiscountType = "none";
  let appliedDiscountCents = 0;
  let appliedDiscountLabel: string | null = null;
  let appliedCouponCode: string | null = null;
  let appliedPercentOff = 0;

  if (couponDiscountCents > bulkDiscountCents) {
    appliedDiscountType = "coupon";
    appliedDiscountCents = couponDiscountCents;
    appliedDiscountLabel = validCouponCode;
    appliedCouponCode = validCouponCode;
    appliedPercentOff = couponPercentOff;
  } else if (bulkDiscountCents > 0) {
    appliedDiscountType = "bulk";
    appliedDiscountCents = bulkDiscountCents;
    appliedDiscountLabel = bulkDiscountLabel(bulkPercent, vialCount);
    appliedPercentOff = bulkPercent;
  } else if (couponDiscountCents > 0) {
    appliedDiscountType = "coupon";
    appliedDiscountCents = couponDiscountCents;
    appliedDiscountLabel = validCouponCode;
    appliedCouponCode = validCouponCode;
    appliedPercentOff = couponPercentOff;
  }

  const couponEntered = Boolean(validCouponCode);
  const discountsDoNotStack =
    couponEntered && bulkDiscountCents > 0 && bulkDiscountCents >= couponDiscountCents;

  return {
    subtotalCents,
    peptideSubtotalCents: peptideSubtotal,
    peptideVialCount: vialCount,
    bulkPercentOff: bulkPercent,
    bulkDiscountCents,
    couponCode: validCouponCode,
    couponPercentOff,
    couponDiscountCents,
    couponLabel,
    appliedDiscountCents,
    appliedDiscountType,
    appliedDiscountLabel,
    appliedCouponCode,
    discountCents: appliedDiscountCents,
    percentOff: appliedPercentOff,
    label: appliedDiscountLabel,
    discountsDoNotStack,
    shippingCents: FLAT_SHIPPING_CENTS,
    totalCents: subtotalCents - appliedDiscountCents + FLAT_SHIPPING_CENTS,
    bulkOfferMessage: bulkOfferMessage(vialCount),
    offerMessage: checkoutOfferMessage(vialCount, appliedDiscountType, appliedCouponCode),
  };
}
