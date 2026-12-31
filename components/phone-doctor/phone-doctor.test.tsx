import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/en.json";
import type { CheckResponse, DoctorCatalog } from "@/lib/phone-doctor/types";
import { PhoneDoctor } from "./phone-doctor";

vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const CATALOG: DoctorCatalog = {
  brands: [
    { slug: "samsung", name: "Samsung" },
    { slug: "google", name: "Google Pixel" },
  ],
  models: [
    {
      slug: "galaxy-s23",
      brandSlug: "samsung",
      name: "Galaxy S23",
      aliases: ["s23"],
      popularity: 90,
      variants: [
        { ramGb: 8, storageGb: 128 },
        { ramGb: 8, storageGb: 256 },
      ],
      priced: true,
    },
    {
      slug: "pixel-7",
      brandSlug: "google",
      name: "Pixel 7",
      aliases: [],
      popularity: 50,
      variants: [{ ramGb: 8, storageGb: 128 }],
      priced: false,
    },
  ],
};

const RESULT: CheckResponse = {
  status: "result",
  modelName: "Samsung Galaxy S23",
  modelSlug: "galaxy-s23",
  storageGb: 256,
  ai: "off",
  grade: {
    source: "self",
    screen: "minor_scratches",
    body: "flawless",
    notes: [],
    confidence: null,
  },
  estimate: {
    ok: true,
    low: 120_000,
    high: 140_500,
    reference: { amount: 200_000, source: "daam_store", variantMatched: false },
    adjustments: [
      { factor: "used", percent: -18 },
      { factor: "screen", percent: -3, value: "minor_scratches" },
      { factor: "body", percent: 0, value: "flawless" },
    ],
    spreadPercent: 10,
    notes: ["self_assessed"],
  },
};

function renderDoctor(aiEnabled = false) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <PhoneDoctor catalog={CATALOG} aiEnabled={aiEnabled} cpidCopy="CPID copy" />
    </NextIntlClientProvider>,
  );
}

const next = () =>
  fireEvent.click(screen.getByRole("button", { name: /^Next|Continue without photos/ }));

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("PhoneDoctor (AI check off)", () => {
  it("walks model → photos notice → questionnaire → estimate", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(RESULT)));
    vi.stubGlobal("fetch", fetchMock);
    renderDoctor();

    // Step 1: needs a model, then a storage size.
    next();
    expect(screen.getByText("Pick your phone model first.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Galaxy S23/ }));
    next();
    expect(screen.getByText("Pick the storage size.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "256GB" }));
    next();

    // Step 2: honest notice, no photo slots.
    expect(screen.getByText("The AI photo check isn't switched on yet")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Add Front photo/ })).toBeNull();
    next();

    // Step 3: questionnaire with the self-check.
    fireEvent.click(screen.getByRole("button", { name: "Check my phone" }));
    expect(screen.getAllByText("Please choose one.").length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("radio", { name: "Light scratches" }));
    fireEvent.click(screen.getAllByRole("radio", { name: "No marks" })[1]!);
    fireEvent.change(screen.getByLabelText("Battery health (%)"), { target: { value: "120" } });
    fireEvent.click(screen.getByRole("radio", { name: "PTA approved" }));
    fireEvent.click(screen.getByRole("radio", { name: "No box" }));
    fireEvent.click(screen.getByRole("radio", { name: "Included" }));
    fireEvent.click(screen.getByRole("radio", { name: "1–2 years" }));
    fireEvent.click(screen.getByRole("button", { name: "Check my phone" }));
    expect(
      screen.getByText("Enter a number from 40 to 100, or leave it empty."),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Battery health (%)"), { target: { value: "88" } });
    fireEvent.click(screen.getByRole("button", { name: "Check my phone" }));

    await screen.findByText("This is an estimate, not an offer.");
    expect(fetchMock).toHaveBeenCalledOnce();
    const body = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as FormData;
    expect(JSON.parse(body.get("fields") as string)).toEqual({
      modelSlug: "galaxy-s23",
      storageGb: 256,
      answers: {
        batteryHealth: 88,
        pta: "pta_approved",
        box: "no_box",
        charger: true,
        age: "1_2",
        screen: "minor_scratches",
        body: "flawless",
      },
    });
    // No photos are sent while the AI check is off.
    expect(body.get("front")).toBeNull();

    expect(screen.getByText("Rs 120,000 – Rs 140,500")).toBeInTheDocument();
    expect(screen.getByText("From your own answers (no AI check)")).toBeInTheDocument();
    expect(screen.queryByText("Checked by AI from your photos")).toBeNull();
    expect(screen.getByText("−18%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Sell it on Pakfon/ })).toHaveAttribute(
      "href",
      "/sell?model=galaxy-s23&storage=256",
    );
  });

  it("says when Pakfon has no price for a model and offers selling instead", () => {
    renderDoctor();
    fireEvent.change(screen.getByLabelText("Search your phone model"), {
      target: { value: "pixel" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Pixel 7/ }));
    expect(screen.getByText(/Pakfon doesn't have a price for this model yet/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Next/ })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Sell it on Pakfon" })).toHaveAttribute(
      "href",
      "/sell?model=pixel-7",
    );
  });

  it("shows a friendly error when the check is rate-limited", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ status: "error", code: "rate_limited", retryAfterSeconds: 300 }),
            { status: 429 },
          ),
      ),
    );
    renderDoctor();
    fireEvent.click(screen.getByRole("button", { name: /Galaxy S23/ }));
    fireEvent.click(screen.getByRole("radio", { name: "128GB" }));
    next();
    next();
    fireEvent.click(screen.getByRole("radio", { name: "Cracked" }));
    fireEvent.click(screen.getByRole("radio", { name: "Dents or cracks" }));
    fireEvent.click(screen.getAllByRole("radio", { name: "Not sure" })[0]!);
    fireEvent.click(screen.getByRole("radio", { name: "Box, IMEI matches" }));
    fireEvent.click(screen.getByRole("radio", { name: "Not included" }));
    fireEvent.click(screen.getAllByRole("radio", { name: "Not sure" })[1]!);
    fireEvent.click(screen.getByRole("button", { name: "Check my phone" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Please wait 5 min"));
  });
});

describe("PhoneDoctor (AI check on)", () => {
  it("requires all three photos before moving on", () => {
    renderDoctor(true);
    fireEvent.click(screen.getByRole("button", { name: /Galaxy S23/ }));
    fireEvent.click(screen.getByRole("radio", { name: "128GB" }));
    next();
    expect(screen.getByRole("button", { name: "Add Front photo" })).toBeInTheDocument();
    next();
    expect(
      screen.getByText("Add all three photos so the AI can check the phone."),
    ).toBeInTheDocument();
  });
});
