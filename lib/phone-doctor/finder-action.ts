"use server";

import { findPhones, type FinderResult } from "./finder";
import { getFinderPool } from "./finder-catalog";
import { finderInputSchema } from "./finder-schema";

export type FinderActionResult =
  { ok: true; data: FinderResult } | { ok: false; error: "bad_request" };

/**
 * Picks phones for the buyer finder on the server, so the browser gets only the 3–5 picks and
 * never the full catalogue or spec file. Read-only: nothing is saved or logged.
 */
export async function findPhonesAction(input: unknown): Promise<FinderActionResult> {
  const parsed = finderInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "bad_request" };
  return { ok: true, data: findPhones(getFinderPool(), parsed.data) };
}
