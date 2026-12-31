/**
 * Typed client for the Daam app API (`/api/app/v1/*`) with an offline fallback to the bundled
 * snapshot (assets/fixtures/app-api-snapshot.json). See README "Data source".
 */
import { config } from "@/lib/config";
import {
  queryLaptops,
  queryListings,
  queryPcParts,
  queryStorePhones,
  snapshotBrands,
  snapshotSuggest,
} from "./fixture-query";
import type {
  AppSnapshot,
  BrandsResponse,
  LaptopDetail,
  LaptopSummary,
  ListingDetail,
  ListingSummary,
  ListingsQuery,
  Page,
  PcPartDetail,
  PcPartSummary,
  SectionQuery,
  StorePhoneDetail,
  StorePhoneSummary,
  StorePhonesQuery,
  SuggestResponse,
} from "./types";

export class ApiError extends Error {
  constructor(
    readonly kind: "not_found" | "network" | "server",
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let snapshot: AppSnapshot | null = null;
function loadSnapshot(): AppSnapshot {
  // Required lazily so the JSON is only parsed when the fallback is actually used.
  snapshot ??= require("../../../assets/fixtures/app-api-snapshot.json") as AppSnapshot;
  return snapshot;
}

/* ---- which source is in use (shown as a small "sample data" note in the UI) ---- */

type Used = "api" | "fixture" | "unknown";
let used: Used = config.dataSource === "fixture" ? "fixture" : "unknown";
let apiUnavailable = false;
const listeners = new Set<(u: Used) => void>();
function setUsed(next: Used) {
  if (next === used) return;
  used = next;
  for (const l of listeners) l(next);
}
export function getDataSourceInUse(): Used {
  return used;
}
export function subscribeDataSource(fn: (u: Used) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/* ---- request ---- */

type Params = Record<string, string | number | boolean | undefined>;

export function buildUrl(path: string, params: Params = {}): string {
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "" && v !== false)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v === true ? "1" : String(v))}`)
    .join("&");
  return `${config.apiUrl}/api/app/v1${path}${qs ? `?${qs}` : ""}`;
}

const TIMEOUT_MS = 8000;

async function fetchApi<T>(path: string, params?: Params): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(buildUrl(path, params), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } catch {
    throw new ApiError("network", "network");
  } finally {
    clearTimeout(timer);
  }
  const isJson = (res.headers.get("content-type") ?? "").includes("application/json");
  if (!isJson) {
    // Usually the web app's HTML 404: the v1 routes are not deployed there yet.
    throw new ApiError("network", `no_api_${res.status}`);
  }
  const body = (await res.json()) as unknown;
  if (res.status === 404) throw new ApiError("not_found", "not_found");
  if (!res.ok) throw new ApiError("server", `http_${res.status}`);
  return body as T;
}

async function request<T>(path: string, params: Params | undefined, fallback: () => T): Promise<T> {
  const fromFixture = () => {
    setUsed("fixture");
    return fallback();
  };
  if (config.dataSource === "fixture" || (config.dataSource === "auto" && apiUnavailable)) {
    return fromFixture();
  }
  try {
    const data = await fetchApi<T>(path, params);
    setUsed("api");
    return data;
  } catch (e) {
    if (config.dataSource === "auto" && e instanceof ApiError && e.kind === "network") {
      apiUnavailable = true;
      return fromFixture();
    }
    throw e;
  }
}

function orNotFound<T>(value: T | undefined): T {
  if (value === undefined) throw new ApiError("not_found", "not_found");
  return value;
}

/* ---- endpoints ---- */

export const api = {
  storePhones: (q: StorePhonesQuery = {}) =>
    request<Page<StorePhoneSummary>>("/store/phones", { ...q }, () =>
      queryStorePhones(loadSnapshot(), q),
    ),
  storePhone: (slugId: string) =>
    request<StorePhoneDetail>(`/store/phones/${encodeURIComponent(slugId)}`, undefined, () =>
      orNotFound(loadSnapshot().storePhoneDetails[slugId]),
    ),
  listings: (q: ListingsQuery = {}) =>
    request<Page<ListingSummary>>("/listings", { ...q }, () => queryListings(loadSnapshot(), q)),
  listing: (slugId: string) =>
    request<ListingDetail>(`/listings/${encodeURIComponent(slugId)}`, undefined, () =>
      orNotFound(loadSnapshot().listingDetails[slugId]),
    ),
  laptops: (q: SectionQuery = {}) =>
    request<Page<LaptopSummary>>("/store/laptops", { ...q }, () => queryLaptops(loadSnapshot(), q)),
  laptop: (slug: string) =>
    request<LaptopDetail>(`/store/laptops/${encodeURIComponent(slug)}`, undefined, () =>
      orNotFound(loadSnapshot().laptopDetails[slug]),
    ),
  pcParts: (q: SectionQuery = {}) =>
    request<Page<PcPartSummary>>("/store/pc-parts", { ...q }, () =>
      queryPcParts(loadSnapshot(), q),
    ),
  pcPart: (slug: string) =>
    request<PcPartDetail>(`/store/pc-parts/${encodeURIComponent(slug)}`, undefined, () =>
      orNotFound(loadSnapshot().pcPartDetails[slug]),
    ),
  brands: () => request<BrandsResponse>("/brands", undefined, () => snapshotBrands(loadSnapshot())),
  suggest: (q: string) =>
    request<SuggestResponse>("/search/suggest", { q }, () => snapshotSuggest(loadSnapshot(), q)),
};
