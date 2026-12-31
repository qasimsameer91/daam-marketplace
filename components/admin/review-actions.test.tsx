import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { ReviewActions } from "./review-actions";

const nav = vi.hoisted(() => ({ refresh: vi.fn() }));
const actions = vi.hoisted(() => ({ reviewListingAction: vi.fn() }));
vi.mock("@/lib/i18n/navigation", () => ({ useRouter: () => nav }));
vi.mock("@/lib/admin/actions", () => actions);
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

const ID = "11111111-1111-4111-8111-111111111111";
const renderIt = (locale: "en" | "ur" = "en") =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      <ReviewActions listingId={ID} title="iPhone 15" />
    </NextIntlClientProvider>,
  );

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ReviewActions", () => {
  it("approves and refreshes", async () => {
    actions.reviewListingAction.mockResolvedValue({ ok: true, data: null });
    renderIt();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(nav.refresh).toHaveBeenCalled());
    expect(actions.reviewListingAction).toHaveBeenCalledWith({
      listingId: ID,
      decision: "approve",
      note: "",
    });
  });

  it("asks for a reason before rejecting", async () => {
    actions.reviewListingAction.mockResolvedValue({ ok: true, data: null });
    renderIt();
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    fireEvent.click(screen.getByRole("button", { name: "Reject listing" }));
    expect(screen.getByRole("alert").textContent).toBe("Write a short reason first.");
    expect(actions.reviewListingAction).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Reason (the seller sees this)"), {
      target: { value: "Photos are not of this phone" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reject listing" }));
    await waitFor(() =>
      expect(actions.reviewListingAction).toHaveBeenCalledWith({
        listingId: ID,
        decision: "reject",
        note: "Photos are not of this phone",
      }),
    );
  });

  it("shows the server's error", async () => {
    actions.reviewListingAction.mockResolvedValue({ ok: false, error: "not_waiting" });
    renderIt("ur");
    fireEvent.click(screen.getByRole("button", { name: "منظور کریں" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
  });
});
