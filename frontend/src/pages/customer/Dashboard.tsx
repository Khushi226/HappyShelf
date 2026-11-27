import { Link } from "react-router-dom";
import { ArrowRight, MessageSquarePlus, Package, Ticket as TicketIcon, Hourglass, Wallet } from "lucide-react";
import { useAuth } from "../../context/Auth";
import { useFetch } from "../../hooks";
import type { Order, Refund, Ticket } from "../../lib/types";
import { Badge, Card, CountUp, EmptyState, ErrorState, Spinner } from "../../components/ui";
import { fmtDate, inr } from "../../lib/format";

export default function Dashboard() {
  const { user } = useAuth();
  const orders = useFetch<Order[]>("/api/orders");
  const tickets = useFetch<Ticket[]>("/api/tickets", { limit: 50 });
  const refunds = useFetch<Refund[]>("/api/refunds");
  if (orders.loading || tickets.loading || refunds.loading) return <Spinner />;
  const err = orders.error || tickets.error || refunds.error;
  if (err) return <ErrorState message={err} onRetry={() => { orders.retry(); tickets.retry(); refunds.retry(); }} />;
  const open = (tickets.data ?? []).filter((t) => !["resolved", "closed"].includes(t.status));
  return (
    <>
      <header className="mb-6 border-b border-line pb-5">
        <h1 className="text-3xl font-bold sm:text-4xl">Hello, {user?.name.split(" ")[0]}</h1>
        <p className="mt-1.5 text-ink-soft">Here's what's happening with your orders and requests.</p>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <aside className="space-y-4 lg:col-start-2">
          <section className="overflow-hidden rounded-2xl grad-night p-5 text-white shadow-pop">
            <h2 className="text-lg font-bold">Need help with an order?</h2>
            <Link to="/app/tickets/new" className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"><MessageSquarePlus size={16} />Get help</Link>
          </section>
          <dl className="divide-y divide-line rounded-2xl border border-line bg-white px-5">
          {[{ icon: Package, label: "Orders", v: orders.data?.length ?? 0 }, { icon: TicketIcon, label: "Open tickets", v: open.length },
            { icon: Hourglass, label: "Refunds under review", v: (refunds.data ?? []).filter((r) => r.status === "pending_review").length },
            { icon: Wallet, label: "Refunded so far", v: (refunds.data ?? []).filter((r) => r.status === "processed").reduce((a, r) => a + Number(r.amount), 0), money: true }].map(({ icon: Icon, label, v, money }) => (
            <div key={label} className="flex items-center justify-between gap-3 py-3.5">
              <dt className="flex items-center gap-2 text-sm text-ink-soft"><Icon size={16} className="shrink-0 text-brand-600" />{label}</dt>
              <dd className="font-display text-lg font-bold"><CountUp value={v} format={money ? (n) => inr(n).replace(".00", "") : undefined} /></dd>
            </div>))}
          </dl>
        </aside>
        <div className="min-w-0 space-y-6 lg:col-start-1 lg:row-start-1">
          <Card>
            <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-lg font-bold">Recent orders</h2><Link to="/app/orders" className="flex items-center gap-1 text-sm font-semibold text-brand-600">All orders<ArrowRight size={14} /></Link></div>
            {orders.data?.length ? <ul className="divide-y divide-line">{orders.data.slice(0, 4).map((o) => (
              <li key={o.id}><Link to={`/app/orders/${o.order_number}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-brand-50/70">
                <div className="min-w-0"><p className="truncate font-semibold">{o.item_name}</p><p className="text-sm text-ink-mute">{o.order_number} · {inr(o.total_amount)}</p></div><Badge value={o.status} />
              </Link></li>))}</ul> : <EmptyState title="No orders yet" hint="Your orders will show up here once you place one." />}
          </Card>
          <Card>
            <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="text-lg font-bold">Open tickets</h2><span className="text-sm text-ink-mute">{open.length} open</span></div>
            {open.length ? <ul className="divide-y divide-line">{open.slice(0, 4).map((t) => (
              <li key={t.id}><Link to={`/app/tickets/${t.id}`} className="block px-5 py-3.5 hover:bg-brand-50/70"><div className="flex items-start justify-between gap-2"><p className="font-semibold leading-snug">{t.subject}</p><Badge value={t.status} /></div><p className="mt-0.5 text-xs text-ink-mute">Updated {fmtDate(t.updated_at)}</p></Link></li>))}</ul>
              : <EmptyState title="Nothing open" hint="Start a conversation whenever you need help with an order." />}
          </Card>
          <Card>
            <div className="border-b border-line px-5 py-4"><h2 className="text-lg font-bold">Refund status</h2></div>
            {refunds.data?.length ? (
              <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Order</th><th className="th">Amount</th><th className="th">Status</th><th className="th">Requested</th><th className="th" /></tr></thead>
                <tbody className="divide-y divide-line">{refunds.data.map((r) => (
                  <tr key={r.id}><td className="td font-semibold">{r.order_number}</td><td className="td">{inr(r.amount)}</td><td className="td"><Badge value={r.status} /></td><td className="td text-ink-soft">{fmtDate(r.created_at)}</td>
                    <td className="td text-right">{r.ticket_id && <Link className="font-semibold text-brand-600" to={`/app/tickets/${r.ticket_id}`}>View</Link>}</td></tr>))}</tbody></table></div>
            ) : <EmptyState title="No refund requests" hint="If an order has a problem, ask for a refund and track it here." />}
          </Card>
        </div>
      </div>
    </>
  );
}
