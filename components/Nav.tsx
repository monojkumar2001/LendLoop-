"use client";

import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function Nav() {
  const me = useQuery(api.users.me);
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold">
          🔁 LendLoop
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Show when="signed-in">
            <Link href="/dashboard">Browse tools</Link>
            <Link href="/my-listings">My listings</Link>
            <Link href="/my-requests">My requests</Link>
            <Link href="/incoming">Incoming requests</Link>
            {me?.role === "admin" && <Link href="/admin">Admin</Link>}
            <UserButton />
          </Show>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="rounded bg-emerald-600 px-3 py-1.5 font-medium text-white">
                Sign in to lend or borrow
              </button>
            </SignInButton>
          </Show>
        </nav>
      </div>
    </header>
  );
}
