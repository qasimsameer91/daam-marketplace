import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { PartListingCard } from "@/components/daam/part-listing-card";
import { PartSellWizard } from "./part-sell-wizard";
import { SellKindPicker } from "./sell-kind-picker";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

beforeAll(() => {
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

const wrap = (node: ReactNode, locale: "en" | "ur" = "en") =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      {node}
    </NextIntlClientProvider>,
  );

describe("PartSell strings", () => {
  it("have the same keys in English and Urdu", () => {
    const keys = (o: object, p = ""): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === "object" ? keys(v as object, `${p}${k}.`) : [`${p}${k}`],
      );
    expect(keys(urMessages.PartSell)).toEqual(keys(enMessages.PartSell));
  });
});

describe("PartListingCard", () => {
  it("shows part facts with icon + label and marks samples", () => {
    wrap(
      <PartListingCard
        listing={{
          id: "x",
          category: "gpu",
          title: "MSI RTX 3060",
          specLabel: "",
          condition: "used_good",
          pricePkr: 68_000,
          city: "Lahore",
          usedForMining: true,
          warrantyMonths: 0,
          hasDeadPixels: null,
          imageUrl: null,
          isDemo: true,
        }}
      />,
    );
    expect(screen.getByRole("heading", { name: "MSI RTX 3060" })).toBeInTheDocument();
    expect(screen.getByText("Rs 68,000")).toBeInTheDocument();
    expect(screen.getByText("Sample")).toBeInTheDocument();
    expect(screen.getByText("Used for mining")).toBeInTheDocument();
    expect(screen.getByText("No warranty")).toBeInTheDocument();
    expect(screen.getByText("Used, good")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Part icon" })).toBeInTheDocument();
  });
});

describe("SellKindPicker", () => {
  it("asks for a choice, then reports it", () => {
    const onPick = vi.fn();
    wrap(<SellKindPicker initial={null} onPick={onPick} />);
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choose phone or PC part");
    expect(onPick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("radio", { name: /PC part/ }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(onPick).toHaveBeenCalledWith("pc_part");
    expect(screen.getByText(/Phone cases are sold by the Daam Store only/)).toBeInTheDocument();
  });

  it("renders in Urdu", () => {
    wrap(<SellKindPicker initial="phone" onPick={vi.fn()} />, "ur");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("آپ کیا بیچ رہے ہیں؟");
  });
});

describe("PartSellWizard", () => {
  const cities = [{ slug: "lahore", nameEn: "Lahore", nameUr: "لاہور" }];

  it("rejects accessories on the first step with a friendly message", async () => {
    wrap(<PartSellWizard cities={cities} onChangeKind={vi.fn()} />);
    fireEvent.click(screen.getByRole("radio", { name: /Processor/ }));
    fireEvent.change(screen.getByLabelText("Brand"), { target: { value: "Samsung" } });
    fireEvent.change(screen.getByLabelText("Model"), { target: { value: "Galaxy Buds 2" } });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(await screen.findByText(/can't be listed on Daam/)).toBeInTheDocument();
    // Still on step 1.
    expect(screen.getByLabelText("Model")).toBeInTheDocument();
  });

  it("asks GPU questions on the condition step", async () => {
    wrap(<PartSellWizard cities={cities} onChangeKind={vi.fn()} />);
    fireEvent.click(screen.getByRole("radio", { name: /Graphics card/ }));
    fireEvent.change(screen.getByLabelText("Brand"), { target: { value: "MSI" } });
    fireEvent.change(screen.getByLabelText("Model"), { target: { value: "RTX 3060" } });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    const mining = await screen.findByRole("group", { name: "Was it used for mining?" });
    fireEvent.click(screen.getByRole("radio", { name: /Used, good/ }));
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(await screen.findByText("Say whether it was used for mining")).toBeInTheDocument();
    fireEvent.click(within(mining).getByRole("radio", { name: "No" }));
    fireEvent.change(screen.getByLabelText("Warranty left (months)"), { target: { value: "6" } });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(await screen.findByRole("heading", { name: "Photos" })).toBeInTheDocument();
    expect(await screen.findByText("The label or sticker with the model")).toBeInTheDocument();
  });

  it("goes back to the kind question from the first step", () => {
    const onChangeKind = vi.fn();
    wrap(<PartSellWizard cities={cities} onChangeKind={onChangeKind} />);
    fireEvent.click(screen.getByRole("button", { name: /back/i }));
    expect(onChangeKind).toHaveBeenCalled();
  });
});
