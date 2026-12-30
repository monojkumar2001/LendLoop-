"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";
import LoanCard from "@/components/LoanCard";

export default function IncomingPage() {
  const loans = useQuery(api.loans.incomingRequests);
  const respond = useMutation(api.loans.respond);
  const markReturned = useMutation(api.loans.markReturned);

  return (
    <div>
      <EnsureUser />
      <h1 className="text-2xl font-bold">Incoming requests</h1>
      {loans === undefined ? (
        <p className="mt-6 text-stone-500">Loading…</p>
      ) : loans.length === 0 ? (
        <p className="mt-6 text-stone-500">
          Nobody has requested your tools yet.
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {loans.map((loan: any) => (
            <LoanCard
              key={loan._id}
              loan={loan}
              perspective="lender"
              actions={
                loan.status === "pending" ? (
                  <>
                    <button
                      className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white"
                      onClick={() =>
                        respond({ loanId: loan._id, decision: "approved" })
                      }
                    >
                      Approve
                    </button>
                    <button
                      className="rounded border px-3 py-1.5 text-sm"
                      onClick={() =>
                        respond({ loanId: loan._id, decision: "declined" })
                      }
                    >
                      Decline
                    </button>
                  </>
                ) : loan.status === "approved" ? (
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
