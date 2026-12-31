import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DaamSignatureLoader, DaamSignatureMark } from "./daam-signature-mark";

describe("DaamSignatureMark", () => {
  it("renders the [ PAKFON ] mark, LTR, decorative", () => {
    const { container } = render(<DaamSignatureMark />);
    const mark = container.querySelector(".daam-mark")!;
    expect(mark.getAttribute("dir")).toBe("ltr");
    expect(mark.getAttribute("aria-hidden")).toBe("true");
    expect(mark.getAttribute("data-play")).toBe("once");
    expect(mark.textContent).toBe("[PAKFON]");
    expect(mark.querySelector(".daam-mark-shine")).not.toBeNull();
  });

  it("loader loops and has a status label", () => {
    render(<DaamSignatureLoader label="Loading…" />);
    const status = screen.getByRole("status", { name: "Loading…" });
    expect(status.querySelector('[data-play="loop"]')).not.toBeNull();
  });
});
