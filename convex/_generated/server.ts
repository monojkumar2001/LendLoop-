// Placeholder generated file so the repo typechecks/builds before the first
// `npx convex dev` run. Running `npx convex dev` (or `npx convex codegen`)
// overwrites this directory with the real, fully-typed generated code.
import {
  actionGeneric,
  httpActionGeneric,
  mutationGeneric,
  queryGeneric,
} from "convex/server";

export const query = queryGeneric;
export const mutation = mutationGeneric;
export const action = actionGeneric;
export const internalQuery = queryGeneric;
export const internalMutation = mutationGeneric;
export const internalAction = actionGeneric;
export const httpAction = httpActionGeneric;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type QueryCtx = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MutationCtx = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ActionCtx = any;
