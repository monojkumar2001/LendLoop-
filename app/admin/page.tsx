"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";
import LoanCard from "@/components/LoanCard";
import {
  CategoryTile,
  EmptyState,
  Icon,
  LoadingCards,
  PageHeader,
  StatCard,
  StatusBadge,
  TrustedBadge,
  btnDanger,
  btnSecondary,
  cardCls,
} from "@/components/ui";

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

  if (me === undefined) return <LoadingCards count={3} />;
  if (me?.role !== "admin") {
    return (
      <div>
        <EnsureUser />
        <PageHeader title="Admin" />
        <EmptyState
          icon="lock"
          title="Admin access only."
          body="This area is for LendLoop admins. Your role is checked on the server for every admin action."
          actionHref="/dashboard"
          actionLabel="Back to browse tools"
        />
      </div>
    );
  }

  const overdue = loans?.filter((l: any) => l.overdue).length;
  const trusted = users?.filter((u: any) => u.trustedLender).length;

  return (
    <div className="space-y-10">
      <EnsureUser />
      <div>
        <PageHeader
          title="Admin — all loans"
          subtitle="Moderation across the whole neighborhood: every loan, every user and every listing, with server-side role checks."
        />
        <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard
            icon="list"
            label="Total loans"
            value={loans === undefined ? "…" : loans.length}
          />
          <StatCard
            icon="x"
            label="Overdue"
            value={overdue ?? "…"}
            tone="bg-red-100 text-red-700"
          />
          <StatCard
            icon="users"
            label="Users"
            value={users === undefined ? "…" : users.length}
            tone="bg-sky-100 text-sky-700"
          />
          <StatCard
            icon="star"
            label="Trusted Lenders"
            value={trusted ?? "…"}
            tone="bg-amber-100 text-amber-700"
          />
        </div>

        {loans === undefined ? (
          <LoadingCards count={4} />
        ) : loans.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No loans yet."
            body="When neighbors start borrowing, every loan will be visible here."
          />
        ) : (
          <ul className="grid gap-4 xl:grid-cols-2">
            {loans.map((loan: any) => (
              <LoanCard key={loan._id} loan={loan} perspective="admin" />
            ))}
          </ul>
        )}
      </div>

      <section>
        <h2 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-100 text-sky-700">
            <Icon name="users" className="h-5 w-5" />
          </span>
          Users &amp; Trusted Lenders
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {(users ?? []).map((u: any) => (
            <li
              key={u._id}
              className={`${cardCls} flex flex-wrap items-center justify-between gap-3 p-4`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-bold text-white">
                  {(u.name ?? "?").slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                    {u.name}
                    {u.trustedLender && <TrustedBadge />}
                  </span>
                  <span className="text-xs capitalize text-slate-500">
                    ({u.role})
                  </span>
                </span>
              </span>
              <button
                className={btnSecondary}
                onClick={() =>
                  setTrusted({ userId: u._id, trusted: !u.trustedLender })
                }
              >
                <Icon name="star" className="h-4 w-4" />
                {u.trustedLender ? "Remove trust" : "Mark Trusted Lender"}
              </button>
            </li>
          ))}
        </ul>
        {users?.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">No users yet.</p>
        )}
      </section>

      <section>
        <h2 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
            <Icon name="grid" className="h-5 w-5" />
          </span>
          All listings
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {(tools ?? []).map((t: any) => (
            <li
              key={t._id}
              className={`${cardCls} flex flex-wrap items-center justify-between gap-3 p-4`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <CategoryTile category={t.category} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-slate-900">
                    {t.name}
                  </span>
                  <span className="block text-xs capitalize text-slate-500">
                    {t.category} · lent by {t.ownerName}
                  </span>
                </span>
                <StatusBadge status={t.status} />
              </span>
              <button
                className={btnDanger}
                onClick={() => removeTool({ toolId: t._id })}
              >
                <Icon name="trash" className="h-4 w-4" />
                Remove listing
              </button>
            </li>
          ))}
        </ul>
        {tools?.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">No listings yet.</p>
        )}
      </section>
    </div>
  );
}
