import { useState, type FormEvent } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { compounds } from "@/lib/compounds";
import { newOrderSchema, type OrderItem } from "@/lib/order-rules";

export function OrderRecordForm({ onSave, busy }: { onSave: (value: unknown) => Promise<void>; busy: boolean }) {
  const [items, setItems] = useState<OrderItem[]>([{ name: compounds[0]?.name ?? "", quantity: 1, lot: "" }]);
  const [currency, setCurrency] = useState("USD");
  const [error, setError] = useState("");
  const [ruo, setRuo] = useState(false);
  function change(index: number, patch: Partial<OrderItem>) {
    setItems((previous) => previous.map((item, i) => i === index ? { ...item, ...patch } : item));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const parsed = newOrderSchema.safeParse({
      customer_name: values.get("customer_name"), customer_email: values.get("customer_email"),
      shipping_address: values.get("shipping_address"), items,
      total_cents: Math.round(Number(values.get("total")) * 100), currency, ruo_acknowledged: ruo,
    });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the order details."); return; }
    setError("");
    await onSave(parsed.data);
  }
  return <form onSubmit={submit} className="space-y-5">
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="space-y-2 text-sm">Customer name<Input name="customer_name" required maxLength={150} /></label>
      <label className="space-y-2 text-sm">Customer email<Input name="customer_email" type="email" required maxLength={254} /></label>
    </div>
    <label className="block space-y-2 text-sm">Shipping address<Textarea name="shipping_address" maxLength={1000} /></label>
    <fieldset className="space-y-3"><legend className="mb-2 text-sm font-semibold">Products</legend>
      {items.map((item, index) => <div key={index} className="grid grid-cols-[1fr_76px_36px] items-end gap-2 sm:grid-cols-[1fr_76px_1fr_36px]">
        <label className="min-w-0 space-y-1 text-xs">Product
          <Select value={item.name} onValueChange={(name) => change(index, { name })}><SelectTrigger aria-label={`Product ${index + 1}`}><SelectValue /></SelectTrigger><SelectContent>{compounds.map((compound) => <SelectItem key={compound.slug} value={compound.name}>{compound.name}</SelectItem>)}</SelectContent></Select>
        </label>
        <label className="space-y-1 text-xs">Quantity<Input aria-label={`Quantity ${index + 1}`} type="number" min={1} max={10000} required value={item.quantity} onChange={(event) => change(index, { quantity: Number(event.target.value) })} /></label>
        <label className="col-span-2 row-start-2 space-y-1 text-xs sm:col-span-1 sm:row-auto">Lot number<Input aria-label={`Lot number ${index + 1}`} maxLength={100} value={item.lot} onChange={(event) => change(index, { lot: event.target.value })} /></label>
        <Button className="col-start-3 row-start-1 sm:col-start-auto sm:row-auto" type="button" variant="ghost" size="icon" title="Remove product" aria-label={`Remove product ${index + 1}`} disabled={items.length === 1} onClick={() => setItems((previous) => previous.filter((_, i) => i !== index))}><Trash2 /></Button>
      </div>)}
      <Button type="button" variant="outline" size="sm" disabled={items.length >= 100} onClick={() => setItems((previous) => [...previous, { name: compounds[0]?.name ?? "", quantity: 1, lot: "" }])}><Plus />Add product</Button>
    </fieldset>
    <div className="grid grid-cols-2 gap-4">
      <label className="space-y-2 text-sm">Order total<Input name="total" type="number" min="0" max="1000000" step="0.01" required /></label>
      <label className="space-y-2 text-sm">Currency<Select value={currency} onValueChange={setCurrency}><SelectTrigger aria-label="Currency"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="CAD">CAD</SelectItem></SelectContent></Select></label>
    </div>
    <label className="flex items-start gap-3 text-sm leading-relaxed"><Checkbox checked={ruo} onCheckedChange={(v) => setRuo(v === true)} className="mt-1" aria-label="Research-use-only acknowledgement" /><span>The customer has acknowledged these materials are for qualified laboratory research use only, not for human or veterinary use.</span></label>
    {error && <p role="alert" className="text-sm text-primary">{error}</p>}
    <Button type="submit" disabled={busy || !ruo} className="w-full"><Save />{busy ? "Saving…" : "Record order"}</Button>
  </form>;
}