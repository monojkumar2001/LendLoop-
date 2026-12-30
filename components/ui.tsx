"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/* ---------- shared class strings ---------- */

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/25 transition hover:bg-emerald-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-60";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-[0.98]";

export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-700 shadow-sm transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 active:scale-[0.98]";

export const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15";

export const cardCls =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(11_31_26/0.05),0_12px_32px_-12px_rgb(11_31_26/0.14)]";

/* ---------- logo ---------- */

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md shadow-emerald-600/30">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M17 2.5 21 6.5l-4 4" />
          <path d="M3 12.5v-1a5 5 0 0 1 5-5h13" />
          <path d="m7 21.5-4-4 4-4" />
          <path d="M21 11.5v1a5 5 0 0 1-5 5H3" />
        </svg>
      </span>
      <span
        className={`text-lg font-extrabold tracking-tight ${
          dark ? "text-white" : "text-slate-900"
        }`}
      >
        Lend<span className="text-emerald-500">Loop</span>
      </span>
    </span>
  );
}

/* ---------- icons (inline SVG, stroke style) ---------- */

const PATHS: Record<string, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  list: (
    <>
      <path d="M8 6h13M8 12h13M8 18h13" />
      <path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </>
  ),
  send: (
    <>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </>
  ),
  inbox: (
    <>
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10Z" />
      <path d="m9 11.5 2 2 4-4" />
    </>
  ),
  wrench: (
    <path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7Z" />
  ),
  leaf: (
    <>
      <path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 12-9 2.5 0 4 .5 4 .5S19.5 6 19 9c-1 6-4 11-8 11Z" />
      <path d="M4 21c4-6 8-10 12-12" />
    </>
  ),
  utensils: (
    <>
      <path d="M7 2v20M7 2v6a2 2 0 0 0 2-2V2M7 8a2 2 0 0 1-2-2V2" />
      <path d="M20 15V2a5 5 0 0 0-4 5v6a2 2 0 0 0 2 2h2Zm0 0v7" />
    </>
  ),
  tent: (
    <>
      <path d="M12 4 2 20h20L12 4Z" />
      <path d="m12 12-4 8h8l-4-8Z" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  plug: (
    <>
      <path d="M9 2v6M15 2v6" />
      <path d="M6 8h12v3a6 6 0 0 1-12 0V8Z" />
      <path d="M12 17v5" />
    </>
  ),
  box: (
    <>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5M12 13v8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>
  ),
  check: <path d="m4 12.5 5 5L20 6.5" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  pause: (
    <>
      <path d="M9 5v14M15 5v14" />
    </>
  ),
  play: <path d="m7 4 13 8-13 8V4Z" />,
  trash: (
    <>
      <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    </>
  ),
  edit: (
    <>
      <path d="M17 3a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5L17 3Z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 14.2a6.5 6.5 0 0 1 4 5.8" />
    </>
  ),
  bolt: <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  star: (
    <path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8L12 3Z" />
  ),
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  home: (
    <>
      <path d="m3 10.5 9-7.5 9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </>
  ),
};

export function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name] ?? PATHS.box}
    </svg>
  );
}

/* ---------- categories ---------- */

export const CATEGORY_META: Record<
  string,
  { icon: string; tile: string; chip: string }
