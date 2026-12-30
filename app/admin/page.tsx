"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";
import LoanCard from "@/components/LoanCard";

/** Admin only — Convex functions re-check the role server-side. */
export default function AdminPage() {
  const me = useQuery(api.users.me);
  const loans = useQuery(
    api.loans.allLoansAdmin,
    me?.role === "admin" ? {} : "skip",
  );
  const users = useQuery(
    api.tools.listUsersAdmin,
    me?.role === "admin" ? {} : "skip",
  );
  const tools = useQuery(
    api.tools.listAll,
    me?.role === "admin" ? {} : "skip",
  );
  const setTrusted = useMutation(api.tools.setTrustedLender);
  const removeTool = useMutation(api.tools.remove);

  if (me === undefined) return <p className="text-stone-500">Loading…</p>;
  if (me?.role !== "admin") {
    return <p className="text-stone-600">Admin access only.</p>;
  }

  return (
    <div className="space-y-10">
      <EnsureUser />
      <section>
        <h1 className="text-2xl font-bold">Admin — all loans</h1>
        <ul className="mt-4 grid gap-3">
          {(loans ?? []).map((loan: any) => (
            <LoanCard key={loan._id} loan={loan} perspective="admin" />
          ))}
        </ul>
        {loans?.length === 0 && (
          <p className="mt-2 text-stone-500">No loans yet.</p>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Users &amp; Trusted Lenders</h2>
        <ul className="mt-4 grid gap-2">
          {(users ?? []).map((u: any) => (
            <li
              key={u._id}
              className="flex items-center justify-between rounded-lg border bg-white p-3 shadow-sm"
            >
              <span>
                {u.name} <span className="text-xs text-stone-500">({u.role})</span>
                {u.trustedLender && " ⭐ Trusted Lender"}
              </span>
              <button
                className="rounded border px-2 py-1 text-sm"
                onClick={() =>
                  setTrusted({ userId: u._id, trusted: !u.trustedLender })
                }
              >
                {u.trustedLender ? "Remove trust" : "Mark Trusted Lender"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold">All listings</h2>
        <ul className="mt-4 grid gap-2">
          {(tools ?? []).map((t: any) => (
            <li
              key={t._id}
              className="flex items-center justify-between rounded-lg border bg-white p-3 shadow-sm"
            >
              <span>
                {t.name}{" "}
                <span className="text-xs capitalize text-stone-500">
                  {t.category} · {t.status} · lent by {t.ownerName}
                </span>
              </span>
              <button
                className="rounded border px-2 py-1 text-sm text-red-700"
                onClick={() => removeTool({ toolId: t._id })}
              >
                Remove listing
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
