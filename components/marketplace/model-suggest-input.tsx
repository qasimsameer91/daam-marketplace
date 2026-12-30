"use client";
import { useId, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { searchModels } from "@/lib/domain/catalog-search";
import { cn } from "@/lib/utils";

export interface SuggestModel {
  slug: string;
  brand: string;
  name: string;
  aliases: string[];
  /** Listings of this model right now (ranks the list and is shown as "12 phones"). */
  count: number;
}

/**
 * The browse search box with a model list under it: typing "iphone" or "13 pm" shows the
 * matching models (most listed first); picking one filters to that model. Plain typing still
 * searches as before. Combobox pattern: arrows move, Enter picks, Escape closes.
 */
export function ModelSuggestInput({
  value,
  onChange,
  onPick,
  models,
  disabled,
  className,
  ariaLabel,
  placeholder,
}: {
  value: string;
  onChange: (q: string) => void;
  onPick: (model: SuggestModel) => void;
  models: SuggestModel[];
  disabled?: boolean;
  className?: string;
  ariaLabel: string;
  placeholder: string;
}) {
  const t = useTranslations("Market");
  const id = useId();
  const listId = `${id}-models`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const matches = value.trim()
    ? searchModels(
        models
          .filter((m) => m.count > 0)
          .map((m) => ({ ...m, brandSlug: m.brand, popularity: m.count })),
        value,
        { limit: 6 },
      )
    : [];
  const show = open && matches.length > 0;

  function pick(m: SuggestModel) {
    setOpen(false);
    setActive(-1);
    onPick(m);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!show) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? matches.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(matches[active]!);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className={cn("relative", className)}>
      <Input
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={show && active >= 0 ? `${listId}-${active}` : undefined}
        aria-label={ariaLabel}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="h-full w-full"
      />
      <ul
        id={listId}
        role="listbox"
        aria-label={t("suggestModels")}
        hidden={!show}
        className="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-card border border-border bg-surface py-1 shadow-lg"
      >
        {matches.map((m, i) => (
          <li
            key={m.slug}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            // Keep focus in the box so the tap lands before blur closes the list.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(m)}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2 text-start",
              i === active ? "bg-muted" : "hover:bg-muted",
            )}
          >
            <span className="min-w-0 truncate font-medium">{m.name}</span>
            <span className="shrink-0 text-sm text-muted-foreground">
              {t("suggestCount", { count: m.count })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
