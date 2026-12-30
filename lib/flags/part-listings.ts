/**
 * PC part listings on the marketplace (sell form "What are you selling?" step + /parts browse).
 * OFF unless `NEXT_PUBLIC_PART_LISTINGS=on` (exactly that value). Off, live users see nothing new:
 * /sell is the phone wizard as before and /parts is a 404.
 *
 * `NEXT_PUBLIC_*` is inlined at build time, so the reference is written out in full and a change
 * needs a redeploy.
 */
export function resolvePartListings(value: string | null | undefined): boolean {
  return value === "on";
}

export function isPartListingsOn(): boolean {
  return resolvePartListings(process.env.NEXT_PUBLIC_PART_LISTINGS);
}
