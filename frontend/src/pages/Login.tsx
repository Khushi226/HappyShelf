import { FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/Auth";
import { errorMessage, fieldErrors } from "../lib/api";
import { Button, Field } from "../components/ui";
import { Logo } from "../components/Layout";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="grad-night px-5 py-4 text-white sm:px-10">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <Logo size={32} />
          <span className="font-display text-xl font-bold">HappyShelf</span>
        </div>
      </header>
      <main className="mx-auto max-w-lg px-5 py-10 sm:py-16">
        <section className="animate-rise overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
          <div className="border-b border-line bg-brand-50/60 px-6 py-6 sm:px-9">
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="mt-1 text-ink-soft">{subtitle}</p>
          </div>
          <div className="p-6 sm:p-9">{children}</div>
        </section>
      </main>
    </div>
  );
}

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const [email, setEmail] = useState(""); const [pw, setPw] = useState("");
  const [show, setShow] = useState(false); const [err, setErr] = useState(""); const [fe, setFe] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={from ?? (user.role === "customer" ? "/app" : "/staff")} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(""); setFe({});
    if (!email.trim() || !pw) { setFe({ email: email.trim() ? "" : "Enter your email", password: pw ? "" : "Enter your password" }); return; }
    setBusy(true);
    try { const u = await login(email.trim(), pw); nav(from ?? (u.role === "customer" ? "/app" : "/staff"), { replace: true }); }
    catch (x) { setErr(errorMessage(x, "Couldn't sign you in.")); setFe(fieldErrors(x)); }
    finally { setBusy(false); }
  };
  return (
    <AuthShell title="Sign in" subtitle="Welcome back. Pick up where you left off.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {err && <div role="alert" className="rounded-lg bg-brick-50 px-3 py-2.5 text-sm text-brick-700">{err}</div>}
        <Field label="Email" error={fe.email}><input className={`input ${fe.email ? "input-error" : ""}`} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Password" error={fe.password}><div className="relative"><input className={`input !pr-11 ${fe.password ? "input-error" : ""}`} type={show ? "text" : "password"} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          <button type="button" title={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-mute transition hover:bg-brand-50 hover:text-brand-600">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></Field>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <Link className="text-sm font-semibold text-brand-600 underline" to="/register">Create an account</Link>
          <Button type="submit" loading={busy}>Sign in</Button>
        </div>
      </form>
    </AuthShell>
  );
}
