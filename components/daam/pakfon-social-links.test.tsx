import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it } from "vitest";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { PAKFON_SOCIAL } from "@/lib/site";
import { PakfonSocialLinks } from "./pakfon-social-links";

afterEach(cleanup);

describe("PakfonSocialLinks", () => {
  it.each(["en", "ur"] as const)("links every official account safely (%s)", (locale) => {
    render(
      <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
        <PakfonSocialLinks />
      </NextIntlClientProvider>,
    );
    const nav = screen.getByRole("navigation", {
      name: locale === "en" ? "Follow Pakfon" : "پاکفون کو فالو کریں",
    });
    const links = nav.querySelectorAll("a");
    expect([...links].map((a) => a.getAttribute("href"))).toEqual(PAKFON_SOCIAL.map((p) => p.url));
    for (const a of links) {
      expect(a).toHaveAttribute("target", "_blank");
      expect(a).toHaveAttribute("rel", "noopener noreferrer me");
    }
    expect(screen.getByRole("link", { name: /YouTube/ })).toBeInTheDocument();
  });
});
