import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Undo2 } from "lucide-react";
import { useFetch } from "../../hooks";
import type { Order, Refund } from "../../lib/types";
import { Badge, Card, EmptyState, ErrorState, PageHeader, Spinner, Stepper } from "../../components/ui";
import { fmtDate, fmtDateTime, inr, label } from "../../lib/format";

export function Orders() {
  const { data, loading, error, retry } = useFetch<Order[]>("/api/orders");
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  return (
    <>
      <PageHeader title="My orders" subtitle="Tap an order for details, refunds and help." />
      <Card>
        {data?.length ? (
          <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Order</th><th className="th">Item</th><th className="th">Total</th><th className="th">Delivered</th><th className="th">Status</th></tr></thead>
            <tbody className="divide-y divide-line">{data.map((o) => (
              <tr key={o.id} className="row-hover"><td className="td"><Link className="font-semibold text-brand-600" to={`/app/orders/${o.order_number}`}>{o.order_number}</Link></td>
                <td className="td">{o.item_name}<span className="block text-xs text-ink-mute">{label(o.category)}</span></td><td className="td whitespace-nowrap">{inr(o.total_amount)}</td><td className="td whitespace-nowrap">{fmtDate(o.delivery_date)}</td><td className="td"><Badge value={o.status} /></td></tr>))}</tbody></table></div>
        ) : <EmptyState title="No orders yet" hint="Orders you place will appear here." />}
      </Card>
    </>
  );
}

const STEPS = ["placed", "shipped", "delivered"];
export function OrderDetail() {
  const { ref } = useParams();
  const { data, loading, error, retry } = useFetch<{ order: Order; refunds: Refund[] }>(`/api/orders/${ref}`);
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!data) return null;
  const { order: o, refunds } = data;
  const idx = STEPS.indexOf(o.status);
  const live = refunds.find((r) => r.status !== "rejected");
  return (
    <>
      <Link to="/app/orders" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600"><ArrowLeft size={14} />All orders</Link>
      <PageHeader title={o.item_name} subtitle={`${o.order_number} · ${label(o.category)}`} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-lg font-bold">Delivery progress</h2>
          {o.status === "cancelled" ? <p className="mt-3 text-sm text-ink-soft">This order was cancelled.</p> : (
            <div className="mt-5"><Stepper steps={STEPS.map((x, i) => ({ label: label(x), state: i < idx ? "done" : i === idx ? (x === "delivered" ? "done" : "current") : "todo" }))} /></div>)}
          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div><dt className="text-ink-mute">Total paid</dt><dd className="font-semibold">{inr(o.total_amount)}</dd></div>
            <div><dt className="text-ink-mute">Delivered on</dt><dd className="font-semibold">{fmtDate(o.delivery_date)}</dd></div>
            <div><dt className="text-ink-mute">Ordered on</dt><dd className="font-semibold">{fmtDate(o.created_at)}</dd></div>
          </dl>
        </Card>
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Refund progress</h2>
            {!live && o.status === "delivered" && (
              <Link to={`/app/refund?order=${o.order_number}`} className="inline-flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                <Undo2 size={16} />Request refund
              </Link>
            )}
          </div>
          {refunds.length ? <ul className="mt-3 space-y-3">{refunds.map((r) => (
            <li key={r.id} className="rounded-lg border border-line p-3 text-sm"><div className="flex items-center justify-between"><span className="font-semibold">{inr(r.amount)}</span><Badge value={r.status} /></div>
              <div className="mt-3 mb-2"><Stepper compact steps={[{ label: "Requested", state: "done" }, { label: r.status === "rejected" ? "Reviewed" : "Review", state: r.status === "pending_review" ? "current" : r.status === "rejected" ? "failed" : "done" }, { label: r.status === "rejected" ? "Not approved" : "Refunded", state: r.status === "processed" ? "done" : "todo" }]} /></div>
              <p className="mt-1 text-ink-soft">{r.status === "pending_review" ? "Waiting for our support team to review." : r.status === "processed" ? `Simulated on ${fmtDateTime(r.reviewed_at ?? r.created_at)} · ref ${r.transaction_ref}` : r.review_note ?? "Not approved."}</p>
              {r.ticket_id && <Link className="mt-1 inline-block font-semibold text-brand-600" to={`/app/tickets/${r.ticket_id}`}>Open conversation</Link>}</li>))}</ul>
            : <p className="mt-3 text-sm text-ink-soft">No refund requested for this order.</p>}
        </Card>
      </div>
    </>
  );
}
