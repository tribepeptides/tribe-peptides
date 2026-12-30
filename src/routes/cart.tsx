import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaymentNote } from "@/components/site/PaymentNote";
import { useCart } from "@/lib/cart";
import { orderingEnabled } from "@/lib/site-config";
import { compounds } from "@/lib/compounds";
import { checkoutOrderTotals } from "@/lib/discounts";
import { FLAT_SHIPPING_CENTS, formatUsd, priceCents } from "@/lib/prices";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart — Tribe Peptide Research" },
      { name: "description", content: "Review your selected research compounds before checkout." },
      { property: "og:title", content: "Cart — Tribe Peptide Research" },
      { property: "og:description", content: "Review your selected research compounds before checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Cart,
});

function Cart() {
  const cart = useCart();
  const missing = cart.items.some((item) => !priceCents[item.slug]);
  const priced = cart.items.length > 0 && !missing;
  const totals = priced ? checkoutOrderTotals(cart.items) : null;
  const subtotal = totals?.subtotalCents ?? 0;
  const discountCents = totals?.appliedDiscountCents ?? 0;
  const total = totals?.totalCents ?? 0;

  if (!orderingEnabled) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-14 md:px-8">
        <p className="eyebrow text-primary">Tribe · Cart</p>
        <h1 className="mt-3 font-display text-4xl">Your selection</h1>
        <p className="mt-4 text-muted-foreground">
          Orders are not open yet. You can still browse the research catalog or send us a question.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/compounds">Browse compounds</Link>
        </Button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-14 md:px-8">
      <p className="eyebrow text-primary">Tribe · Cart</p>
      <h1 className="mt-3 font-display text-4xl">Your selection</h1>
      <p className="mt-4 text-muted-foreground">
        Pay with card, Apple Pay, Google Pay, or crypto. Totals are confirmed at checkout.
      </p>
      <PaymentNote />
      {priced && totals ? (
        <p role="status" className="mt-4 text-sm text-success">
          {totals.bulkOfferMessage}. Water 3 mL does not count toward this offer.
        </p>
      ) : null}
      <div className="mt-8 divide-y divide-border border-y border-border">
        {cart.items.map((item) => {
          const compound = compounds.find((entry) => entry.slug === item.slug);
          if (!compound) return null;
          const unit = priceCents[item.slug];
          return (
            <div key={item.slug} className="flex items-center gap-4 py-5">
              <img src={compound.image} alt={compound.name} className="size-20 rounded-sm object-cover" />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg">{compound.name}</h2>
                <p className="text-xs text-muted-foreground">{compound.catalog}</p>
                <p className="mt-1 text-sm text-primary">{unit ? formatUsd(unit * item.quantity) : "Contact to order"}</p>
              </div>
              <Input
                aria-label={`Quantity for ${compound.name}`}
                className="w-20"
                type="number"
                min={1}
                max={10000}
                value={item.quantity}
                onChange={(event) => cart.quantity(item.slug, Number(event.target.value))}
              />
              <Button
                variant="ghost"
                size="icon"
                title="Remove product"
                aria-label={`Remove ${compound.name}`}
                onClick={() => cart.remove(item.slug)}
              >
                <Trash2 />
              </Button>
            </div>
          );
        })}
      </div>
      {cart.items.length ? (
        <div className="mt-8">
          {missing ? (
            <p className="font-display text-2xl font-semibold tracking-tight">Contact to order — some prices are not set yet</p>
          ) : (
            <dl className="space-y-2 font-display font-semibold tracking-tight">
              <div className="flex items-baseline justify-between gap-4 text-base">
                <dt>Subtotal</dt>
                <dd>{formatUsd(subtotal)} USD</dd>
              </div>
              {totals?.appliedDiscountType === "bulk" ? (
                <div className="flex items-baseline justify-between gap-4 text-base">
                  <dt>Discount ({totals.appliedDiscountLabel})</dt>
                  <dd>-{formatUsd(discountCents)}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-4 text-base">
                <dt>Flat-rate shipping</dt>
                <dd>{formatUsd(FLAT_SHIPPING_CENTS)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3 text-2xl">
                <dt>Total</dt>
                <dd>{formatUsd(total)} USD</dd>
              </div>
            </dl>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/checkout">
                Continue to checkout
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/compounds">Continue browsing</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center">
          <ShoppingBag className="mx-auto size-10 text-primary" />
          <p className="mt-4">Your selection is empty.</p>
          <Button asChild variant="outline" className="mt-5">
            <Link to="/compounds">Browse compounds</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
