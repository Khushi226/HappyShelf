import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, LifeBuoy, PlusCircle, ShieldAlert, ScrollText, LogOut, Menu, Ticket, Undo2 } from "lucide-react";
import { useAuth } from "../context/Auth";
import { Avatar } from "./ui";

const CUSTOMER = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/app/orders", label: "My orders", icon: Package },
  { to: "/app/tickets", label: "My tickets", icon: Ticket },
  { to: "/app/refund", label: "Request a refund", icon: Undo2 },
  { to: "/app/tickets/new", label: "Get help", icon: PlusCircle },
];
const STAFF = [
  { to: "/staff", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/staff/tickets", label: "Tickets", icon: LifeBuoy },
  { to: "/staff/escalations", label: "Refund reviews", icon: ShieldAlert },
  { to: "/staff/audit", label: "Audit trail", icon: ScrollText },
];

export const Logo = ({ size = 34 }: { size?: number }) => (
  <span style={{ width: size, height: size }} className="relative grid place-items-center rounded-xl bg-gradient-to-br from-orchid-400 via-brand-500 to-blush-400 shadow-lift">
    <span style={{ width: size * 0.45, height: size * 0.45 }} className="rounded-full border-[3px] border-white/95" />
    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-marigold-500 ring-2 ring-brand-900" />
  </span>
);

export default function Layout() {
  const { user, isStaff, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const items = isStaff ? STAFF : CUSTOMER;
  return (
    <div className="min-h-screen">
      <header className="grad-night text-white shadow-pop">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <p className="font-display text-lg font-bold leading-tight">HappyShelf</p>
              <p className="text-xs text-brand-200">{isStaff ? "Support console" : "Help centre"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar name={user?.name ?? "?"} />
              <div>
                <p className="text-sm font-semibold">{user?.name}</p>
                <p className="text-xs text-brand-200">{user?.role === "admin" ? "Administrator" : user?.role === "agent" ? "Support agent" : user?.email}</p>
              </div>
            </div>
            <button onClick={() => { logout(); nav("/login"); }} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/20"><LogOut size={16} />Sign out</button>
            <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="portal-nav" className="rounded-lg p-2 hover:bg-white/10 md:hidden" onClick={() => setOpen(!open)}><Menu size={20} /></button>
          </div>
        </div>
        <nav id="portal-nav" aria-label="Main" className={`border-t border-white/15 ${open ? "block" : "hidden"} md:block`}>
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-2 sm:px-8">
            {items.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} onClick={() => setOpen(false)}
                  className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-white/15 text-white" : "text-brand-200 hover:bg-white/10 hover:text-white"}`}>
                  <Icon size={16} />{label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto min-w-0 max-w-6xl px-4 py-6 sm:px-8 sm:py-8"><Outlet /></main>
    </div>
  );
}
