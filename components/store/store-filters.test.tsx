import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import { NO_FILTERS, type StoreFilters } from "@/lib/store/filters";
import { StoreFilterBar } from "./store-filters";

function setup(filters: StoreFilters = NO_FILTERS, count = 12) {
  const onChange = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <StoreFilterBar filters={filters} count={count} onChange={onChange} />
    </NextIntlClientProvider>,
  );
  return { onChange, desk: screen.getByRole("region", { name: "Filters" }).firstElementChild! };
}

afterEach(cleanup);

describe("StoreFilterBar", () => {
  it("shows the groups, the count, and no Reset with nothing picked", () => {
    const { desk } = setup();
    const d = within(desk as HTMLElement);
    for (const name of ["Price", "RAM", "Storage", "Network"])
      expect(d.getByRole("group", { name })).toBeInTheDocument();
    expect(d.getByText("12 phones")).toBeInTheDocument();
    expect(d.queryByRole("button", { name: "Reset" })).toBeNull();
    expect(d.getByRole("button", { name: "16GB+" })).toHaveAttribute("aria-pressed", "false");
    expect(d.getByRole("button", { name: "1TB+" })).toBeInTheDocument();
  });

  it("toggles pills into the filters, in option order", () => {
    const { onChange, desk } = setup({ ...NO_FILTERS, ram: [12] });
    const d = within(desk as HTMLElement);
    expect(d.getByRole("button", { name: "12GB" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(d.getByRole("button", { name: "8GB" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...NO_FILTERS, ram: [8, 12] });
    fireEvent.click(d.getByRole("button", { name: "30k – 60k" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...NO_FILTERS, ram: [12], price: ["30-60"] });
    fireEvent.click(d.getByRole("button", { name: "5G only" }));
    expect(onChange).toHaveBeenLastCalledWith({ ...NO_FILTERS, ram: [12], fiveG: true });
  });

  it("Reset clears everything", () => {
    const { onChange, desk } = setup({ price: ["u30"], ram: [4], storage: [64], fiveG: true });
    fireEvent.click(within(desk as HTMLElement).getByRole("button", { name: "Reset" }));
    expect(onChange).toHaveBeenLastCalledWith(NO_FILTERS);
  });

  it("phone row: Filters button shows how many are on", () => {
    setup({ ...NO_FILTERS, ram: [4, 6], fiveG: true });
    expect(screen.getByRole("button", { name: /Filters/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("3 filters on")).toHaveTextContent("3");
  });
});
