import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it } from "vitest";
import enMessages from "@/messages/en.json";
import { materialAngles } from "@/lib/store/case-materials";
import { CaseAngleRow } from "./case-angle-row";

afterEach(cleanup);

function renderRow(photos = materialAngles("wood")) {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <CaseAngleRow materialName="Wood" photos={photos} />
    </NextIntlClientProvider>,
  );
}

describe("CaseAngleRow", () => {
  it("shows every angle with its view name and the example-name note", () => {
    renderRow();
    expect(screen.getByRole("heading", { name: "See this material" })).toBeTruthy();
    for (const v of ["Back", "Front", "Left side", "Right side", "Name close-up"]) {
      expect(screen.getByRole("button", { name: `See the ${v} photo larger` })).toBeTruthy();
    }
    expect(screen.getByAltText("Wood: Quality close-up")).toBeTruthy();
    expect(screen.getByText(/Your own design and name go here/)).toBeTruthy();
  });

  it("opens the viewer on the tapped view and steps through the photos", () => {
    renderRow();
    fireEvent.click(screen.getByRole("button", { name: "See the Top edge photo larger" }));
    expect(screen.getByRole("dialog", { name: "Wood: Top edge" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next photo" }));
    expect(screen.getByRole("dialog", { name: "Wood: Bottom edge" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Previous photo" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous photo" }));
    expect(screen.getByRole("dialog", { name: "Wood: Right side" })).toBeTruthy();
  });

  it("renders nothing without photos", () => {
    const { container } = renderRow([]);
    expect(container.innerHTML).toBe("");
  });
});
