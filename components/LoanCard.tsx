"use client";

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
    <li className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">{loan.toolName}</p>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            loan.overdue
              ? "bg-red-100 text-red-800"
              : loan.status === "approved"
                ? "bg-emerald-100 text-emerald-800"
                : loan.status === "pending"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-stone-100 text-stone-600"
          }`}
        >
          {loan.overdue ? "overdue" : loan.status}
        </span>
      </div>
      <p className="mt-1 text-sm text-stone-600">
        {perspective !== "borrower" && <>Borrower: {loan.borrowerName} · </>}
        {perspective !== "lender" && <>Lender: {loan.lenderName} · </>}
        {fmt(loan.startDate)} → {fmt(loan.endDate)}
        {loan.returnedAt && <> · returned {fmt(loan.returnedAt)}</>}
      </p>
      {loan.activity?.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-xs text-stone-500">
          {loan.activity.map((a: any) => (
            <li key={a._id}>
              🤖 {a.message} · {ago(a._creationTime)}
            </li>
          ))}
        </ul>
      )}
      {actions && <div className="mt-3 flex gap-2">{actions}</div>}
    </li>
  );
}
