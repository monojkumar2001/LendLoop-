"use client";

import { SignInButton, Show } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";

/**
 * Public landing page. Shows available tools as name + category only —
 * no owner details (data minimisation). Full details require sign-in.
 */
export default function HomePage() {
  const tools = useQuery(api.tools.listPublic);

  return (
    <div>
      <section className="py-10 text-center">
        <h1 className="text-4xl font-bold">LendLoop</h1>
        <p className="mt-2 text-lg text-stone-600">
          Borrow what you need. Lend what you don&apos;t.
        </p>
        <div className="mt-6">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="rounded bg-emerald-600 px-5 py-2.5 font-medium text-white">
                Sign in to lend or borrow
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link
              href="/dashboard"
              className="rounded bg-emerald-600 px-5 py-2.5 font-medium text-white"
            >
              Browse tools
            </Link>
          </Show>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">
          Available in the neighborhood
        </h2>
        {tools === undefined ? (
          <p className="text-stone-500">Loading tools…</p>
        ) : tools.length === 0 ? (
          <p className="text-stone-500">
            No tools listed yet — be the first to lend something.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool: any) => (
              <li
                key={tool._id}
                className="rounded-lg border bg-white p-4 shadow-sm"
              >
                <p className="font-medium">{tool.name}</p>
                <p className="text-sm capitalize text-stone-500">
                  {tool.category}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
