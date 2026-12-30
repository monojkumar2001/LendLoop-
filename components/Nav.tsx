"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Icon, Logo, btnPrimary } from "@/components/ui";

const APP_ROUTES = [
  "/dashboard",
  "/my-listings",
  "/my-requests",
  "/incoming",
  "/admin",
];

const MENU = [
  { href: "/dashboard", label: "Browse tools", icon: "grid" },
  { href: "/my-listings", label: "My listings", icon: "list" },
  { href: "/my-requests", label: "My requests", icon: "send" },
  { href: "/incoming", label: "Incoming requests", icon: "inbox" },
];

/**
 * App shell.
 * - Public pages (landing, sign-in, sign-up): slim top header.
 * - Signed-in app pages: left sidebar on desktop, top bar + horizontal
 *   menu on mobile. Admin link only for admins (Convex re-checks the role).
 */
export default function Nav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const me = useQuery(api.users.me);
  const { user } = useUser();
  const isApp = APP_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`),
  );
  const menu = [
    ...MENU,
    ...(me?.role === "admin"
      ? [{ href: "/admin", label: "Admin", icon: "shield" }]
      : []),
  ];

  if (!isApp) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/" aria-label="LendLoop home">
              <Logo />
            </Link>
            <nav className="flex items-center gap-2 sm:gap-3">
              <a
                href="/#how-it-works"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:block"
              >
                How it works
              </a>
              <a
                href="/#available"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:block"
              >
                Available tools
              </a>
              <Show when="signed-in">
                <Link href="/dashboard" className={btnPrimary}>
                  Browse tools
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <UserButton />
              </Show>
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className={btnPrimary}>
                    Sign in to lend or borrow
                  </button>
                </SignInButton>
              </Show>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col overflow-hidden bg-gradient-to-b from-[#0b1f1a] via-[#0a2a21] to-[#071511] text-white lg:flex">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative flex h-full flex-col px-5 py-6">
          <Link href="/" aria-label="LendLoop home" className="px-2">
            <Logo dark />
          </Link>
          <p className="mt-3 px-2 text-xs leading-relaxed text-emerald-100/60">
            Borrow what you need.
            <br />
            Lend what you don&apos;t.
          </p>

          <p className="mt-9 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-100/40">
            Menu
          </p>
          <nav className="mt-2.5 space-y-1" aria-label="Main">
            {menu.map((item) => {
              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-white/10 text-white shadow-inner ring-1 ring-inset ring-white/10"
                      : "text-emerald-50/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-emerald-400" />
                  )}
                  <Icon
                    name={item.icon}
                    className={`h-5 w-5 ${
                      active
                        ? "text-emerald-300"
                        : "text-emerald-100/50 group-hover:text-emerald-200"
                    }`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto space-y-4">
            <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-inset ring-white/10">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Icon name="bolt" className="h-4 w-4 text-emerald-300" />
                Automated reminders
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-50/60">
                Request alerts and overdue nudges are handled for you by n8n
                workflows.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/5 px-3.5 py-3 ring-1 ring-inset ring-white/10">
              <UserButton />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {user?.fullName ?? me?.name ?? "Neighbor"}
                </p>
                <p className="truncate text-xs capitalize text-emerald-50/60">
                  {me?.role === "admin" ? "Admin" : "Member"}
                  {me?.trustedLender ? " · Trusted Lender" : ""}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile / tablet top bar */}
      <div className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="LendLoop home">
            <Logo />
          </Link>
          <UserButton />
        </div>
        <nav
          className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 sm:px-6"
          aria-label="Main"
        >
          {menu.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Icon name={item.icon} className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-9 lg:px-10">
          {children}
        </div>
      </main>
    </div>
  );
}
