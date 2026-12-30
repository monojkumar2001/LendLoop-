"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";

const CATEGORIES = [
  "power tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "other",
];

export default function DashboardPage() {
  const [category, setCategory] = useState<string>("");
  const tools = useQuery(api.tools.listAll, {
    category: category || undefined,
  });
  const requestBorrow = useMutation(api.loans.requestBorrow);
  const [dates, setDates] = useState<Record<string, { s: string; e: string }>>(
    {},
  );
  const [message, setMessage] = useState<string>("");

  async function borrow(toolId: string) {
    const d = dates[toolId];
    if (!d?.s || !d?.e) {
      setMessage("Pick a start and end date first.");
      return;
    }
    try {
      await requestBorrow({
        toolId,
        startDate: new Date(d.s).getTime(),
        endDate: new Date(d.e).getTime(),
      });
      setMessage("Request sent — the lender has been notified.");
    } catch (err) {
      setMessage(String(err));
    }
  }

  return (
    <div>
      <EnsureUser />
      <h1 className="text-2xl font-bold">Browse tools</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => setCategory("")}
          className={`rounded-full border px-3 py-1 text-sm ${category === "" ? "bg-emerald-600 text-white" : "bg-white"}`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-3 py-1 text-sm capitalize ${category === c ? "bg-emerald-600 text-white" : "bg-white"}`}
          >
            {c}
          </button>
        ))}
      </div>
      {message && <p className="mt-3 text-sm text-emerald-700">{message}</p>}
      {tools === undefined ? (
        <p className="mt-6 text-stone-500">Loading…</p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {tools.map((tool: any) => (
            <li key={tool._id} className="rounded-lg border bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium">{tool.name}</p>
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs">
                  {tool.status}
                </span>
              </div>
              <p className="text-sm capitalize text-stone-500">
                {tool.category} · condition: {tool.condition}
              </p>
              <p className="mt-1 text-sm text-stone-600">{tool.description}</p>
              <p className="mt-1 text-sm text-stone-500">
                Lent by {tool.ownerName}
                {tool.ownerTrusted && " · ⭐ Trusted Lender"}
              </p>
              {tool.status === "available" && (
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <label className="text-xs">
                    From
                    <input
                      type="date"
                      className="block rounded border px-2 py-1"
                      onChange={(e) =>
                        setDates((d) => ({
                          ...d,
                          [tool._id]: { ...d[tool._id], s: e.target.value },
                        }))
                      }
                    />
                  </label>
                  <label className="text-xs">
                    Until
                    <input
                      type="date"
                      className="block rounded border px-2 py-1"
                      onChange={(e) =>
                        setDates((d) => ({
                          ...d,
                          [tool._id]: { ...d[tool._id], e: e.target.value },
                        }))
                      }
                    />
                  </label>
                  <button
                    onClick={() => borrow(tool._id)}
                    className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white"
                  >
                    Request to borrow
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
