import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import type { MyAccount, MyAccountOverview } from "@/lib/data/my-account";
import { RealOverview } from "./real-overview";
import { RealSettings } from "./real-settings";
import { RealFavorites } from "./real-favorites";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
const action = vi.hoisted(() => ({ saveMyProfile: vi.fn(), markMyNotificationsRead: vi.fn() }));
vi.mock("@/lib/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => nav,
}));
vi.mock("@/lib/account/profile-actions", () => action);
vi.mock("@/lib/auth/account-session", () => ({
  refreshAccountSession: vi.fn(async () => undefined),
  signOutAccount: vi.fn(async () => true),
}));

const mandi = {
  id: 20,
  slug: "mandi-bahauddin",
  nameEn: "Mandi Bahauddin",
  nameUr: "منڈی بہاؤالدین",
};
const account: MyAccount = {
  displayName: "Qasim",
  username: "qasim",
  bio: null,
  locale: "en",
  email: "q@example.com",
  city: mandi,
  phoneConfirmed: false,
  needsOnboarding: false,
};
const overview: MyAccountOverview = {
  ...account,
  listings: { active: 0, pending: 1, drafts: 0, sold: 0, expired: 0, rejected: 0, total: 1 },
  favorites: 0,
};

function wrap(node: ReactNode, locale: "en" | "ur" = "en") {
  return render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      {node}
    </NextIntlClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("RealOverview", () => {
  it.each(["en", "ur"] as const)(
    "shows the member's real data, never sample copy (%s)",
    (locale) => {
      const { container } = wrap(<RealOverview result={{ kind: "ok", data: overview }} />, locale);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Qasim");
      const text = container.textContent ?? "";
      expect(text).toContain(locale === "en" ? "Mandi Bahauddin" : "منڈی بہاؤالدین");
      expect(text).not.toContain("Market.cities");
      expect(text).not.toMatch(/sample|preview|نمونہ/i);
      expect(text).not.toContain("Ayesha");
    },
  );

  it("has an error state", () => {
    wrap(<RealOverview result={{ kind: "error" }} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Your account couldn't be loaded");
  });
});

describe("RealSettings", () => {
  it("loads the real profile and hides fields without a database column", () => {
    const { container } = wrap(<RealSettings account={account} cities={[mandi]} />);
    expect(screen.getByDisplayValue("Qasim")).toBeInTheDocument();
    expect(screen.getByDisplayValue("qasim")).toBeInTheDocument();
    expect((container.querySelector('select[name="city"]') as HTMLSelectElement).value).toBe("20");
    expect(container.querySelector('input[name="phone"]')).toBeNull();
    expect(container.querySelector('[name="autoReply"]')).toBeNull();
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/sample|preview|Ayesha/i);
    expect(text).toContain("Phone number not confirmed yet");
  });

  it("saves through the server action and shows field errors", async () => {
    action.saveMyProfile.mockResolvedValueOnce({ ok: false, error: "username_taken" });
    wrap(<RealSettings account={account} cities={[mandi]} />);
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() =>
      expect(
        screen.getAllByText("That username is taken. Try another one.").length,
      ).toBeGreaterThan(0),
    );
    expect(action.saveMyProfile).toHaveBeenCalledWith({
      displayName: "Qasim",
      username: "qasim",
      cityId: 20,
      bio: "",
      locale: "en",
    });

    action.saveMyProfile.mockResolvedValueOnce({ ok: true, data: { locale: "en" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(screen.getByText("Your profile was saved.")).toBeInTheDocument());
    expect(nav.refresh).toHaveBeenCalled();
  });
});

describe("RealFavorites", () => {
  it("shows the empty state for a member with no saved phones", () => {
    wrap(<RealFavorites result={{ kind: "ok", data: [] }} />);
    expect(screen.getByText("No favourites yet")).toBeInTheDocument();
  });
});
