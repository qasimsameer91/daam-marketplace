/**
 * Small in-memory stand-in for the parts of supabase-js the listing actions use (tables with
 * eq / neq / in / is filters, select / insert / update / delete, count, single / maybeSingle,
 * storage list / upload / remove, auth.getUser). Test-only; no RLS, no triggers except the
 * listings → listing_images / listing_private cascade.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export type Row = Record<string, unknown>;
type Op = "select" | "insert" | "update" | "delete";

export interface FakeState {
  tables: Record<string, Row[]>;
  files: Map<string, number>;
  /** `<client>:<op>:<table>` for every query, `<client>:storage.<op>` for storage calls. */
  log: string[];
  /** Fail the nth (1-based) matching call, or every call when `nth` is omitted. */
  failures: {
    client?: string;
    op: Op | "upload" | "list" | "remove";
    table?: string;
    nth?: number;
  }[];
  counters: Map<string, number>;
  nextId: number;
}

export function createFakeState(tables: Record<string, Row[]> = {}): FakeState {
  return {
    tables: Object.fromEntries(
      Object.entries(tables).map(([k, v]) => [k, v.map((r) => ({ ...r }))]),
    ),
    files: new Map(),
    log: [],
    failures: [],
    counters: new Map(),
    nextId: 1,
  };
}

function shouldFail(state: FakeState, client: string, op: string, table?: string) {
  for (const f of state.failures) {
    if (f.op !== op || (f.table && f.table !== table) || (f.client && f.client !== client))
      continue;
    const key = `${f.client ?? "*"}:${f.op}:${f.table ?? "*"}`;
    const n = (state.counters.get(key) ?? 0) + 1;
    state.counters.set(key, n);
    if (f.nth === undefined || f.nth === n) return true;
  }
  return false;
}

const boom = { message: "fake failure", code: "XX000" };

function project(row: Row, columns: string | undefined): Row {
  if (!columns || columns.trim() === "*") return { ...row };
  const out: Row = {};
  for (const col of columns.split(",").map((c) => c.trim())) out[col] = row[col] ?? null;
  return out;
}

class Query implements PromiseLike<unknown> {
  private op: Op = "select";
  private filters: ((row: Row) => boolean)[] = [];
  private payload: unknown;
  private columns: string | undefined;
  private returning = false;
  private head = false;
  private count = false;
  private mode: "many" | "single" | "maybe" = "many";
  private max: number | undefined;

  constructor(
    private state: FakeState,
    private client: string,
    private table: string,
  ) {}

