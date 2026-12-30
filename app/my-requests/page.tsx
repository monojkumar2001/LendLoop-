"use client";

import Link from "next/link";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";
import LoanCard from "@/components/LoanCard";
import {
  EmptyState,
  Icon,
  LoadingCards,
  PageHeader,
  StatCard,
  btnPrimary,
} from "@/components/ui";

export default function MyRequestsPage() {
  const { isAuthenticated } = useConvexAuth();
  const loans = useQuery(api.loans.myRequests, isAuthenticated ? {} : "skip");
  const markReturned = useMutation(api.loans.markReturned);

  const pending = loans?.filter((l: any) => l.status === "pending").length;
  const active = loans?.filter((l: any) => l.status === "approved").length;
  const overdue = loans?.filter((l: any) => l.overdue).length;

  return (
    <div>
      <EnsureUser />
      <PageHeader
        title="My requests"
        subtitle="Borrow requests you have sent to neighbors, with their status and any automated reminder activity."
      >
        <Link href="/dashboard" className={btnPrimary}>
          <Icon name="search" className="h-4 w-4" />
          Browse tools
        </Link>
      </PageHeader>

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          icon="send"
          label="Total requests"
          value={loans === undefined ? "…" : loans.length}
        />
        <StatCard
          icon="clock"
          label="Waiting for approval"
          value={pending ?? "…"}
          tone="bg-amber-100 text-amber-700"
        />
        <StatCard
          icon="check"
          label="Approved / borrowing"
          value={active ?? "…"}
          tone="bg-teal-100 text-teal-700"
        />
        <StatCard
          icon="x"
          label="Overdue"
          value={overdue ?? "…"}
          tone="bg-red-100 text-red-700"
        />
      </div>

      {loans === undefined ? (
        <LoadingCards count={4} />
      ) : loans.length === 0 ? (
        <EmptyState
          icon="send"
          title="No borrow requests yet"
          body="No borrow requests yet — browse tools to request one from a neighbor."
          actionHref="/dashboard"
          actionLabel="Browse tools"
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {loans.map((loan: any) => (
            <LoanCard
              key={loan._id}
              loan={loan}
              perspective="borrower"
              actions={
                loan.status === "approved" ? (
                  <button
                    className={btnPrimary}
                    onClick={() => markReturned({ loanId: loan._id })}
                  >
                    <Icon name="check" className="h-4 w-4" />
                    Mark as returned
                  </button>
                ) : undefined
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}