> = {
  "power tools": {
    icon: "wrench",
    tile: "bg-amber-100 text-amber-700",
    chip: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  garden: {
    icon: "leaf",
    tile: "bg-emerald-100 text-emerald-700",
    chip: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  },
  kitchen: {
    icon: "utensils",
    tile: "bg-rose-100 text-rose-700",
    chip: "bg-rose-50 text-rose-800 ring-rose-200",
  },
  camping: {
    icon: "tent",
    tile: "bg-teal-100 text-teal-700",
    chip: "bg-teal-50 text-teal-800 ring-teal-200",
  },
  cleaning: {
    icon: "sparkles",
    tile: "bg-sky-100 text-sky-700",
    chip: "bg-sky-50 text-sky-800 ring-sky-200",
  },
  electronics: {
    icon: "plug",
    tile: "bg-violet-100 text-violet-700",
    chip: "bg-violet-50 text-violet-800 ring-violet-200",
  },
  other: {
    icon: "box",
    tile: "bg-slate-200 text-slate-600",
    chip: "bg-slate-100 text-slate-700 ring-slate-200",
  },
};

export function categoryMeta(category: string) {
  return CATEGORY_META[category?.toLowerCase()] ?? CATEGORY_META.other;
}

export function CategoryTile({
  category,
  size = "md",
}: {
  category: string;
  size?: "md" | "lg";
}) {
  const meta = categoryMeta(category);
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-2xl ${meta.tile} ${
        size === "lg" ? "h-14 w-14" : "h-11 w-11"
      }`}
    >
      <Icon name={meta.icon} className={size === "lg" ? "h-7 w-7" : "h-5 w-5"} />
    </span>
  );
}

export function CategoryChip({ category }: { category: string }) {
  const meta = categoryMeta(category);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${meta.chip}`}
    >
      <Icon name={meta.icon} className="h-3.5 w-3.5" />
      {category}
    </span>
  );
}

/* ---------- status ---------- */

const STATUS_STYLES: Record<string, string> = {
  available: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  returned: "bg-teal-50 text-teal-700 ring-teal-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  "on loan": "bg-sky-50 text-sky-700 ring-sky-200",
  paused: "bg-slate-100 text-slate-600 ring-slate-200",
  declined: "bg-red-50 text-red-700 ring-red-200",
  overdue: "bg-red-50 text-red-700 ring-red-200",
};

const STATUS_DOTS: Record<string, string> = {
  available: "bg-emerald-500",
  approved: "bg-emerald-500",
  returned: "bg-teal-500",
  pending: "bg-amber-500",
  "on loan": "bg-sky-500",
  paused: "bg-slate-400",
  declined: "bg-red-500",
  overdue: "bg-red-500",
};

export function StatusBadge({ status }: { status: string }) {
  const key = status?.toLowerCase();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        STATUS_STYLES[key] ?? STATUS_STYLES.paused
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[key] ?? "bg-slate-400"}`}
      />
      {status}
    </span>
  );
}

export function TrustedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-inset ring-amber-200">
      <Icon name="star" className="h-3 w-3 fill-amber-400 text-amber-500" />
      Trusted Lender
    </span>
  );
}

/* ---------- page furniture ---------- */

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <div className="rise mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500">
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  tone = "bg-emerald-100 text-emerald-700",
}: {
  icon: string;
  label: string;
  value: ReactNode;
  tone?: string;
}) {
  return (
    <div className={`${cardCls} flex items-center gap-3.5 p-4`}>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${tone}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xl font-extrabold leading-tight text-slate-900">
          {value}
        </span>
        <span className="block truncate text-xs font-medium text-slate-500">
          {label}
        </span>
      </span>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  actionHref,
  actionLabel,
}: {
  icon: string;
  title: string;
  body: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div
      className={`${cardCls} rise flex flex-col items-center px-6 py-14 text-center`}
    >
      <span className="grid h-16 w-16 place-items-center rounded-3xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
        <Icon name={icon} className="h-8 w-8" />
      </span>
      <p className="mt-5 text-base font-bold text-slate-900">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
        {body}
      </p>
      {actionHref && actionLabel && (
        <Link href={actionHref} className={`${btnPrimary} mt-6`}>
          {actionLabel}
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function LoadingCards({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      aria-label="Loading…"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${cardCls} animate-pulse p-5`}>
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 rounded-2xl bg-slate-100" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-4 w-2/3 rounded bg-slate-100" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3 rounded bg-slate-100" />
            <div className="h-3 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="mt-5 h-9 rounded-xl bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
