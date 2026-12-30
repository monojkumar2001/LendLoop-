"use client";

import { Icon, StatusBadge, cardCls } from "@/components/ui";

function fmt(ms: number) {
  return new Date(ms).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function ago(ms: number) {
  const days = Math.floor((Date.now() - ms) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

/** Loan/request card incl. recent automation activity (n8n bonus). */
export default function LoanCard({
  loan,
  perspective,
  actions,
}: {
  loan: any;
  perspective: "borrower" | "lender" | "admin";
  actions?: React.ReactNode;
}) {
  return (
    <li
      className={`${cardCls} rise p-5 transition duration-300 hover:shadow-[0_2px_4px_rgb(11_31_26/0.06),0_24px_48px_-16px_rgb(11_31_26/0.22)] ${
        loan.overdue ? "ring-1 ring-red-200" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-100">
            <Icon name="wrench" className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold text-slate-900">
              {loan.toolName}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
              {perspective !== "borrower" && (
                <span>
                  Borrower:{" "}
                  <span className="font-semibold text-slate-700">
                    {loan.borrowerName}
                  </span>
                </span>
              )}
              {perspective !== "lender" && (
                <span>
                  Lender:{" "}
                  <span className="font-semibold text-slate-700">
                    {loan.lenderName}
                  </span>
                </span>
              )}
            </p>
          </div>
        </div>
        <StatusBadge status={loan.overdue ? "overdue" : loan.status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <span className="inline-flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200/80">
          <Icon name="calendar" className="h-4 w-4 text-emerald-600" />
          {fmt(loan.startDate)}
          <Icon name="arrow" className="h-3.5 w-3.5 text-slate-400" />
          {fmt(loan.endDate)}
        </span>
        {loan.returnedAt && (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-2 text-sm font-medium text-teal-800 ring-1 ring-inset ring-teal-200">
            <Icon name="check" className="h-4 w-4" />
            returned {fmt(loan.returnedAt)}
          </span>
        )}
        {loan.overdue && (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-inset ring-red-200">
            <Icon name="clock" className="h-4 w-4" />
            Past the return date
          </span>
        )}
      </div>

      {loan.activity?.length > 0 && (
        <div className="mt-4 rounded-2xl bg-gradient-to-br from-emerald-50/80 to-teal-50/50 p-3.5 ring-1 ring-inset ring-emerald-100">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">
            <Icon name="bolt" className="h-3.5 w-3.5" />
            Automation activity
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
            {loan.activity.map((a: any) => (
              <li key={a._id} className="flex items-baseline gap-2">
                <span className="mt-0.5 h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full bg-emerald-500" />
                <span>
                  {a.message}{" "}
                  <span className="text-slate-400">
                    · {ago(a._creationTime)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {actions && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {actions}
        </div>
      )}
    </li>
  );
}
