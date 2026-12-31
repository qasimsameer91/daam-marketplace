import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBgRemoval } from "@/hooks/use-bg-removal";
import enMessages from "@/messages/en.json";
import urMessages from "@/messages/ur.json";
import { CaseBgToggle } from "./case-bg-toggle";

const { removeBackground } = vi.hoisted(() => ({ removeBackground: vi.fn() }));
vi.mock("@/lib/store/bg-removal-runtime", () => ({ removeBackground }));

afterEach(() => {
  cleanup();
  removeBackground.mockReset();
});

function Harness({ photo }: { photo: HTMLImageElement | null }) {
  const bg = useBgRemoval(photo);
  return (
    <>
      <CaseBgToggle
        mode={bg.mode}
        status={bg.status}
        done={bg.cutout !== null}
        onChoose={bg.choose}
      />
      <output data-testid="shown">
        {bg.shown === null ? "none" : bg.shown === photo ? "original" : "cutout"}
      </output>
    </>
  );
}

function setup(photo: HTMLImageElement | null = new Image()) {
  return render(
    <NextIntlClientProvider locale="en" messages={enMessages}>
      <Harness photo={photo} />
    </NextIntlClientProvider>,
  );
}

describe("CaseBgToggle + useBgRemoval", () => {
  it("starts on the original photo and loads nothing", () => {
    setup();
    expect(screen.getByRole("radio", { name: "Original" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getByText(/your photo is not uploaded/)).toBeTruthy();
    expect(screen.getByTestId("shown").textContent).toBe("original");
    expect(removeBackground).not.toHaveBeenCalled();
  });

  it("shows progress, then puts the cut-out on the case; Original switches back", async () => {
    let finish: (c: HTMLCanvasElement) => void = () => {};
    removeBackground.mockImplementation(
      (_photo: unknown, onProgress: (p: unknown) => void) =>
        new Promise((resolve) => {
          onProgress({ stage: "download", share: 0.42 });
          finish = resolve;
        }),
    );
    setup();
    await act(async () => {
      fireEvent.click(screen.getByRole("radio", { name: "Remove background" }));
    });
    expect(screen.getByText("Removing background…")).toBeTruthy();
    expect(screen.getByText(/42%/)).toBeTruthy();
    expect(screen.getByTestId("shown").textContent).toBe("original");
    await act(async () => finish(document.createElement("canvas")));
    expect(screen.getByText(/Background removed\./)).toBeTruthy();
    expect(screen.getByTestId("shown").textContent).toBe("cutout");
    fireEvent.click(screen.getByRole("radio", { name: "Original" }));
    expect(screen.getByTestId("shown").textContent).toBe("original");
    // Back to the cut-out: no second run.
    fireEvent.click(screen.getByRole("radio", { name: "Remove background" }));
    expect(screen.getByTestId("shown").textContent).toBe("cutout");
    expect(removeBackground).toHaveBeenCalledTimes(1);
  });

  it("keeps the original photo with a message when it fails, and can try again", async () => {
    removeBackground.mockRejectedValueOnce(Object.assign(new Error("x"), { reason: "no-subject" }));
    setup();
    await act(async () => {
      fireEvent.click(screen.getByRole("radio", { name: "Remove background" }));
    });
    expect(screen.getByRole("alert").textContent).toContain("Couldn't find a person or pet");
    expect(screen.getByRole("radio", { name: "Original" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getByTestId("shown").textContent).toBe("original");
    removeBackground.mockResolvedValueOnce(document.createElement("canvas"));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    });
    expect(screen.getByTestId("shown").textContent).toBe("cutout");
  });

  it("has every string in Urdu too", () => {
    expect(Object.keys(urMessages.CaseRender).sort()).toEqual(
      Object.keys(enMessages.CaseRender).sort(),
    );
  });
});
