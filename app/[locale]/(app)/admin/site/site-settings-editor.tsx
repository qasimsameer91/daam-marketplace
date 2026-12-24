"use client";

import { GripVertical, Plus, RefreshCcw, Save, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_SETTINGS,
  readSettings,
  writeSettings,
  type SiteSettings,
} from "@/lib/admin/site-settings";

export function SiteSettingsEditor() {
  const t = useTranslations("Admin.site");
  const [s, setS] = useState<SiteSettings>(() => readSettings());
  const [dirty, setDirty] = useState(false);

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }

  function saveAll() {
    writeSettings(s);
    setDirty(false);
    toast.success(t("saved"));
  }

  function resetAll() {
    if (!window.confirm(t("confirmReset"))) return;
    setS(DEFAULT_SETTINGS);
    writeSettings(DEFAULT_SETTINGS);
    setDirty(false);
    toast.success(t("reset"));
  }

  function addTickerMessage() {
    update("tickerMessages", [...s.tickerMessages, t("newTicker")]);
  }

  function removeTickerMessage(i: number) {
    update(
      "tickerMessages",
      s.tickerMessages.filter((_, idx) => idx !== i),
    );
  }

  function editTickerMessage(i: number, value: string) {
    const next = [...s.tickerMessages];
    next[i] = value;
    update("tickerMessages", next);
  }

  function moveTicker(i: number, dir: -1 | 1) {
    const next = [...s.tickerMessages];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    update("tickerMessages", next);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* STICKY SAVE BAR */}
      <div className="sticky top-0 z-10 -mx-1 flex items-center justify-between gap-2 border-2 border-ink bg-white p-3">
        <span className="text-sm font-semibold">{dirty ? t("unsaved") : t("allSaved")}</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-danger-ink"
          >
            <RefreshCcw aria-hidden className="size-3.5" />
            {t("resetAll")}
          </button>
          <button
            type="button"
            onClick={saveAll}
            disabled={!dirty}
            className="inline-flex items-center gap-1 border-2 border-ink bg-lime px-4 py-2 text-xs font-bold disabled:opacity-50"
          >
            <Save aria-hidden className="size-3.5" />
            {t("saveChanges")}
          </button>
        </div>
      </div>

      {/* MARKETPLACE FEATURE FLAGS */}
      <Card title={t("sectionFlags")}>
        <ToggleRow
          label={t("sellersUnlocked.label")}
          help={t("sellersUnlocked.help")}
          value={s.sellersUnlocked}
          onChange={(v) => update("sellersUnlocked", v)}
        />
      </Card>

      {/* STOREFRONT COPY */}
      <Card title={t("sectionStorefront")}>
        <Field label={t("storeTitle")}>
          <input
            value={s.storeTitle}
            onChange={(e) => update("storeTitle", e.target.value)}
            className="h-10 w-full border-2 border-ink bg-white px-3 text-sm"
          />
        </Field>
        <Field label={t("storeIntro")} full>
          <textarea
            value={s.storeIntro}
            onChange={(e) => update("storeIntro", e.target.value)}
            rows={3}
            className="w-full border-2 border-ink bg-white p-3 text-sm"
          />
        </Field>
        <Field label={t("secureBadge")}>
          <input
            value={s.secureBadge}
            onChange={(e) => update("secureBadge", e.target.value)}
            className="h-10 w-full border-2 border-ink bg-white px-3 text-sm"
          />
        </Field>
      </Card>

      {/* COMMERCE */}
      <Card title={t("sectionCommerce")}>
        <Field label={t("deliveryDays")}>
          <input
            value={s.deliveryDays}
            onChange={(e) => update("deliveryDays", e.target.value)}
            placeholder="14-20"
            className="h-10 w-full border-2 border-ink bg-white px-3 text-sm"
          />
        </Field>
        <Field label={t("marginPkr")}>
          <input
            type="number"
            value={s.marginPkr}
            onChange={(e) => update("marginPkr", Number(e.target.value))}
            className="h-10 w-full border-2 border-ink bg-white px-3 text-sm"
          />
        </Field>
      </Card>

      {/* TICKER */}
      <Card title={t("sectionTicker")}>
        <p className="mb-2 text-xs text-muted-foreground">{t("tickerHelp")}</p>
        <ul className="flex flex-col gap-2">
          {s.tickerMessages.map((msg, i) => (
            <li key={i} className="flex items-center gap-2">
              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={() => moveTicker(i, -1)}
                  disabled={i === 0}
                  aria-label={t("moveUp")}
                  className="flex h-4 w-6 items-center justify-center border border-ink/30 text-[10px] disabled:opacity-30"
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => moveTicker(i, 1)}
                  disabled={i === s.tickerMessages.length - 1}
                  aria-label={t("moveDown")}
                  className="flex h-4 w-6 items-center justify-center border border-t-0 border-ink/30 text-[10px] disabled:opacity-30"
                >
                  ▼
                </button>
              </div>
              <GripVertical aria-hidden className="size-4 opacity-30" />
              <input
                value={msg}
                onChange={(e) => editTickerMessage(i, e.target.value)}
                className="h-10 flex-1 border-2 border-ink bg-white px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => removeTickerMessage(i)}
                aria-label={t("remove")}
                className="inline-flex size-10 items-center justify-center border-2 border-ink bg-white text-danger-ink hover:bg-danger/10"
              >
                <Trash2 aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={addTickerMessage}
          className="mt-3 inline-flex items-center gap-1 border-2 border-ink bg-lime px-3 py-2 text-xs font-bold"
        >
          <Plus aria-hidden className="size-3.5" />
          {t("addTicker")}
        </button>
      </Card>

      <p className="text-xs text-muted-foreground">{t("localNote")}</p>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-2 border-ink bg-white p-4">
      <h3 className="mb-3 font-display text-base font-extrabold tracking-[-0.3px]">{title}</h3>
      <div className="grid gap-3 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-1 ${full ? "md:col-span-2" : ""}`}>
      <span className="text-xs font-semibold tracking-wide text-slate uppercase">{label}</span>
      {children}
    </label>
  );
}

function ToggleRow({
  label,
  help,
  value,
  onChange,
}: {
  label: string;
  help: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 md:col-span-2">
      <div>
        <div className="font-semibold">{label}</div>
        <p className="mt-0.5 text-xs text-muted-foreground">{help}</p>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        aria-pressed={value}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center border-2 border-ink transition-colors ${
          value ? "bg-lime" : "bg-white"
        }`}
      >
        <span
          className={`inline-block size-5 border-2 border-ink bg-white transition-transform ${
            value ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
