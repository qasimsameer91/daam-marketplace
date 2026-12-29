import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { RECENT_KEY } from "@/lib/store/search";
import {
  SEARCH_OVERLAY_STATE,
  StoreSearchOverlay,
  onSearchLinkClick,
} from "./store-search-overlay";

const push = vi.fn();
const replace = vi.fn();
vi.mock("@/lib/i18n/navigation", () => ({ useRouter: () => ({ push, replace }) }));
vi.mock("@/components/daam/catalog-image", () => ({ CatalogImage: () => null }));

function setup() {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <a href="#search" onClick={onSearchLinkClick}>
        open search
      </a>
      <StoreSearchOverlay brands={[{ slug: "apple", name: "Apple" }]} />
    </NextIntlClientProvider>,
  );
  return screen.getByText("open search");
}

afterEach(() => {
  cleanup();
  push.mockReset();
  replace.mockReset();
  window.localStorage.removeItem(RECENT_KEY);
  window.history.replaceState(null, "");
  document.documentElement.style.overflow = "";
  document.body.style.overflow = "";
});

describe("StoreSearchOverlay", () => {
  it("opens in place with the input focused, scroll locked and a back-closable entry", () => {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(["Pixel 9"]));
    const link = setup();
    expect(screen.queryByRole("dialog")).toBeNull();
    const click = fireEvent.click(link);
    expect(click).toBe(false); // default prevented: no page jump
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("combobox")).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    expect((window.history.state as Record<string, unknown>)[SEARCH_OVERLAY_STATE]).toBe(true);
    // Recent searches and popular brands show straight away.
    expect(screen.getByRole("option", { name: /Pixel 9/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apple" })).toBeInTheDocument();
  });

  it("Enter goes to the results, replacing the overlay's history entry", () => {
    fireEvent.click(setup());
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "galaxy s24" } });
    fireEvent.submit(input.closest("form")!);
    expect(replace).toHaveBeenCalledWith("/store?q=galaxy%20s24");
    expect(push).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(JSON.parse(window.localStorage.getItem(RECENT_KEY)!)).toEqual(["galaxy s24"]);
  });

  it("closes with Escape and the back gesture, and gives focus back", () => {
    const link = setup();
    link.focus();
    fireEvent.click(link);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(link).toHaveFocus();
    expect(document.body.style.overflow).toBe("");

    fireEvent.click(link);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => {
      window.history.replaceState(null, "");
      window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("traps Tab inside the sheet", () => {
    fireEvent.click(setup());
    const close = screen.getByRole("button", { name: "Close search" });
    const brand = screen.getByRole("button", { name: "Apple" });
    brand.focus();
    fireEvent.keyDown(brand, { key: "Tab" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(brand).toHaveFocus();
  });

  it("leaves modified clicks alone (a new tab still gets the link)", () => {
    const link = setup();
    let prevented: boolean | null = null;
    const spy = (e: Event) => {
      prevented = e.defaultPrevented;
      e.preventDefault(); // jsdom can't open a new tab
    };
    window.addEventListener("click", spy);
    fireEvent.click(link, { ctrlKey: true });
    window.removeEventListener("click", spy);
    expect(prevented).toBe(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
