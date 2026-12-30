"use client";

import { useState } from "react";
import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";
import {
  CategoryChip,
  CategoryTile,
  EmptyState,
  Icon,
  LoadingCards,
  PageHeader,
  StatCard,
  StatusBadge,
  TrustedBadge,
  btnPrimary,
  cardCls,
  categoryMeta,
  inputCls,
} from "@/components/ui";

const CATEGORIES = [
  "power tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "electronics",
  "other",
];

export default function DashboardPage() {
  const [category, setCategory] = useState<string>("");
  const { isAuthenticated } = useConvexAuth();
  const tools = useQuery(
    api.tools.listAll,
    isAuthenticated ? { category: category || undefined } : "skip",
  );
  const requestBorrow = useMutation(api.loans.requestBorrow);
  const [dates, setDates] = useState<Record<string, { s: string; e: string }>>(
    {},
  );
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  async function borrow(toolId: string) {
    const d = dates[toolId];
    if (!d?.s || !d?.e) {
      setError("Pick a start and end date first.");
      setMessage("");
      return;
    }
    try {
      await requestBorrow({
        toolId,
        startDate: new Date(d.s).getTime(),
        endDate: new Date(d.e).getTime(),
      });
      setMessage("Request sent — the lender has been notified.");
      setError("");
    } catch (err) {
      setError(String(err));
      setMessage("");
    }
  }

  const available = tools?.filter((t: any) => t.status === "available").length;
  const onLoan = tools?.filter((t: any) => t.status === "on loan").length;
  const paused = tools?.filter((t: any) => t.status === "paused").length;

  return (
    <div>
      <EnsureUser />
      <PageHeader
        title="Browse tools"
        subtitle="Tools your neighbors are lending right now. Pick your dates and send a borrow request — the lender approves from their side."
      >
        <Link href="/my-listings" className={btnPrimary}>
          <Icon name="plus" className="h-4 w-4" />
          List a tool
        </Link>
      </PageHeader>

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          icon="grid"
          label={category ? "Tools in this category" : "Tools on the board"}
          value={tools === undefined ? "…" : tools.length}
        />
        <StatCard
          icon="check"
          label="Available to borrow"
          value={available ?? "…"}
          tone="bg-teal-100 text-teal-700"
        />
        <StatCard
          icon="clock"
          label="Currently on loan"
          value={onLoan ?? "…"}
          tone="bg-sky-100 text-sky-700"
        />
        <StatCard
          icon="pause"
          label="Paused by owners"
          value={paused ?? "…"}
          tone="bg-slate-200 text-slate-600"
        />
      </div>

      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Filter by category"
      >
        <button
          onClick={() => setCategory("")}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-[0.97] ${
            category === ""
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
              : "border border-slate-200 bg-white text-slate-600 shadow-sm hover:border-emerald-200 hover:text-emerald-700"
          }`}
        >
          <Icon name="grid" className="h-4 w-4" />
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold capitalize transition active:scale-[0.97] ${
              category === c
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                : "border border-slate-200 bg-white text-slate-600 shadow-sm hover:border-emerald-200 hover:text-emerald-700"
            }`}
          >
            <Icon name={categoryMeta(c).icon} className="h-4 w-4" />
            {c}
          </button>
        ))}
      </div>

      {message && (
        <p
          role="status"
          className="rise mt-4 flex items-center gap-2.5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200"
        >
          <Icon name="check" className="h-4 w-4 shrink-0" />
          {message}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rise mt-4 flex items-center gap-2.5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-inset ring-red-200"
        >
          <Icon name="x" className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      <div className="mt-6">
        {tools === undefined ? (
          <LoadingCards />
        ) : tools.length === 0 ? (
          <EmptyState
            icon="search"
            title="Nothing here yet"
            body={
              category
                ? `No ${category} listed right now. Try another category, or be the first to lend one.`
                : "No tools on the board yet. Be the first neighbor to lend something."
            }
            actionHref="/my-listings"
            actionLabel="List a tool"
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {tools.map((tool: any) => (
              <li
                key={tool._id}
                className={`${cardCls} rise flex flex-col p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgb(11_31_26/0.06),0_24px_48px_-16px_rgb(11_31_26/0.22)]`}
              >
                <div className="flex items-start justify-between gap-3">
                  <CategoryTile category={tool.category} size="lg" />
                  <StatusBadge status={tool.status} />
                </div>
                <p className="mt-4 text-base font-bold text-slate-900">
                  {tool.name}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CategoryChip category={tool.category} />
                  <span className="text-xs font-medium text-slate-500">
                    Condition: {tool.condition}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {tool.description}
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  Lent by{" "}
                  <span className="font-semibold text-slate-700">
                    {tool.ownerName}
                  </span>
                  {tool.ownerTrusted && <TrustedBadge />}
                </p>

                {tool.status === "available" ? (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="grid grid-cols-2 gap-2.5">
                      <label className="text-xs font-semibold text-slate-600">
                        From
                        <input
                          type="date"
                          className={`${inputCls} mt-1.5 px-2.5 py-2`}
                          onChange={(e) =>
                            setDates((d) => ({
                              ...d,
                              [tool._id]: { ...d[tool._id], s: e.target.value },
                            }))
                          }
                        />
                      </label>
                      <label className="text-xs font-semibold text-slate-600">
                        Until
                        <input
                          type="date"
                          className={`${inputCls} mt-1.5 px-2.5 py-2`}
                          onChange={(e) =>
                            setDates((d) => ({
                              ...d,
                              [tool._id]: { ...d[tool._id], e: e.target.value },
                            }))
                          }
                        />
                      </label>
                    </div>
                    <button
                      onClick={() => borrow(tool._id)}
                      className={`${btnPrimary} mt-3 w-full`}
                    >
                      <Icon name="send" className="h-4 w-4" />
                      Request to borrow
                    </button>
                  </div>
                ) : (
                  <p className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-400">
                    <Icon name="clock" className="h-4 w-4" />
                    {tool.status === "on loan"
                      ? "Out on loan right now"
                      : "Paused by its owner"}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
