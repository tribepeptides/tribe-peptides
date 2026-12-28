import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { CheckCircle, Clock3, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { formatUsd } from "@/lib/prices";
import { getCheckoutReturnStatus } from "@/lib/checkout.functions";

type ReturnSearch = { order?: string };

export const Route = createFileRoute("/checkout/return")({
  validateSearch: (search: Record<string, unknown>): ReturnSearch => {
    const order = typeof search.order === "string" ? search.order : undefined;
    return order ? { order } : {};
  },
  loaderDeps: ({ search }) => ({ order: search.order }),
  loader: async ({ deps }) => {
    if (!deps.order || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(deps.order)) {
      return { found: false as const };
    }
    return getCheckoutReturnStatus({ data: { orderId: deps.order } });
  },
  head: () => ({
    meta: [
      { title: "Order status — Tribe Peptide Research" },
      { name: "description", content: "Payment status for your Tribe Peptide Research order." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutReturn,
});

function statusCopy(status: string, test: boolean) {
  if (test && (status === "test_paid" || status === "paid")) {
    return {
      title: "Test checkout complete",
      body: "This was a test payment. No money moved, and the order will not be fulfilled.",
      tone: "test" as const,
    };
  }
  switch (status) {
    case "paid":
      return {
        title: "Payment received",
        body: "Your payment is confirmed. We will prepare the order for dispatch.",
        tone: "paid" as const,
      };
    case "awaiting_payment":
    case "confirming":
      return {
        title: "Payment is confirming",
        body: "We are checking the payment with Caravel Pay. This page updates from the payment record, not from the return link alone.",
        tone: "pending" as const,
      };
    case "underpaid":
    case "shortfall":
      return {
        title: "Payment incomplete",
        body: "The amount received was less than the order total. Contact us with your order reference before sending anything else.",
        tone: "problem" as const,
      };
    case "expired":
      return {
        title: "Checkout expired",
        body: "This payment window closed before the order was paid. You can return to the cart and start checkout again.",
        tone: "problem" as const,
      };
    case "review":
      return {
        title: "Payment under review",
        body: "Caravel Pay is reviewing this payment. We will update the order once that review finishes.",
        tone: "pending" as const,
      };
    default:
      return {
        title: "Order status",
        body: "Here is the latest status recorded for this order.",
        tone: "pending" as const,
      };
  }
}

function CheckoutReturn() {
  const data = Route.useLoaderData();
  const cart = useCart();
  const paid = data.found && (data.status === "paid" || data.status === "test_paid");

  useEffect(() => {
    if (paid) cart.clear();
    // Clear the local cart once the server confirms this order is paid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paid]);

  if (!data.found) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20">
        <h1 className="font-display text-4xl">Order not found</h1>
        <p className="mt-4 text-muted-foreground">We could not find that order. Return to the cart to start checkout again.</p>
        <Button asChild variant="outline" className="mt-7">
          <Link to="/cart">Back to cart</Link>
        </Button>
      </section>
    );
  }

  const copy = statusCopy(data.status, data.test);
  const Icon = copy.tone === "paid" ? CheckCircle : copy.tone === "problem" ? AlertCircle : Clock3;

  return (
    <section className="mx-auto max-w-3xl px-5 py-20">
      <Icon className="size-12 text-primary" />
      <h1 className="mt-5 font-display text-4xl">{copy.title}</h1>
      <p className="mt-4 text-muted-foreground">{copy.body}</p>
      <p className="mt-6 text-sm">Order reference: {data.orderId}</p>
      <p className="mt-2 text-sm">Status: {data.status.replaceAll("_", " ")}</p>
      <p className="mt-2 text-sm">Total: {formatUsd(data.totalCents)} USD</p>
      {data.test ? <p className="mt-2 text-sm text-primary">Test mode: this checkout is not a real payment.</p> : null}
      {data.payoutTxHash ? <p className="mt-2 break-all text-sm">Payout transaction: {data.payoutTxHash}</p> : null}
      <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
        {data.items.map((item) => (
          <li key={`${item.name}-${item.quantity}`}>
            {item.name} × {item.quantity}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/compounds">Back to compounds</Link>
        </Button>
        {data.status === "expired" || data.status === "awaiting_payment" ? (
          <Button asChild variant="outline">
            <Link to="/cart">Return to cart</Link>
          </Button>
        ) : null}
      </div>
    </section>
  );
}
