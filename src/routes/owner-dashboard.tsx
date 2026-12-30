import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Package, RefreshCw, Save, Search, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { listOwnerOrders, reviewOwnerOrder, sendTestOrderAlert } from "@/lib/order.functions";
import type { OrderRecord } from "@/lib/orders.server";
import { compounds } from "@/lib/compounds";
import { formatUsd } from "@/lib/prices";
import salmon from "@/assets/salmon-emblem.png";

const fulfillmentStatuses = ["new", "processing", "shipped", "delivered", "canceled"] as const;
const ordersQuery = queryOptions({ queryKey: ["owner-orders"], queryFn: () => listOwnerOrders() });
const label = (value: string) => value.replaceAll("_", " ").replace(/^\w/, (letter) => letter.toUpperCase());
const orderRef = (order: OrderRecord) => order.id.slice(0, 8).toUpperCase();

export const Route = createFileRoute("/owner-dashboard")({
  head: () => ({
    meta: [
      { title: "Owner Orders — Tribe Peptide Research" },
      { name: "description", content: "Private owner order review and fulfillment for Tribe Peptide Research." },
      { property: "og:title", content: "Owner Orders — Tribe Peptide Research" },
      { property: "og:description", content: "Private owner order review and fulfillment for Tribe Peptide Research." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OwnerDashboard,
});

function OwnerDashboard() {
  const { data, isLoading, refetch } = useQuery(ordersQuery);
  const queryClient = useQueryClient();
  const review = useServerFn(reviewOwnerOrder);
  const sendTest = useServerFn(sendTestOrderAlert);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const update = useMutation({
    mutationFn: (value: unknown) => review({ data: value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ordersQuery.queryKey });
      setSelectedId(null);
      setNotice("Order review saved.");
    },
  });
  const testAlert = useMutation({
    mutationFn: () => sendTest(),
    onSuccess: (result) => {
      setNotice(result.ok ? "Test alert sent." : result.error);
    },
  });

  if (isLoading || !data) {
    return (
      <section className="mx-auto max-w-5xl px-5 py-20">
        <p className="text-sm text-muted-foreground">Loading owner orders…</p>
      </section>
    );
  }

  if (!data.allowed) {
    return (
      <section className="mx-auto max-w-5xl px-5 py-20">
        <ShieldCheck className="mb-5 size-10 text-primary" />
        <h1 className="font-display text-4xl">Owner access required</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Orders are private. Sign in with an owner email — levi@mytribepeptides.com or
          tribepeptides@gmail.com — to review paid orders and fulfillment.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/researcher-login" search={{ redirect: "/owner-dashboard" }}>
              Sign in
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Back to the storefront</Link>
          </Button>
        </div>
      </section>
    );
  }

  const orders = data.orders;
  const selected = orders.find((order) => order.id === selectedId);
  const filtered = orders.filter((order) => {
    const haystack = `${orderRef(order)} ${order.customer_name} ${order.customer_email} ${order.tracking_number} ${order.coupon_code ?? ""} ${order.discount_label ?? ""} ${JSON.stringify(order.items)}`.toLowerCase();
    return (status === "all" || order.fulfillment_status === status) && haystack.includes(search.toLowerCase());
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <div className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-7">
        <div className="flex items-center gap-4">
          <img src={salmon} alt="" className="size-14 object-contain" />
          <div>
            <p className="eyebrow text-primary">Tribe · Owner workspace</p>
            <h1 className="mt-1 font-display text-4xl">Orders</h1>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => testAlert.mutate()} disabled={testAlert.isPending}>
            {testAlert.isPending ? "Sending…" : "Send test alert"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-6 border-b border-border py-7 md:grid-cols-4">
        {[
          { title: "Total orders", count: orders.length },
          { title: "Paid", count: orders.filter((order) => order.status === "paid" || order.status === "test_paid").length },
          { title: "New / To ship", count: orders.filter((order) => order.fulfillment_status === "new").length },
          { title: "Shipped", count: orders.filter((order) => order.fulfillment_status === "shipped").length },
        ].map((metric) => (
          <div key={metric.title}>
            <p className="text-sm text-muted-foreground">{metric.title}</p>
            <p className="mt-2 font-display text-4xl tabular-nums">{metric.count}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 py-6">
        <div className="relative min-w-0 flex-1 basis-64">
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            aria-label="Search orders"
            placeholder="Search orders, customers, or tracking"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label="Filter fulfillment status" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {fulfillmentStatuses.map((value) => (
              <SelectItem value={value} key={value}>
                {label(value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          aria-label="Refresh orders"
          title="Refresh orders"
          onClick={() => void refetch()}
        >
          <RefreshCw />
        </Button>
      </div>

      {notice ? (
        <p role="status" className="mb-4 text-sm text-primary">
          {notice}
        </p>
      ) : null}

      {filtered.length ? (
        <div className="overflow-x-auto border-y border-border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface text-muted-foreground">
              <tr>
                {["Order", "Customer", "Total", "Payment", "Fulfillment", ""].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-t border-border">
                  <td className="px-4 py-4">
                    <p className="font-semibold">{orderRef(order)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {order.created_at ? new Date(order.created_at).toLocaleDateString() : "—"}
                    </p>
                  </td>
                  <td className="max-w-64 break-words px-4 py-4">
                    <p>{order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{order.customer_email}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-display tabular-nums">
                    {formatUsd(order.total_cents)}
                    <span className="ml-1 text-xs text-muted-foreground">{order.currency}</span>
                    {order.discount_cents > 0 ? (
                      <p className="mt-1 text-xs font-sans font-normal text-muted-foreground">
                        {order.discount_label ?? order.coupon_code ?? "Discount"} · −{formatUsd(order.discount_cents)}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-4">{label(order.status)}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex border border-primary/30 bg-primary/10 px-2 py-1 text-xs text-primary">
                      {label(order.fulfillment_status)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Review ${orderRef(order)}`}
                      onClick={() => {
                        update.reset();
                        setSelectedId(order.id);
                      }}
                    >
                      Review
                      <ArrowUpRight />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-16 text-center">
          <Package className="mx-auto size-10 text-primary" />
          <h2 className="mt-4 font-display text-2xl">{orders.length ? "No matching orders" : "No orders yet"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {orders.length ? "No orders match the current search and status." : "Paid checkout orders will appear here."}
          </p>
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open && !update.isPending) setSelectedId(null);
        }}
      >
        <DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto">
          {selected ? (
            <>
              <DialogTitle>{orderRef(selected)}</DialogTitle>
              <DialogDescription>
                {selected.created_at ? new Date(selected.created_at).toLocaleString() : "Order"} ·{" "}
                {formatUsd(selected.total_cents)} {selected.currency}
                {selected.discount_cents > 0
                  ? ` · ${selected.discount_label ?? selected.coupon_code ?? "Discount"} (−${formatUsd(selected.discount_cents)})`
                  : ""}
              </DialogDescription>
              <OrderReview
                key={selected.id}
                order={selected}
                busy={update.isPending}
                onSave={async (value) => {
                  try {
                    await update.mutateAsync(value);
                  } catch {
                    /* Error is displayed below. */
                  }
                }}
              />
              {update.error ? (
                <p role="alert" className="text-sm text-primary">
                  {update.error.message}
                </p>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function OrderReview({
  order,
  busy,
  onSave,
}: {
  order: OrderRecord;
  busy: boolean;
  onSave: (value: unknown) => Promise<void>;
}) {
  const [fulfillment, setFulfillment] = useState(order.fulfillment_status);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    await onSave({
      id: order.id,
      fulfillment_status: fulfillment,
      tracking_number: values.get("tracking_number"),
      owner_note: values.get("owner_note"),
    });
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="border-b border-border pb-4 text-sm">
        <p className="font-semibold">{order.customer_name}</p>
        <a className="break-all text-primary" href={`mailto:${order.customer_email}`}>
          {order.customer_email}
        </a>
        <p className="mt-3 whitespace-pre-line text-muted-foreground">
          {order.shipping_address || "No shipping address recorded"}
        </p>
        {order.customer_note ? <p className="mt-3 whitespace-pre-line">Customer note: {order.customer_note}</p> : null}
        {order.payout_tx_hash ? (
          <p className="mt-3">
            <a
              className="text-primary underline-offset-4 hover:underline"
              href={`https://polygonscan.com/tx/${order.payout_tx_hash}`}
              target="_blank"
              rel="noreferrer"
            >
              View payout on Polygonscan
            </a>
          </p>
        ) : null}
      </div>
      <div className="space-y-3">
        {order.items.map((item, index) => (
          <div key={`${item.slug}-${index}`} className="flex items-center gap-3">
            <img
              src={compounds.find((compound) => compound.slug === item.slug)?.image ?? compounds[0]?.image}
              alt={item.name}
              className="size-14 rounded-sm object-cover"
            />
            <div className="min-w-0 text-sm">
              <p>
                {item.name} × {item.quantity}
              </p>
              <p className="text-xs text-muted-foreground">{formatUsd(item.unitCents)} each</p>
            </div>
          </div>
        ))}
      </div>
      {order.discount_cents > 0 ? (
        <p className="text-sm">
          {order.discount_label ?? (order.coupon_code ? `Coupon ${order.coupon_code}` : "Discount")}: −
          {formatUsd(order.discount_cents)}
        </p>
      ) : null}
      <p className="text-sm font-semibold">Total {formatUsd(order.total_cents)} {order.currency}</p>
      <label className="block space-y-2 text-sm">
        Fulfillment status
        <Select value={fulfillment} onValueChange={setFulfillment}>
          <SelectTrigger aria-label="Fulfillment status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fulfillmentStatuses.map((value) => (
              <SelectItem key={value} value={value}>
                {label(value)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label className="block space-y-2 text-sm">
        Tracking number
        <Input name="tracking_number" defaultValue={order.tracking_number} maxLength={200} />
      </label>
      <label className="block space-y-2 text-sm">
        Owner notes
        <Textarea name="owner_note" defaultValue={order.owner_note} maxLength={2000} />
      </label>
      <Button type="submit" disabled={busy} className="w-full">
        <Save />
        {busy ? "Saving…" : "Save review"}
      </Button>
    </form>
  );
}
