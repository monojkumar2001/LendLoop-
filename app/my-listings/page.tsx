"use client";

import { useState } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";
import {
  CategoryChip,
  CategoryTile,
  EmptyState,
  Icon,
  LoadingCards,
  PageHeader,
  StatCard,
  StatusBadge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  cardCls,
  inputCls,
} from "@/components/ui";

const CATEGORIES = [
  "power tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "electronics",
  "other",
];

const EMPTY_FORM = {
  name: "",
  category: "power tools",
  condition: "Good",
  description: "",
};

export default function MyListingsPage() {
  const { isAuthenticated } = useConvexAuth();
  const listings = useQuery(api.tools.myListings, isAuthenticated ? {} : "skip");
  const create = useMutation(api.tools.create);
  const update = useMutation(api.tools.update);
  const remove = useMutation(api.tools.remove);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState<any>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      await update({ toolId: editing._id, ...form, available: editing.available });
      setEditing(null);
    } else {
      await create(form);
    }
    setForm(EMPTY_FORM);
  }

  function cancelEdit() {
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  const availableCount = listings?.filter((t: any) => t.available).length;
  const pausedCount = listings?.filter((t: any) => !t.available).length;

  return (
    <div>
      <EnsureUser />
      <PageHeader
        title="My listings"
        subtitle="Tools you are lending to the neighborhood. Pause a listing any time you need the tool back yourself."
      />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <StatCard
          icon="list"
          label="Your listings"
          value={listings === undefined ? "…" : listings.length}
        />
        <StatCard
          icon="check"
          label="Available"
          value={availableCount ?? "…"}
          tone="bg-teal-100 text-teal-700"
        />
        <StatCard
          icon="pause"
          label="Paused"
          value={pausedCount ?? "…"}
          tone="bg-slate-200 text-slate-600"
        />
      </div>

      <form onSubmit={submit} className={`${cardCls} rise p-5 sm:p-6`}>
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
            <Icon name={editing ? "edit" : "plus"} className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-bold text-slate-900">
              {editing ? `Edit “${editing.name}”` : "List a tool"}
            </h2>
            <p className="text-xs text-slate-500">
              {editing
                ? "Update the details neighbors see on the board."
                : "It appears on the board as soon as you save."}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">
            Tool name
            <input
              required
              placeholder="Tool name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={`${inputCls} mt-1.5`}
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Category
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={`${inputCls} mt-1.5 capitalize`}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Condition
            <input
              required
              placeholder="Condition (e.g. Good)"
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className={`${inputCls} mt-1.5`}
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Description
            <input
              required
              placeholder="Short description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className={`${inputCls} mt-1.5`}
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button className={btnPrimary}>
            <Icon name={editing ? "check" : "plus"} className="h-4 w-4" />
            {editing ? "Save changes" : "List this tool"}
          </button>
          {editing && (
            <button type="button" onClick={cancelEdit} className={btnSecondary}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2 className="mb-4 mt-9 text-lg font-extrabold tracking-tight text-slate-900">
        Your listings{listings !== undefined ? ` (${listings.length})` : ""}
      </h2>

      {listings === undefined ? (
        <LoadingCards count={4} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon="box"
          title="You have not listed any tools yet"
          body="That drill, ladder or tent in your garage could be exactly what a neighbor needs this weekend."
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((tool: any) => (
            <li
              key={tool._id}
              className={`${cardCls} rise flex flex-col p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgb(11_31_26/0.06),0_24px_48px_-16px_rgb(11_31_26/0.22)] ${
                editing?._id === tool._id ? "ring-2 ring-emerald-500/60" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <CategoryTile category={tool.category} size="lg" />
                <StatusBadge status={tool.available ? "available" : "paused"} />
              </div>
              <p className="mt-4 text-base font-bold text-slate-900">
                {tool.name}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <CategoryChip category={tool.category} />
                <span className="text-xs font-medium text-slate-500">
                  Condition: {tool.condition}
                </span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                {tool.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button
                  className={btnSecondary}
                  onClick={() => {
                    setEditing(tool);
                    setForm({
                      name: tool.name,
                      category: tool.category,
                      condition: tool.condition,
                      description: tool.description,
                    });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  <Icon name="edit" className="h-4 w-4" />
                  Edit
                </button>
                <button
                  className={btnSecondary}
                  onClick={() =>
                    update({
                      toolId: tool._id,
                      name: tool.name,
                      category: tool.category,
                      condition: tool.condition,
                      description: tool.description,
                      available: !tool.available,
                    })
                  }
                >
                  <Icon
                    name={tool.available ? "pause" : "play"}
                    className="h-4 w-4"
                  />
                  {tool.available ? "Pause" : "Resume"}
                </button>
                <button
                  className={btnDanger}
                  onClick={() => remove({ toolId: tool._id })}
                >
                  <Icon name="trash" className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
