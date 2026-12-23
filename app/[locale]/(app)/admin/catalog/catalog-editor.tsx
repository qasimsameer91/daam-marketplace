"use client";

import {
  Check,
  Download,
  Package,
  PackageX,
  Pencil,
  Plus,
  RefreshCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { DaamPhone } from "@/lib/mock/daam-catalog";
import {
  applyOverrides,
  type OverrideMap,
  phoneKey,
  readOverrides,
  writeOverrides,
} from "@/lib/catalog/overrides";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 25;

type Row = DaamPhone & { key: string; isNew?: boolean };

export function CatalogEditor({ phones }: { phones: DaamPhone[] }) {
  const t = useTranslations("Admin.catalog");
  const [overrides, setOverrides] = useState<OverrideMap>(() => readOverrides());
  const [query, setQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<DaamPhone>>({});
  const [adding, setAdding] = useState(false);
  const [newDraft, setNewDraft] = useState<DaamPhone>({
    name: "",
    price: 0,
    brand: "other",
    available: true,
  });
  const fileRef = useRef<HTMLInputElement>(null);

  const brands = useMemo(() => {
    const set = new Set<string>();
    phones.forEach((p) => set.add(p.brand));
    return [...set].sort();
  }, [phones]);

  const effective = useMemo(() => applyOverrides(phones, overrides), [phones, overrides]);

  // Include new phones added via overrides (keys that don't exist in source)
  const extras: Row[] = useMemo(() => {
    const sourceKeys = new Set(phones.map((p) => phoneKey(p.brand, p.name)));
    return Object.entries(overrides)
      .filter(([k, o]) => !sourceKeys.has(k) && !o.deleted && o.name && o.brand)
      .map(([k, o]) => ({
        key: k,
        name: o.name as string,
        price: o.price ?? 0,
        brand: o.brand as string,
        available: o.available ?? true,
        isNew: true,
      }));
  }, [phones, overrides]);

  const rows: Row[] = useMemo(() => {
    const base = effective.map((p) => ({ ...p, key: phoneKey(p.brand, p.name) }));
    const q = query.trim().toLowerCase();
    const all = [...extras, ...base];
    return all.filter((p) => {
      if (brandFilter !== "all" && p.brand !== brandFilter) return false;
      if (onlyAvailable && !p.available) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [effective, extras, query, brandFilter, onlyAvailable]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const dirtyCount = useMemo(() => Object.keys(overrides).length, [overrides]);

  function persist(next: OverrideMap) {
    setOverrides(next);
    writeOverrides(next);
  }

  function startEdit(r: Row) {
    setEditing(r.key);
    setDraft({ name: r.name, price: r.price, brand: r.brand, available: r.available });
  }

  function cancelEdit() {
    setEditing(null);
    setDraft({});
  }

  function saveEdit(r: Row) {
    const next = { ...overrides };
    next[r.key] = { ...next[r.key], ...draft };
    persist(next);
    setEditing(null);
    setDraft({});
    toast.success(t("saved"));
  }

  function toggleAvailable(r: Row) {
    const next = { ...overrides };
    next[r.key] = { ...next[r.key], available: !r.available };
    persist(next);
  }

  function deleteRow(r: Row) {
    if (!window.confirm(t("confirmDelete", { name: r.name }))) return;
    const next = { ...overrides };
    next[r.key] = { ...next[r.key], deleted: true };
    persist(next);
    toast.success(t("deleted"));
  }

  function revertRow(r: Row) {
    const next = { ...overrides };
    delete next[r.key];
    persist(next);
    toast.success(t("reverted"));
  }

  function addPhone() {
    if (!newDraft.name.trim() || !newDraft.brand || newDraft.price <= 0) {
      toast.error(t("addInvalid"));
      return;
    }
    const k = phoneKey(newDraft.brand, newDraft.name);
    if (overrides[k] || phones.some((p) => phoneKey(p.brand, p.name) === k)) {
      toast.error(t("addDuplicate"));
      return;
    }
    const next = { ...overrides };
    next[k] = { ...newDraft };
    persist(next);
    setAdding(false);
    setNewDraft({ name: "", price: 0, brand: "other", available: true });
    toast.success(t("added"));
  }

  function resetAll() {
    if (!window.confirm(t("confirmResetAll"))) return;
    persist({});
    toast.success(t("resetDone"));
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(overrides, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daam-catalog-overrides-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJson(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (typeof parsed !== "object" || parsed === null) throw new Error("bad shape");
        persist(parsed as OverrideMap);
        toast.success(t("importDone"));
      } catch {
        toast.error(t("importFailed"));
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-2 border-2 border-ink bg-white p-3">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 border-2 border-ink bg-white px-3">
          <Search aria-hidden className="size-4 opacity-60" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t("search")}
            className="h-10 w-full bg-transparent text-sm outline-none"
          />
          {query ? (
            <button
              type="button"
              aria-label={t("clear")}
              onClick={() => setQuery("")}
              className="p-1 text-slate hover:text-ink"
            >
              <X aria-hidden className="size-4" />
            </button>
          ) : null}
        </div>
        <select
          value={brandFilter}
          onChange={(e) => {
            setBrandFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 border-2 border-ink bg-white px-3 text-sm font-semibold"
        >
          <option value="all">{t("allBrands")}</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 border-2 border-ink bg-white px-3 py-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => {
              setOnlyAvailable(e.target.checked);
              setPage(1);
            }}
            className="size-4 accent-lime"
          />
          {t("onlyAvailable")}
        </label>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-1 border-2 border-ink bg-lime px-3 py-2 text-sm font-bold"
        >
          <Plus aria-hidden className="size-4" />
          {t("addPhone")}
        </button>
      </div>

      {/* OVERRIDE BANNER */}
      {dirtyCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-s-4 border-lime bg-sand/60 p-3 text-sm">
          <span className="font-semibold text-ink">
            {t("pendingBanner", { count: dirtyCount })}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1 border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold"
            >
              <Download aria-hidden className="size-3.5" />
              {t("export")}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1 border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold"
            >
              <Upload aria-hidden className="size-3.5" />
              {t("import")}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importJson(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold text-danger-ink"
            >
              <RefreshCcw aria-hidden className="size-3.5" />
              {t("resetAll")}
            </button>
          </div>
        </div>
      ) : null}

      {/* ADD DIALOG */}
      {adding ? (
        <div className="flex flex-col gap-3 border-2 border-lime bg-lime/10 p-4">
          <h3 className="font-display text-lg font-bold">{t("addPhone")}</h3>
          <div className="grid gap-3 md:grid-cols-4">
            <input
              value={newDraft.name}
              onChange={(e) => setNewDraft({ ...newDraft, name: e.target.value })}
              placeholder={t("fieldName")}
              className="h-10 border-2 border-ink bg-white px-3 text-sm"
            />
            <input
              type="number"
              value={newDraft.price || ""}
              onChange={(e) => setNewDraft({ ...newDraft, price: Number(e.target.value) })}
              placeholder={t("fieldPrice")}
              className="h-10 border-2 border-ink bg-white px-3 text-sm"
            />
            <select
              value={newDraft.brand}
              onChange={(e) => setNewDraft({ ...newDraft, brand: e.target.value })}
              className="h-10 border-2 border-ink bg-white px-3 text-sm font-semibold"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={newDraft.available}
                onChange={(e) => setNewDraft({ ...newDraft, available: e.target.checked })}
                className="size-4 accent-lime"
              />
              {t("fieldAvailable")}
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={addPhone}
              className="inline-flex items-center gap-1 border-2 border-ink bg-lime px-4 py-2 text-sm font-bold"
            >
              <Save aria-hidden className="size-4" />
              {t("add")}
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="inline-flex items-center gap-1 border-2 border-ink bg-white px-4 py-2 text-sm font-bold"
            >
              <X aria-hidden className="size-4" />
              {t("cancel")}
            </button>
          </div>
        </div>
      ) : null}

      {/* RESULTS COUNT */}
      <p className="text-sm text-muted-foreground">
        {t("count", { shown: pageRows.length, total: rows.length })}
      </p>

      {/* TABLE */}
      <div className="overflow-x-auto border-2 border-ink">
        <table className="min-w-full bg-white text-sm">
          <thead className="bg-ink text-paper">
            <tr>
              <th className="px-3 py-2 text-start font-display">{t("colName")}</th>
              <th className="px-3 py-2 text-start font-display">{t("colBrand")}</th>
              <th className="px-3 py-2 text-end font-display">{t("colPrice")}</th>
              <th className="px-3 py-2 text-center font-display">{t("colStatus")}</th>
              <th className="px-3 py-2 text-end font-display">{t("colActions")}</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => {
              const isEditing = editing === r.key;
              const hasOverride = Boolean(overrides[r.key]);
              return (
                <tr
                  key={r.key}
                  className={cn(
                    "border-t border-ink/10",
                    r.isNew && "bg-lime/10",
                    hasOverride && !r.isNew && "bg-warning/10",
                  )}
                >
                  <td className="px-3 py-2">
                    {isEditing ? (
                      <input
                        value={draft.name ?? ""}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="h-9 w-full border-2 border-ink bg-white px-2 text-sm"
                      />
                    ) : (
                      <div className="flex items-center gap-2 font-semibold">
                        {r.name}
                        {r.isNew ? (
                          <span className="inline-flex items-center gap-0.5 rounded-chip bg-lime px-1.5 py-0.5 text-[10px] font-bold">
                            {t("newTag")}
                          </span>
                        ) : null}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    {isEditing ? (
                      <select
                        value={draft.brand ?? r.brand}
                        onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
                        className="h-9 border-2 border-ink bg-white px-2 text-sm"
                      >
                        {brands.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="rounded-chip bg-sand/60 px-2 py-0.5 text-xs font-semibold uppercase">
                        {r.brand}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-end font-mono">
                    {isEditing ? (
                      <input
                        type="number"
                        value={draft.price ?? 0}
                        onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                        className="h-9 w-32 border-2 border-ink bg-white px-2 text-end text-sm"
                      />
                    ) : (
                      `Rs ${r.price.toLocaleString("en-PK")}`
                    )}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => toggleAvailable(r)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-chip px-2 py-0.5 text-xs font-bold",
                        r.available ? "bg-success text-ink" : "bg-danger text-danger-ink",
                      )}
                    >
                      {r.available ? (
                        <>
                          <Package aria-hidden className="size-3" />
                          {t("statusAvailable")}
                        </>
                      ) : (
                        <>
                          <PackageX aria-hidden className="size-3" />
                          {t("statusDiscontinued")}
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-3 py-2 text-end">
                    <div className="inline-flex gap-1">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => saveEdit(r)}
                            aria-label={t("save")}
                            title={t("save")}
                            className="inline-flex size-9 items-center justify-center border-2 border-ink bg-lime"
                          >
                            <Check aria-hidden className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            aria-label={t("cancel")}
                            title={t("cancel")}
                            className="inline-flex size-9 items-center justify-center border-2 border-ink bg-white"
                          >
                            <X aria-hidden className="size-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(r)}
                            aria-label={t("edit")}
                            title={t("edit")}
                            className="inline-flex size-9 items-center justify-center border-2 border-ink bg-white hover:bg-sand/40"
                          >
                            <Pencil aria-hidden className="size-4" />
                          </button>
                          {hasOverride ? (
                            <button
                              type="button"
                              onClick={() => revertRow(r)}
                              aria-label={t("revert")}
                              title={t("revert")}
                              className="inline-flex size-9 items-center justify-center border-2 border-ink bg-white hover:bg-sand/40"
                            >
                              <RefreshCcw aria-hidden className="size-4" />
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => deleteRow(r)}
                            aria-label={t("delete")}
                            title={t("delete")}
                            className="inline-flex size-9 items-center justify-center border-2 border-ink bg-white text-danger-ink hover:bg-danger/10"
                          >
                            <Trash2 aria-hidden className="size-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-sm text-muted-foreground">
                  {t("noResults")}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="border-2 border-ink bg-white px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            {t("prev")}
          </button>
          <span className="font-mono text-sm">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="border-2 border-ink bg-white px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            {t("next")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
