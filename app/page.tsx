"use client";

import { SignInButton, Show } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";
import {
  CategoryChip,
  CategoryTile,
  EmptyState,
  Icon,
  LoadingCards,
  Logo,
  btnPrimary,
  cardCls,
} from "@/components/ui";

const STEPS = [
  {
    icon: "search",
    title: "Find it nearby",
    body: "Browse tools your neighbors are already lending — drills, tents, ladders, projectors and more, filtered by category.",
  },
  {
    icon: "calendar",
    title: "Request your dates",
    body: "Pick a start and end date and send a borrow request. The lender approves or declines from their incoming requests.",
  },
  {
    icon: "bolt",
    title: "Reminders, automated",
    body: "n8n workflows notify lenders about new requests and nudge borrowers before a loan runs overdue — no awkward chasing.",
  },
];

const CATEGORIES = [
  "power tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "electronics",
  "other",
];

/**
 * Public landing page. Shows available tools as name + category only —
 * no owner details (data minimisation). Full details require sign-in.
 */
export default function HomePage() {
  const tools = useQuery(api.tools.listPublic);
  const count = tools?.length;

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1f1a] via-[#0a2f24] to-[#065f46] text-white">
        <div className="dot-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-teal-300/10 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="rise">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-white/15">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              Your neighborhood tool library
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              LendLoop
              <span className="mt-3 block bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-100 bg-clip-text text-transparent">
                Borrow what you need. Lend what you don&apos;t.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-emerald-50/75 sm:text-lg">
              Why buy a drill you will use twice a year? Borrow it from a
              neighbor, lend out the tools gathering dust in your garage, and
              let automated reminders keep every loan on track.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 active:scale-[0.98]">
                    Sign in to lend or borrow
                    <Icon name="arrow" className="h-4 w-4" />
                  </button>
                </SignInButton>
                <a
                  href="#available"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 transition hover:bg-white/15"
                >
                  See available tools
                </a>
              </Show>
              <Show when="signed-in">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Browse tools
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <Link
                  href="/my-listings"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/20 transition hover:bg-white/15"
                >
                  My listings
                </Link>
              </Show>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-emerald-100/50">
                  Tools available now
                </dt>
                <dd className="mt-1 text-2xl font-extrabold">
                  {count === undefined ? "…" : count}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-emerald-100/50">
                  Categories
                </dt>
                <dd className="mt-1 text-2xl font-extrabold">
                  {CATEGORIES.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-emerald-100/50">
                  Reminder chasing
                </dt>
                <dd className="mt-1 text-2xl font-extrabold">Automated</dd>
              </div>
            </dl>
          </div>

          {/* Hero preview card (pure CSS/SVG, mirrors the real product) */}
          <div className="rise relative hidden lg:block" aria-hidden="true">
            <div className="rotate-1 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl shadow-emerald-950/40">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">Available near you</p>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  Live board
                </span>
              </div>
              <ul className="mt-5 space-y-3">
                {(tools ?? []).slice(0, 4).map((tool: any) => (
                  <li
                    key={tool._id}
                    className="flex items-center gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <CategoryTile category={tool.category} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {tool.name}
                      </p>
                      <p className="text-xs capitalize text-slate-500">
                        {tool.category}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Available
                    </span>
                  </li>
                ))}
                {tools === undefined &&
                  [0, 1, 2, 3].map((i) => (
                    <li
                      key={i}
                      className="h-[68px] animate-pulse rounded-2xl bg-slate-100"
                    />
                  ))}
              </ul>
              <div className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-600 p-4 text-white">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15">
                  <Icon name="bolt" className="h-5 w-5" />
                </span>
                <p className="text-sm leading-snug">
                  <span className="font-semibold">Overdue reminder sent</span>
                  <span className="block text-emerald-100/80">
                    Handled automatically by n8n
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how-it-works" className="mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Lending between neighbors, minus the awkward parts
          </h2>
          <p className="mt-3 leading-relaxed text-slate-500">
            Clear requests, clear dates, and automated follow-ups — so tools
            come back on time and neighbors stay neighbors.
          </p>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className={`${cardCls} relative p-6`}>
              <span className="absolute right-6 top-5 text-4xl font-extrabold text-emerald-100">
                {i + 1}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
                <Icon name={step.icon} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-base font-bold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-semibold text-slate-700">
            Browse by category:
          </span>
          {CATEGORIES.map((c) => (
            <CategoryChip key={c} category={c} />
          ))}
        </div>
      </section>

      {/* ---------- Public tools ---------- */}
      <section id="available" className="scroll-mt-20 border-y border-slate-200/70 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700">
                Public board
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                Available in the neighborhood
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
                A read-only preview — tool names and categories only. Sign in
                to see lenders, availability and to request a borrow.
              </p>
            </div>
            {count !== undefined && count > 0 && (
              <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-sm font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                {count} {count === 1 ? "tool" : "tools"} available
              </span>
            )}
          </div>

          <div className="mt-9">
            {tools === undefined ? (
              <LoadingCards />
            ) : tools.length === 0 ? (
              <EmptyState
                icon="box"
                title="No tools listed yet"
                body="No tools listed yet — be the first to lend something to your neighborhood."
              />
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {tools.map((tool: any) => (
                  <li
                    key={tool._id}
                    className={`${cardCls} group p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgb(11_31_26/0.06),0_24px_48px_-16px_rgb(11_31_26/0.22)]`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <CategoryTile category={tool.category} size="lg" />
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Available
                      </span>
                    </div>
                    <p className="mt-4 font-bold text-slate-900">{tool.name}</p>
                    <p className="mt-1 text-sm capitalize text-slate-500">
                      {tool.category}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-12 text-center text-white shadow-xl shadow-emerald-600/25 sm:px-12">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Your garage is a library. Start lending.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-emerald-50/85 sm:text-base">
              List a tool in under a minute, approve requests from neighbors,
              and let LendLoop handle the reminders.
            </p>
            <div className="mt-7">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-emerald-800 shadow-lg transition hover:bg-emerald-50 active:scale-[0.98]">
                    Sign in to lend or borrow
                    <Icon name="arrow" className="h-4 w-4" />
                  </button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <Link
                  href="/my-listings"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-emerald-800 shadow-lg transition hover:bg-emerald-50 active:scale-[0.98]"
                >
                  List a tool
                  <Icon name="plus" className="h-4 w-4" />
                </Link>
              </Show>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-slate-200/70 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-5 px-4 py-9 sm:px-6 md:flex-row lg:px-8">
          <Logo />
          <p className="text-center text-sm text-slate-500">
            Borrow what you need. Lend what you don&apos;t.
          </p>
          <nav className="flex items-center gap-5 text-sm font-medium text-slate-500">
            <a href="#how-it-works" className="transition hover:text-slate-900">
              How it works
            </a>
            <a href="#available" className="transition hover:text-slate-900">
              Available tools
            </a>
            <Link href="/dashboard" className="transition hover:text-slate-900">
              Browse tools
            </Link>
          </nav>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
          Built with Next.js, Clerk, Convex and n8n.
        </div>
      </footer>
    </div>
  );
}
