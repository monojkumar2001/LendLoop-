"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";
import LoanCard from "@/components/LoanCard";

export default function MyRequestsPage() {
  const loans = useQuery(api.loans.myRequests);
  const markReturned = useMutation(api.loans.markReturned);

  return (
    <div>
      <EnsureUser />
      <h1 className="text-2xl font-bold">My requests</h1>
      {loans === undefined ? (
        <p className="mt-6 text-stone-500">Loading…</p>
      ) : loans.length === 0 ? (
        <p className="mt-6 text-stone-500">
          No borrow requests yet — browse tools to request one.
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {loans.map((loan: any) => (
            <LoanCard
              key={loan._id}
              loan={loan}
              perspective="borrower"
              actions={
                loan.status === "approved" ? (
                  <button
                    className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white"
                    onClick={() => markReturned({ loanId: loan._id })}
                  >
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
