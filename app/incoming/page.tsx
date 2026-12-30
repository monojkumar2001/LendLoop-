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
  btnSecondary,
} from "@/components/ui";

export default function IncomingPage() {
  const { isAuthenticated } = useConvexAuth();
  const loans = useQuery(api.loans.incomingRequests, isAuthenticated ? {} : "skip");
  const respond = useMutation(api.loans.respond);
  const markReturned = useMutation(api.loans.markReturned);

  const pending = loans?.filter((l: any) => l.status === "pending").length;
  const active = loans?.filter((l: any) => l.status === "approved").length;
  const overdue = loans?.filter((l: any) => l.overdue).length;

  return (
    <div>
      <EnsureUser />
      <PageHeader
        title="Incoming requests"
        subtitle="Neighbors asking to borrow your tools. Approve or decline each request, and mark tools returned when they come back."
      >
        <Link href="/my-listings" className={btnPrimary}>
          <Icon name="list" className="h-4 w-4" />
          My listings
        </Link>
      </PageHeader>

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          icon="inbox"
          label="Total requests"
          value={loans === undefined ? "…" : loans.length}
        />
        <StatCard
          icon="clock"
          label="Needs your decision"
          value={pending ?? "…"}
          tone="bg-amber-100 text-amber-700"
        />
        <StatCard
          icon="check"
          label="Out on loan"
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
          icon="inbox"
          title="No incoming requests"
          body="Nobody has requested your tools yet. When a neighbor asks, it will show up here for your approval."
          actionHref="/my-listings"
          actionLabel="View my listings"
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {loans.map((loan: any) => (
            <LoanCard
              key={loan._id}
              loan={loan}
              perspective="lender"
              actions={
                loan.status === "pending" ? (
                  <>
                    <button
                      className={btnPrimary}
                      onClick={() =>
                        respond({ loanId: loan._id, decision: "approved" })
                      }
                    >
                      <Icon name="check" className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      className={btnSecondary}
                      onClick={() =>
                        respond({ loanId: loan._id, decision: "declined" })
                      }
                    >
                      <Icon name="x" className="h-4 w-4" />
                      Decline
                    </button>
                  </>
                ) : loan.status === "approved" ? (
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
