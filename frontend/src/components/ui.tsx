import { ButtonHTMLAttributes, ReactNode, useEffect, useRef, useState } from "react";
import { AlertTriangle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { label } from "../lib/format";

const TONES: Record<string, string> = {
  open: "bg-river-50 text-river-600", in_progress: "bg-river-50 text-river-600", awaiting_customer: "bg-marigold-50 text-marigold-700",
  escalated: "bg-brick-50 text-brick-700", resolved: "bg-leaf-50 text-leaf-700", closed: "bg-slate-100 text-slate-600",
  processed: "bg-leaf-50 text-leaf-700", pending_review: "bg-marigold-50 text-marigold-700", rejected: "bg-brick-50 text-brick-700",
  pending: "bg-marigold-50 text-marigold-700", needs_info: "bg-marigold-50 text-marigold-700", decided: "bg-leaf-50 text-leaf-700",
  delivered: "bg-leaf-50 text-leaf-700", shipped: "bg-river-50 text-river-600", placed: "bg-slate-100 text-slate-600", cancelled: "bg-brick-50 text-brick-700",
  low: "bg-slate-100 text-slate-600", medium: "bg-river-50 text-river-600", high: "bg-marigold-50 text-marigold-700", urgent: "bg-brick-50 text-brick-700",
};
const TEXT: Record<string, string> = { pending_review: "Under review", processed: "Refunded", awaiting_customer: "Needs your reply" };

export function Badge({ value, staff = false }: { value: string; staff?: boolean }) {
  const text = staff && value === "awaiting_customer" ? "Awaiting customer" : TEXT[value] ?? label(value);
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${TONES[value] ?? "bg-slate-100 text-slate-600"}`}>{text}</span>;
}

type Variant = "primary" | "secondary" | "danger" | "ghost";
const VARIANTS: Record<Variant, string> = {
  primary: "grad-brand text-white shadow-sm hover:shadow-lift hover:brightness-110 disabled:opacity-50 disabled:shadow-none",
  secondary: "bg-white text-ink border border-line hover:border-brand-200 hover:bg-brand-50 disabled:text-ink-mute",
  danger: "bg-brick-600 text-white hover:bg-brick-700 hover:shadow-lift disabled:opacity-50",
  ghost: "text-ink-soft hover:bg-brand-50",
};
export function Button({ variant = "primary", loading, children, className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button {...p} disabled={p.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-150 active:scale-[.97] disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}>
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden />}{children}
    </button>
  );
}

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) =>
  <section className={`animate-rise rounded-2xl border border-line bg-white shadow-card ${className}`}>{children}</section>;

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>{subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}</div>
      {action}
    </div>
  );
}

export const Spinner = ({ text = "Loading…" }: { text?: string }) =>
  <div className="flex items-center justify-center gap-2 py-16 text-ink-mute" role="status"><Loader2 className="animate-spin" size={20} />{text}</div>;

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <Inbox className="text-ink-mute" size={32} /><p className="font-display text-lg font-semibold">{title}</p>
      {hint && <p className="max-w-sm text-sm text-ink-soft">{hint}</p>}{action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-brick-600/30 bg-brick-50 px-6 py-10 text-center">
      <AlertTriangle className="text-brick-600" size={28} /><p className="max-w-md text-sm text-brick-700">{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}><RefreshCw size={16} />Try again</Button>}
    </div>
  );
}

export function Field({ label: l, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{l}</span>{children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-mute">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs font-medium text-brick-600">{error}</span>}
    </label>
  );
}

export function ConfirmDialog({ open, title, body, confirmText, tone = "primary", loading, onConfirm, onCancel, children }:
  { open: boolean; title: string; body: ReactNode; confirmText: string; tone?: "primary" | "danger"; loading?: boolean; onConfirm: () => void; onCancel: () => void; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector<HTMLElement>("textarea,button")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-900/60 p-4 backdrop-blur-sm sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-md animate-pop rounded-2xl bg-white p-6 shadow-pop">
        <h2 className="text-xl font-bold">{title}</h2>
        <div className="mt-2 text-sm text-ink-soft">{body}</div>
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={loading}>{confirmText}</Button>
        </div>
      </div>
    </div>
  );
}

/** Animated number: counts up once when it mounts (respects reduced motion via CSS-less fallback). */
export function CountUp({ value, format = (n: number) => String(Math.round(n)), ms = 900 }: { value: number; format?: (n: number) => string; ms?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setN(value); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const k = Math.min(1, (t - t0) / ms); setN(value * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format(n)}</>;
}

const AVATAR_BG = ["from-brand-500 to-orchid-500", "from-blush-500 to-marigold-500", "from-river-600 to-brand-500", "from-leaf-600 to-river-600"];
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const bg = AVATAR_BG[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_BG.length];
  return <span aria-hidden style={{ width: size, height: size }} className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br ${bg} text-xs font-bold text-white shadow-sm`}>{initials}</span>;
}

/** Step tracker used for delivery and refund progress. `state` of each step: done | current | todo | failed */
export function Stepper({ steps, compact = false }: { steps: { label: string; state: "done" | "current" | "todo" | "failed"; hint?: string }[]; compact?: boolean }) {
  return (
    <ol className="flex items-start">
      {steps.map((s, i) => (
        <li key={s.label} className={`flex items-start ${i < steps.length - 1 ? "flex-1" : ""}`}>
          <div className={`flex ${compact ? "flex-col items-center text-center" : "flex-row items-center"}`}>
            <span aria-current={s.state === "current" ? "step" : undefined}
              className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition ${s.state === "done" ? "grad-brand text-white" : s.state === "current" ? "bg-white text-brand-600 ring-4 ring-brand-500/25" : s.state === "failed" ? "bg-brick-600 text-white" : "bg-line text-ink-mute"}`}>
              {s.state === "done" ? "✓" : s.state === "failed" ? "✕" : i + 1}
              {s.state === "current" && <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/20" />}
            </span>
            <span className={compact ? "mt-1.5" : "ml-2.5"}><span className={`block text-sm font-semibold ${s.state === "todo" ? "text-ink-mute" : "text-ink"}`}>{s.label}</span>{s.hint && <span className="block text-xs text-ink-mute">{s.hint}</span>}</span>
          </div>
          {i < steps.length - 1 && <span className={`mx-2 mt-[17px] h-0.5 min-w-3 flex-1 rounded ${s.state === "done" ? "bg-brand-500" : "bg-line"}`} />}
        </li>))}
    </ol>
  );
}
