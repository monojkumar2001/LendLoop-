"use client";

import { useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

/** Creates the Convex users row for the signed-in Clerk user. */
export default function EnsureUser() {
  const ensureUser = useMutation(api.users.ensureUser);
  useEffect(() => {
    ensureUser().catch(() => {});
  }, [ensureUser]);
  return null;
}
