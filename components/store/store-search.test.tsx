import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { RECENT_KEY } from "@/lib/store/search";
import type { StoreSuggestion } from "@/lib/store/suggest";
import { StoreSearch } from "./store-search";

vi.mock("@/components/daam/catalog-image", () => ({ CatalogImage: () => null }));

const phone = (id: string, name: string, price = 100000): StoreSuggestion => ({
  id,
  name,
  href: `/store/${id}`,
  price,
  image: null,
  available: true,
  comingSoon: false,
});
const phones = [
  phone("a", "Apple iPhone 15 (128GB)"),
  phone("b", "Apple iPhone 15 Pro"),
  phone("c", "Samsung Galaxy S24"),
];

function setup() {
  const onSubmit = vi.fn();
  const onPick = vi.fn();
  const onBrand = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <StoreSearch
        variant="hero"
        phones={phones}
        brands={[{ slug: "apple", name: "Apple" }]}
        onSubmit={onSubmit}
        onPick={onPick}
        onBrand={onBrand}
      />
    </NextIntlClientProvider>,
  );
  return { input: screen.getByRole("combobox"), onSubmit, onPick, onBrand };
}

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(RECENT_KEY);
});

describe("StoreSearch", () => {
  it("suggests store phones and picks one with the keyboard", () => {
    const { input, onPick } = setup();
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "iphone" } });
    expect(input).toHaveAttribute("aria-expanded", "true");
    const options = screen.getAllByRole("option");
    // Two phones + "See all results".
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent("Apple iPhone 15");
    expect(options[0]).toHaveTextContent("128GB");

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute("aria-activedescendant", options[0]!.id);
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.submit(input.closest("form")!);
    expect(onPick).toHaveBeenCalledWith(phones[0]);
  });

  it("submits the query, remembers it and shows it next time", () => {
    const { input, onSubmit } = setup();
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "galaxy" } });
    fireEvent.submit(input.closest("form")!);
    expect(onSubmit).toHaveBeenCalledWith("galaxy");
    expect(JSON.parse(window.localStorage.getItem(RECENT_KEY)!)).toEqual(["galaxy"]);

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(screen.getByRole("option", { name: /galaxy/i })).toBeInTheDocument();
  });

  it("closes on Escape, then clears on a second Escape, and opens brand chips", () => {
    const { input, onBrand } = setup();
    fireEvent.focus(input);
    fireEvent.click(screen.getByRole("button", { name: "Apple" }));
    expect(onBrand).toHaveBeenCalledWith("apple");

    fireEvent.change(input, { target: { value: "s24" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveValue("");
  });
});
