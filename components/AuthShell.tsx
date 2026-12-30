"use client";

import Link from "next/link";
import { CategoryTile, Icon } from "@/components/ui";

const POINTS = [
  {
    icon: "search",
    title: "Borrow from neighbors",
    body: "See who is lending what, with real availability and date-range requests.",
  },
  {
    icon: "shield",
    title: "Trusted lenders",
    body: "Admins can mark reliable lenders, so you know your tools are in good hands.",
  },
  {
    icon: "bolt",
    title: "Automated follow-ups",
    body: "n8n sends request alerts and overdue reminders — no manual chasing.",
  },
];

/** Branded split layout around Clerk's SignIn / SignUp components. */
export default function AuthShell({
  heading,
  subheading,
  children,
}: {
  heading: string;
  subheading: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#0b1f1a] via-[#0a2f24] to-[#065f46] text-white lg:block">
        <div className="dot-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-center px-12 py-16 xl:px-20">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Your neighborhood tool library
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Borrow what you need.{" "}
            <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
              Lend what you don&apos;t.
            </span>
          </h1>
          <ul className="mt-10 space-y-6">
            {POINTS.map((point) => (
              <li key={point.title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-emerald-300 ring-1 ring-inset ring-white/15">
                  <Icon name={point.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold">{point.title}</p>
                  <p className="mt-1 max-w-md text-sm leading-relaxed text-emerald-50/70">
                    {point.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-12 flex items-center gap-3" aria-hidden="true">
            {["power tools", "garden", "camping", "electronics"].map((c) => (
              <span
                key={c}
                className="rounded-2xl bg-white/95 p-1.5 shadow-lg shadow-emerald-950/20"
              >
                <CategoryTile category={c} />
              </span>
            ))}
            <p className="ml-2 text-sm text-emerald-50/70">
              Drills, tents, ladders
              <br />
              and more, next door.
            </p>
          </div>
        </div>
      </section>

      {/* Clerk form */}
      <section className="relative flex items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:py-16">
        <div className="pointer-events-none absolute -top-32 right-0 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="rise relative w-full max-w-md">
          <div className="mb-7 text-center lg:text-left">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {subheading}
            </p>
          </div>
          <div className="flex justify-center lg:justify-start [&_.cl-rootBox]:w-full [&_.cl-cardBox]:w-full [&_.cl-card]:w-full">
            {children}
          </div>
          <p className="mt-7 text-center text-sm text-slate-500 lg:text-left">
            Just browsing?{" "}
            <Link
              href="/"
              className="font-semibold text-emerald-700 transition hover:text-emerald-800"
            >
              See the public tool board
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
