import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Package, Plus, Search, RefreshCw, ArrowUpRight, Save, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { OrderRecordForm } from "@/components/site/OrderRecordForm";
import { listOwnerOrders, recordOwnerOrder, reviewOwnerOrder } from "@/lib/order.functions";
import { orderStatuses, paymentStatuses, orderItemSchema } from "@/lib/order-rules";
import { compounds } from "@/lib/compounds";
import type { Database } from "@/integrations/supabase/types";
import salmon from "@/assets/salmon-emblem.png";

type Order = Database["public"]["Tables"]["orders"]["Row"];
const ordersQuery = queryOptions({ queryKey: ["owner-orders"], queryFn: () => listOwnerOrders() });
const formatNumber = (order: Order) => `TRB-${String(order.order_number).padStart(5, "0")}`;
const money = (order: Order) => order.source === "request" ? "Price pending" : new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency }).format(order.total_cents / 100);
const label = (value: string) => value[0]?.toUpperCase() + value.slice(1);

export const Route = createFileRoute("/_authenticated/owner-dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQuery),
  head: () => ({ meta: [
    { title: "Owner Orders — Tribe Peptide Research" },
    { name: "description", content: "Private owner order review and fulfillment for Tribe Peptide Research." },
    { property: "og:title", content: "Owner Orders — Tribe Peptide Research" },
    { property: "og:description", content: "Private owner order review and fulfillment for Tribe Peptide Research." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: OwnerDashboard,
});

function OwnerDashboard() {
  const { data } = useSuspenseQuery(ordersQuery);
  const queryClient = useQueryClient();
  const record = useServerFn(recordOwnerOrder);
  const review = useServerFn(reviewOwnerOrder);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [adding, setAdding] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const create = useMutation({ mutationFn: (value: unknown) => record({ data: value }), onSuccess: async () => {
    await queryClient.invalidateQueries({ queryKey: ordersQuery.queryKey }); setAdding(false); setNotice("Order recorded.");
  } });
  const update = useMutation({ mutationFn: (value: unknown) => review({ data: value }), onSuccess: async () => {
    await queryClient.invalidateQueries({ queryKey: ordersQuery.queryKey }); setSelectedId(null); setNotice("Order review saved.");
  } });

  if (!data.allowed) return <section className="mx-auto max-w-5xl px-5 py-20"><ShieldCheck className="mb-5 size-10 text-primary" /><h1 className="font-display text-4xl">Owner access required</h1><p className="mt-4 text-muted-foreground">Orders are private and available only to authorized owners.</p><Button asChild variant="outline" className="mt-6"><Link to="/researcher-account">My account</Link></Button></section>;
  const orders = data.orders;
  const selected = orders.find((order) => order.id === selectedId);
  const filtered = orders.filter((order) => (status === "all" || order.status === status) && `${formatNumber(order)} ${order.customer_name} ${order.customer_email} ${JSON.stringify(order.items)} ${order.tracking_number}`.toLowerCase().includes(search.toLowerCase()));
  return <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
    <div className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-7">
      <div className="flex items-center gap-4"><img src={salmon} alt="" className="size-14 object-contain" /><div><p className="eyebrow text-primary">Tribe · Owner workspace</p><h1 className="mt-1 font-display text-4xl">Orders</h1></div></div>
      <div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/admin-researchers">Researcher reviews<ArrowUpRight /></Link></Button><Button onClick={() => { create.reset(); setAdding(true); }}><Plus />Record order</Button></div>
    </div>
    <div className="grid grid-cols-2 gap-y-6 border-b border-border py-7 md:grid-cols-4">
      {[{ title: "Total orders", count: orders.length }, { title: "New orders", count: orders.filter((o) => o.status === "new").length }, { title: "Processing", count: orders.filter((o) => o.status === "processing").length }, { title: "Shipped", count: orders.filter((o) => o.status === "shipped").length }].map((metric) => <div key={metric.title}><p className="text-sm text-muted-foreground">{metric.title}</p><p className="mt-2 font-display text-4xl tabular-nums">{metric.count}</p></div>)}
    </div>
    <div className="flex flex-wrap gap-3 py-6">
      <div className="relative min-w-0 flex-1 basis-64"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input aria-label="Search orders" placeholder="Search orders, customers, or lots" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" /></div>
      <Select value={status} onValueChange={setStatus}><SelectTrigger aria-label="Filter order status" className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{orderStatuses.map((value) => <SelectItem value={value} key={value}>{label(value)}</SelectItem>)}</SelectContent></Select>
      <Button variant="outline" size="icon" aria-label="Refresh orders" title="Refresh orders" onClick={() => queryClient.invalidateQueries({ queryKey: ordersQuery.queryKey })}><RefreshCw /></Button>
    </div>
    {notice && <p role="status" className="mb-4 text-sm text-primary">{notice}</p>}
    {filtered.length ? <div className="overflow-x-auto border-y border-border"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-surface text-muted-foreground"><tr>{["Order", "Customer", "Total", "Payment", "Status", ""].map((heading, i) => <th key={i} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead><tbody>{filtered.map((order) => <tr key={order.id} className="border-t border-border"><td className="px-4 py-4"><p className="font-semibold">{formatNumber(order)}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p></td><td className="max-w-64 break-words px-4 py-4"><p>{order.customer_name}</p><p className="text-xs text-muted-foreground">{order.customer_email}</p></td><td className="whitespace-nowrap px-4 py-4 tabular-nums">{money(order)}<span className="ml-1 text-xs text-muted-foreground">{order.currency}</span></td><td className="px-4 py-4">{label(order.payment_status)}</td><td className="px-4 py-4"><span className="inline-flex border border-primary/30 bg-primary/10 px-2 py-1 text-xs text-primary">{label(order.status)}</span></td><td className="px-4 py-4"><Button variant="ghost" size="sm" aria-label={`Review ${formatNumber(order)}`} onClick={() => { update.reset(); setSelectedId(order.id); }}>Review<ArrowUpRight /></Button></td></tr>)}</tbody></table></div> : <div className="py-16 text-center"><Package className="mx-auto size-10 text-primary" /><h2 className="mt-4 font-display text-2xl">{orders.length ? "No matching orders" : "No orders yet"}</h2><p className="mt-2 text-sm text-muted-foreground">{orders.length ? "No orders match the current search and status." : "Orders recorded by the owner will appear here."}</p></div>}
    <Dialog open={adding} onOpenChange={(open) => { if (!create.isPending) setAdding(open); }}><DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto"><DialogTitle>Record order</DialogTitle><DialogDescription>Manual order · payment is not collected here.</DialogDescription><OrderRecordForm busy={create.isPending} onSave={async (value) => { try { await create.mutateAsync(value); } catch { /* Error is displayed below. */ } }} />{create.error && <p role="alert" className="text-sm text-primary">{create.error.message}</p>}</DialogContent></Dialog>
    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open && !update.isPending) setSelectedId(null); }}><DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto">{selected && <><DialogTitle>{formatNumber(selected)}</DialogTitle><DialogDescription>{new Date(selected.created_at).toLocaleString()} · {money(selected)} {selected.currency}</DialogDescription><OrderReview key={selected.id} order={selected} busy={update.isPending} onSave={async (value) => { try { await update.mutateAsync(value); } catch { /* Error is displayed below. */ } }} />{update.error && <p role="alert" className="text-sm text-primary">{update.error.message}</p>}</>}</DialogContent></Dialog>
  </section>;
}

function OrderReview({ order, busy, onSave }: { order: Order; busy: boolean; onSave: (value: unknown) => Promise<void> }) {
  const [status, setStatus] = useState(order.status);
  const [payment, setPayment] = useState(order.payment_status);
  const parsedItems = orderItemSchema.array().safeParse(order.items);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const values = new FormData(event.currentTarget);
    await onSave({ id: order.id, status, payment_status: payment, tracking_number: values.get("tracking_number"), owner_note: values.get("owner_note") });
  }
  return <form onSubmit={save} className="space-y-5">
    <div className="border-b border-border pb-4 text-sm"><p className="font-semibold">{order.customer_name}</p><a className="break-all text-primary" href={`mailto:${order.customer_email}`}>{order.customer_email}</a><p className="mt-3 whitespace-pre-line text-muted-foreground">{order.shipping_address || "No shipping address recorded"}</p><p className="mt-3 text-xs text-primary">{order.source === "request" ? "Customer order request · no payment collected" : "Manually recorded order"}</p>{order.customer_note && <p className="mt-3 whitespace-pre-line">Customer note: {order.customer_note}</p>}</div>
    <div className="space-y-3">{parsedItems.success && parsedItems.data.map((item, index) => <div key={index} className="flex items-center gap-3"><img src={compounds.find((compound) => compound.name === item.name)?.image ?? compounds[0]?.image} alt={item.name} className="size-14 rounded-sm object-cover" /><div className="min-w-0 text-sm"><p>{item.name} × {item.quantity}</p><p className="break-words text-xs text-muted-foreground">Lot: {item.lot || "Not assigned"}</p></div></div>)}</div>
    <div className="grid grid-cols-2 gap-4"><label className="space-y-2 text-sm">Order status<Select value={status} onValueChange={setStatus}><SelectTrigger aria-label="Order status"><SelectValue /></SelectTrigger><SelectContent>{orderStatuses.map((value) => <SelectItem key={value} value={value}>{label(value)}</SelectItem>)}</SelectContent></Select></label><label className="space-y-2 text-sm">Payment status<Select value={payment} onValueChange={setPayment}><SelectTrigger aria-label="Payment status"><SelectValue /></SelectTrigger><SelectContent>{paymentStatuses.map((value) => <SelectItem key={value} value={value}>{label(value)}</SelectItem>)}</SelectContent></Select></label></div>
    <label className="block space-y-2 text-sm">Tracking number<Input name="tracking_number" defaultValue={order.tracking_number} maxLength={200} /></label>
    <label className="block space-y-2 text-sm">Owner notes<Textarea name="owner_note" defaultValue={order.owner_note} maxLength={2000} /></label>
    <Button type="submit" disabled={busy} className="w-full"><Save />{busy ? "Saving…" : "Save review"}</Button>
  </form>;
}