"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EnsureUser from "@/components/EnsureUser";

const CATEGORIES = [
  "power tools",
  "garden",
  "kitchen",
  "camping",
  "cleaning",
  "other",
];

export default function MyListingsPage() {
  const listings = useQuery(api.tools.myListings);
  const create = useMutation(api.tools.create);
  const update = useMutation(api.tools.update);
  const remove = useMutation(api.tools.remove);
  const [form, setForm] = useState({
    name: "",
    category: "power tools",
    condition: "Good",
    description: "",
  });
  const [editing, setEditing] = useState<any>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      await update({ toolId: editing._id, ...form, available: editing.available });
      setEditing(null);
    } else {
      await create(form);
    }
    setForm({ name: "", category: "power tools", condition: "Good", description: "" });
  }

  return (
    <div>
      <EnsureUser />
      <h1 className="text-2xl font-bold">My listings</h1>

      <form onSubmit={submit} className="mt-6 grid gap-3 rounded-lg border bg-white p-4 shadow-sm sm:grid-cols-2">
        <input
          required
          placeholder="Tool name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded border px-3 py-2"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded border px-3 py-2 capitalize"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Condition (e.g. Good)"
          value={form.condition}
          onChange={(e) => setForm({ ...form, condition: e.target.value })}
          className="rounded border px-3 py-2"
        />
        <input
          required
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="rounded border px-3 py-2"
        />
        <button className="rounded bg-emerald-600 px-4 py-2 font-medium text-white sm:col-span-2">
          {editing ? "Save changes" : "List this tool"}
        </button>
      </form>

      {listings === undefined ? (
        <p className="mt-6 text-stone-500">Loading…</p>
      ) : listings.length === 0 ? (
        <p className="mt-6 text-stone-500">You have not listed any tools yet.</p>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {listings.map((tool: any) => (
            <li key={tool._id} className="rounded-lg border bg-white p-4 shadow-sm">
              <p className="font-medium">{tool.name}</p>
              <p className="text-sm capitalize text-stone-500">
                {tool.category} · {tool.condition} ·{" "}
                {tool.available ? "available" : "paused"}
              </p>
              <p className="mt-1 text-sm text-stone-600">{tool.description}</p>
              <div className="mt-3 flex gap-2 text-sm">
                <button
                  className="rounded border px-2 py-1"
                  onClick={() => {
                    setEditing(tool);
                    setForm({
                      name: tool.name,
                      category: tool.category,
                      condition: tool.condition,
                      description: tool.description,
                    });
                  }}
                >
                  Edit
                </button>
                <button
                  className="rounded border px-2 py-1"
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
                  {tool.available ? "Pause" : "Resume"}
                </button>
                <button
                  className="rounded border px-2 py-1 text-red-700"
                  onClick={() => remove({ toolId: tool._id })}
                >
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
