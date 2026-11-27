import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Inbox, Ticket, Wallet } from "lucide-react";
import { useFetch } from "../../hooks";
import type { Escalation, Stats } from "../../lib/types";
import { Card, CountUp, EmptyState, ErrorState, PageHeader, Spinner } from "../../components/ui";
import EscalationCard from "../../components/EscalationCard";
import { inr } from "../../lib/format";

const Stat = ({ icon: Icon, label, value, tone, to }: { icon: typeof Ticket; label: string; value: string | number; tone: string; to: string }) => (
  <Link to={to} className="flex items-center gap-3 px-4 py-3 transition hover:bg-brand-50">
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tone}`}><Icon size={18} /></span>
    <span className="flex-1 text-sm font-semibold text-ink-soft">{label}</span>
    <strong className="font-display text-lg">{typeof value === "number" ? <CountUp value={value} /> : value}</strong>
  </Link>
);

export default function AdminDashboard() {
  const stats = useFetch<Stats>("/api/admin/stats");
  const esc = useFetch<Escalation[]>("/api/escalations", { status: "pending" });
  if (stats.loading || esc.loading) return <Spinner />;
  if (stats.error || esc.error) return <ErrorState message={(stats.error || esc.error)!} onRetry={() => { stats.retry(); esc.retry(); }} />;
  const s = stats.data!;
  return (
    <>
      <PageHeader title="Support overview" subtitle="Queue health and items that need a human decision." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="min-w-0">
          <h2 className="mb-3 text-xl font-bold">Waiting for your decision</h2>
          {esc.data?.length ? <div className="space-y-4">{esc.data.slice(0, 5).map((e) => <EscalationCard key={e.id} esc={e} showTicketLink onDone={() => { esc.reload(); stats.reload(); }} />)}</div>
            : <Card><EmptyState title="All caught up" hint="No escalations are waiting for review." /></Card>}
        </section>
        <aside className="min-w-0 space-y-4">
          <Card className="divide-y divide-line overflow-hidden">
            <Stat icon={Ticket} label="Total tickets" value={s.total_tickets} tone="bg-river-50 text-river-600" to="/staff/tickets" />
            <Stat icon={Inbox} label="Open tickets" value={s.open_tickets} tone="bg-marigold-50 text-marigold-700" to="/staff/tickets?status=open" />
            <Stat icon={CheckCircle2} label="Resolved tickets" value={s.resolved_tickets} tone="bg-leaf-50 text-leaf-700" to="/staff/tickets?status=resolved" />
            <Stat icon={AlertTriangle} label="Refunds pending review" value={s.pending_refunds} tone="bg-brick-50 text-brick-700" to="/staff/escalations" />
          </Card>
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">Queue health</h2><span className="text-xs text-ink-mute">Hover a segment for details</span></div>
            <div className="mt-3 flex h-3.5 overflow-hidden rounded-full bg-line" role="img" aria-label="Ticket queue split by state">
              {[{ k: "Open", v: Math.max(s.open_tickets - s.escalated_tickets, 0), c: "bg-river-600" }, { k: "Escalated", v: s.escalated_tickets, c: "bg-blush-500" }, { k: "Resolved", v: s.resolved_tickets, c: "bg-leaf-600" }].map((x) => (
                <span key={x.k} title={`${x.k}: ${x.v}`} style={{ width: `${s.total_tickets ? (x.v / s.total_tickets) * 100 : 0}%` }} className={`${x.c} transition-all duration-700 hover:brightness-110`} />))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-soft"><span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-river-600" />Open</span><span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-blush-500" />Escalated</span><span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-leaf-600" />Resolved</span></div>
          </Card>
          <Card className="flex items-center gap-3 p-4 text-sm"><Wallet className="text-brand-600" size={18} />Total refunded (simulated): <strong>{inr(s.refunded_amount)}</strong><span className="text-ink-mute">· {s.escalated_tickets} escalated ticket{s.escalated_tickets === 1 ? "" : "s"}</span></Card>
        </aside>
      </div>
    </>
  );
}
