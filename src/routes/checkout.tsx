import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { PaymentNote } from "@/components/site/PaymentNote";
import { SignInToContinue } from "@/components/site/SignInToContinue";
import { logoutAccount } from "@/lib/auth-client";
import { checkoutGate } from "@/lib/checkout-gate";
import { useAuthSession } from "@/lib/use-auth-session";
import { useCart } from "@/lib/cart";
import { orderingEnabled } from "@/lib/site-config";
import { compounds } from "@/lib/compounds";
import { lookupCoupon } from "@/lib/coupons";
import { checkoutOrderTotals } from "@/lib/discounts";
import { FLAT_SHIPPING_CENTS, formatUsd, priceCents } from "@/lib/prices";
import { startCaravelCheckout } from "@/lib/checkout.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Tribe Peptide Research" },
      {
        name: "description",
        content: "Pay for research compounds with card, Apple Pay, Google Pay, or crypto.",
      },
      { property: "og:title", content: "Checkout — Tribe Peptide Research" },
      {
        property: "og:description",
        content: "Pay for research compounds with card, Apple Pay, Google Pay, or crypto.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

function Checkout() {
  const cart = useCart();
  const { user, ready } = useAuthSession();
  const submit = useServerFn(startCaravelCheckout);
  const [confirmed, setConfirmed] = useState(false);
  const [requestKey, setRequestKey] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState("");
  const mutation = useMutation({
    mutationFn: (data: unknown) => submit({ data }),
    onSuccess: (result) => {
      window.location.href = result.checkoutUrl;
    },
  });
  const missing = cart.items.some((item) => !priceCents[item.slug]);
  const priced = cart.items.length > 0 && !missing;
  const totals = priced ? checkoutOrderTotals(cart.items, appliedCoupon) : null;
  const subtotal = totals?.subtotalCents ?? 0;
  const discountCents = totals?.appliedDiscountCents ?? 0;
  const total = totals?.totalCents ?? 0;
  const gate = checkoutGate(ready, Boolean(user));

  function applyCoupon() {
    const result = lookupCoupon(couponInput, subtotal);
    if (!result.valid) {
      setAppliedCoupon(null);
      setCouponError(result.error);
      return;
    }
    setAppliedCoupon(result.code);
    setCouponInput(result.code);
    setCouponError("");
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const key = requestKey || crypto.randomUUID();
    setRequestKey(key);
    mutation.mutate({
      items: cart.items,
      name: values.get("name"),
      email: values.get("email"),
      address: values.get("address"),
      note: values.get("note") ?? "",
      confirm: confirmed,
      requestKey: key,
      couponCode: appliedCoupon ?? undefined,
    });
  }

  async function handleSignOut() {
    await logoutAccount();
  }

  if (!orderingEnabled) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20">
        <h1 className="font-display text-4xl">Checkout</h1>
        <p className="mt-4 text-muted-foreground">
          Orders are not open yet. Your selection is saved, and you can still browse the research catalog or send us a
          question.
        </p>
        <Button asChild variant="outline" className="mt-7">
          <Link to="/compounds">Browse compounds</Link>
        </Button>
      </section>
    );
  }

  if (gate === "loading") {
    return (
      <section className="mx-auto max-w-2xl px-4 py-14 md:px-8 md:py-16">
        <p className="text-sm text-muted-foreground">Checking your researcher account…</p>
      </section>
    );
  }

  if (gate === "sign-in") {
    return (
      <section className="mx-auto max-w-2xl px-4 py-14 md:px-8 md:py-16">
        <SignInToContinue
          copy="Ordering is limited to research use only. Sign in or create a researcher account to continue to checkout."
          redirectTo="/checkout"
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 md:px-8">
      <p className="eyebrow text-primary">Tribe · Checkout</p>
      <h1 className="mt-3 font-display text-4xl">Checkout</h1>
      <p className="mt-4 text-muted-foreground">
        Review your order, then pay with card, Apple Pay, Google Pay, or crypto on the secure Caravel Pay page.
      </p>
      {user ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Signed in as {user.email}
          {" · "}
          <button type="button" onClick={() => void handleSignOut()} className="text-primary underline-offset-4 hover:underline">
            Sign out
          </button>
        </p>
      ) : null}
      <PaymentNote totalCents={priced ? total : undefined} />
      {!cart.items.length ? (
        <Button asChild variant="outline" className="mt-8">
          <Link to="/compounds">Choose compounds</Link>
        </Button>
      ) : (
        <div className="mt-9 grid gap-10 md:grid-cols-[1.3fr_1fr]">
          <form onSubmit={send} className="space-y-5">
            <label className="block space-y-2 text-sm">
              Full name
              <Input name="name" required maxLength={150} autoComplete="name" defaultValue={user?.fullName ?? ""} />
            </label>
            <label className="block space-y-2 text-sm">
              Email
              <Input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={user?.email ?? ""} />
            </label>
            <label className="block space-y-2 text-sm">
              Shipping address
              <Textarea name="address" required maxLength={1000} autoComplete="street-address" />
            </label>
            <label className="block space-y-2 text-sm">
              Notes (optional)
              <Textarea name="note" maxLength={2000} />
            </label>
            <label className="flex items-start gap-3 text-sm leading-relaxed">
              <Checkbox checked={confirmed} onCheckedChange={(value) => setConfirmed(value === true)} className="mt-1" />
              <span>I confirm this request is for qualified research use only, not human or veterinary use.</span>
            </label>
            {mutation.error ? (
              <p role="alert" className="text-sm text-primary">
                {mutation.error.message}
              </p>
            ) : null}
            <Button type="submit" disabled={!confirmed || missing || mutation.isPending}>
              <Send />
              {mutation.isPending ? "Opening payment…" : "Continue to payment"}
            </Button>
          </form>
          <aside className="border-t border-border pt-5 md:border-l md:border-t-0 md:pl-7 md:pt-0">
            <h2 className="font-display text-2xl">Order summary</h2>
            <div className="mt-4 space-y-5">
              {cart.items.map((item) => {
                const compound = compounds.find((entry) => entry.slug === item.slug);
                return (
                  compound && (
                    <div key={item.slug} className="flex gap-3">
                      <img src={compound.image} alt={compound.name} className="size-16 rounded-sm object-cover" />
                      <div className="min-w-0 text-sm">
                        <p>{compound.name}</p>
                        <p className="mt-1 text-muted-foreground">Quantity: {item.quantity}</p>
                        <p className="text-xs text-primary">
                          {priceCents[item.slug]
                            ? formatUsd((priceCents[item.slug] ?? 0) * item.quantity)
                            : "Contact to order"}
                        </p>
                      </div>
                    </div>
                  )
                );
              })}
            </div>
            {missing ? (
              <p className="mt-5 border-t border-border pt-4 font-display text-xl font-semibold tracking-tight">
                Contact to order — some prices are not set yet
              </p>
            ) : (
              <>
                <div className="mt-5 border-t border-border pt-4">
                  <label className="block space-y-2 text-sm" htmlFor="coupon-code">
                    Coupon code
                    <div className="flex gap-2">
                      <Input
                        id="coupon-code"
                        value={couponInput}
                        onChange={(event) => setCouponInput(event.target.value)}
                        maxLength={40}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="Enter code"
                        disabled={Boolean(appliedCoupon)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            if (!appliedCoupon) applyCoupon();
                          }
                        }}
                      />
                      {appliedCoupon ? (
                        <Button type="button" variant="outline" onClick={removeCoupon}>
                          Remove
                        </Button>
                      ) : (
                        <Button type="button" variant="outline" onClick={applyCoupon}>
                          Apply
                        </Button>
                      )}
                    </div>
                  </label>
                  {totals ? (
                    <p role="status" className="mt-3 text-sm text-success">
                      {totals.offerMessage}. Water 3 mL does not count toward this offer.
                    </p>
                  ) : null}
                  {appliedCoupon && totals?.appliedDiscountType === "coupon" ? (
                    <p role="status" className="mt-2 text-sm text-success">
                      {appliedCoupon} applied — {totals.couponPercentOff}% off items
                    </p>
                  ) : null}
                  {appliedCoupon && totals?.discountsDoNotStack ? (
                    <p role="status" className="mt-2 text-sm text-success">
                      Best discount applied — discounts don't stack
                    </p>
                  ) : null}
                  {couponError ? (
                    <p role="alert" className="mt-2 text-sm text-primary">
                      {couponError}
                    </p>
                  ) : null}
                </div>
                <dl className="mt-5 space-y-2 border-t border-border pt-4 font-display font-semibold tracking-tight">
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <dt>Subtotal</dt>
                    <dd>{formatUsd(subtotal)} USD</dd>
                  </div>
                  {totals && totals.appliedDiscountCents > 0 ? (
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                      <dt>
                        {totals.appliedDiscountType === "coupon"
                          ? `Discount (${totals.appliedCouponCode}, ${totals.couponPercentOff}% off)`
                          : `Discount (${totals.appliedDiscountLabel})`}
                      </dt>
                      <dd>-{formatUsd(discountCents)}</dd>
                    </div>
                  ) : null}
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <dt>Flat-rate shipping</dt>
                    <dd>{formatUsd(FLAT_SHIPPING_CENTS)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 pt-2 text-xl">
                    <dt>Total</dt>
                    <dd>{formatUsd(total)} USD</dd>
                  </div>
                </dl>
              </>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              You will choose card, Apple Pay, Google Pay, or crypto on the next page.
            </p>
            <Button asChild variant="link" className="mt-3 px-0">
              <Link to="/cart">Edit selection</Link>
            </Button>
          </aside>
        </div>
      )}
    </section>
  );
}