  select(columns?: string, options?: { count?: string; head?: boolean }) {
    if (this.op === "select") {
      this.columns = columns;
      this.head = options?.head ?? false;
      this.count = Boolean(options?.count);
    } else {
      this.returning = true;
      this.columns = columns;
    }
    return this;
  }
  insert(payload: unknown) {
    this.op = "insert";
    this.payload = payload;
    return this;
  }
  update(payload: unknown) {
    this.op = "update";
    this.payload = payload;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(col: string, value: unknown) {
    this.filters.push((r) => r[col] === value);
    return this;
  }
  neq(col: string, value: unknown) {
    this.filters.push((r) => r[col] !== value);
    return this;
  }
  in(col: string, values: unknown[]) {
    this.filters.push((r) => values.includes(r[col]));
    return this;
  }
  is(col: string, value: unknown) {
    this.filters.push((r) => (r[col] ?? null) === value);
    return this;
  }
  order() {
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  single() {
    this.mode = "single";
    return this;
  }
  maybeSingle() {
    this.mode = "maybe";
    return this;
  }

  then<A = unknown, B = never>(
    resolve?: ((value: unknown) => A | PromiseLike<A>) | null,
    reject?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return Promise.resolve()
      .then(() => this.run())
      .then(resolve, reject);
  }

  private shape(rows: Row[]) {
    const data = rows.map((r) => project(r, this.columns));
    if (this.mode === "many") return { data, error: null };
    if (data.length > 1)
      return { data: null, error: { message: "multiple rows", code: "PGRST116" } };
    if (!data.length && this.mode === "single")
      return { data: null, error: { message: "no rows", code: "PGRST116" } };
    return { data: data[0] ?? null, error: null };
  }

  private run() {
    this.state.log.push(`${this.client}:${this.op}:${this.table}`);
    if (shouldFail(this.state, this.client, this.op, this.table))
      return { data: null, error: boom };
    const table = (this.state.tables[this.table] ??= []);
    const matches = () => table.filter((r) => this.filters.every((f) => f(r)));

    if (this.op === "select") {
      let rows = matches();
      if (this.max !== undefined) rows = rows.slice(0, this.max);
      if (this.head) return { data: null, error: null, count: rows.length };
      return { ...this.shape(rows), ...(this.count ? { count: rows.length } : {}) };
    }

    if (this.op === "insert") {
      const items = (Array.isArray(this.payload) ? this.payload : [this.payload]) as Row[];
      const added: Row[] = [];
      for (const item of items) {
        const row: Row = { ...item };
        if (row.id === undefined && this.table !== "listing_private") {
          row.id = `00000000-0000-4000-8000-${String(this.state.nextId++).padStart(12, "0")}`;
        }
        if (this.table === "listings" && table.some((r) => r.short_id === row.short_id)) {
          return { data: null, error: { message: "duplicate key", code: "23505" } };
        }
        added.push(row);
      }
      table.push(...added);
      return this.returning ? this.shape(added) : { data: null, error: null };
    }

    if (this.op === "update") {
      const updated = matches();
      for (const row of updated) Object.assign(row, this.payload as Row);
      return this.returning ? this.shape(updated) : { data: null, error: null };
    }

    const removed = matches();
    this.state.tables[this.table] = table.filter((r) => !removed.includes(r));
    if (this.table === "listings") {
      const ids = new Set(removed.map((r) => r.id));
      for (const child of ["listing_images", "listing_private"]) {
        this.state.tables[child] = (this.state.tables[child] ?? []).filter(
          (r) => !ids.has(r.listing_id),
        );
      }
    }
    return { data: null, error: null };
  }
}

export function createFakeClient(
  state: FakeState,
  client: string,
  userId: string | null,
): SupabaseClient<Database> {
  const fake = {
    auth: {
      getUser: async () => ({
        data: { user: userId ? { id: userId } : null },
        error: userId ? null : { message: "no session" },
      }),
    },
    from: (table: string) => new Query(state, client, table),
    storage: {
      from: (bucket: string) => ({
        list: async (folder: string) => {
          state.log.push(`${client}:storage.list`);
          if (shouldFail(state, client, "list")) return { data: null, error: boom };
          const prefix = `${bucket}/${folder}/`;
          const names = [...state.files.keys()]
            .filter((k) => k.startsWith(prefix) && !k.slice(prefix.length).includes("/"))
            .map((k) => ({ name: k.slice(prefix.length) }));
          return { data: names, error: null };
        },
        upload: async (path: string, body: { byteLength?: number }) => {
          state.log.push(`${client}:storage.upload`);
          if (shouldFail(state, client, "upload")) return { data: null, error: boom };
          const key = `${bucket}/${path}`;
          if (state.files.has(key)) {
            return {
              data: null,
              error: { statusCode: "409", message: "The resource already exists" },
            };
          }
          state.files.set(key, body.byteLength ?? 0);
          return { data: { path }, error: null };
        },
        remove: async (paths: string[]) => {
          state.log.push(`${client}:storage.remove`);
          if (shouldFail(state, client, "remove")) return { data: null, error: boom };
          for (const p of paths) state.files.delete(`${bucket}/${p}`);
          return { data: paths.map((name) => ({ name })), error: null };
        },
      }),
    },
  };
  return fake as unknown as SupabaseClient<Database>;
}
