import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CalligraphyFamilies, CalligraphyFontsState } from "@/hooks/use-calligraphy-fonts";
import { CALLIGRAPHY_STYLE_IDS, stylesFor } from "@/lib/store/case-calligraphy";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { CaseCalligraphyPicker } from "./case-calligraphy-picker";

afterEach(cleanup);

const families = Object.fromEntries(
  CALLIGRAPHY_STYLE_IDS.map((id) => [id, `'__${id}', serif`]),
) as CalligraphyFamilies;
const ready: CalligraphyFontsState = { kind: "ready", families };

function setup(
  props: Partial<Parameters<typeof CaseCalligraphyPicker>[0]> & { locale?: "en" | "ur" } = {},
) {
  const { locale = "en", ...rest } = props;
  const text = rest.text ?? "Ayesha";
  const onStyle = vi.fn();
  const onFinish = vi.fn();
  const onRetry = vi.fn();
  render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? enMessages : urMessages}>
      <CaseCalligraphyPicker
        text={text}
        script="latin"
        styles={stylesFor(text, "latin")}
        active="script"
        finish="gold"
        fonts={ready}
        onStyle={onStyle}
        onFinish={onFinish}
        onRetry={onRetry}
        tooLong={false}
        {...rest}
      />
    </NextIntlClientProvider>,
  );
  return { onStyle, onFinish, onRetry };
}

describe("CaseCalligraphyPicker", () => {
  it("shows the name live in each offered style when there are no swatch pictures", () => {
    setup();
    const radios = screen.getAllByRole("radio");
    // 4 Latin styles + 2 foils.
    expect(radios).toHaveLength(6);
    expect(screen.getByRole("radio", { name: "Script" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getAllByText("Ayesha")).toHaveLength(4);
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("draws Urdu names right to left in the Arabic-script styles", () => {
    setup({
      text: "عائشہ",
      script: "arabic",
      styles: stylesFor("عائشہ", "latin"),
      active: "nastaliq",
    });
    expect(screen.getByRole("radio", { name: "Nastaliq" })).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "Script" })).toBeNull();
    for (const el of screen.getAllByText("عائشہ")) expect(el.getAttribute("dir")).toBe("rtl");
  });

  it("picks a style and a foil", () => {
    const { onStyle, onFinish } = setup();
    fireEvent.click(screen.getByRole("radio", { name: "Serif monogram" }));
    expect(onStyle).toHaveBeenCalledWith("monogram");
    fireEvent.click(screen.getByRole("radio", { name: "Silver foil" }));
    expect(onFinish).toHaveBeenCalledWith("silver");
  });

  it("has loading, error and too-long states", () => {
    setup({ fonts: { kind: "loading" } });
    expect(screen.getByRole("status").textContent).toContain("Loading calligraphy styles");
    cleanup();
    const { onRetry } = setup({ fonts: { kind: "error" } });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalled();
    cleanup();
    setup({ tooLong: true });
    expect(screen.getByText(/too long for the case width/)).toBeTruthy();
  });

  it("is translated in Urdu", () => {
    setup({ locale: "ur" });
    expect(screen.getByRole("radio", { name: "سنہری فوائل" })).toBeTruthy();
  });
});
