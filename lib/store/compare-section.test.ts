import { afterEach, describe, expect, it, vi } from "vitest";
import { PART_CATEGORIES } from "./pc-parts";
import {
  COMPARE_KEY,
  PC_COMPARE_GROUPS,
  PHONE_COMPARE_STORE,
  SECTION_COMPARE_EVENT,
  SECTION_COMPARE_KEYS,
  addToCompare,
  addToSectionCompare,
  cleanSectionList,
  clearSectionCompare,
  compareHref,
  compareSectionForPath,
  compareStoreFor,
  firstNumber,
  pcGroupFromParam,
  planSectionAdd,
  readCompare,
  readSectionCompare,
  removeFromSectionCompare,
  restartSectionCompare,
  rowDiffers,
  sectionCompareHref,
  sectionListHref,
  slugFromHref,
  toggleSectionCompare,
  unionSpecKeys,
  writeSectionCompare,
} from "./compare";

afterEach(() => {
  window.localStorage.removeItem(COMPARE_KEY);
  window.localStorage.removeItem(SECTION_COMPARE_KEYS.laptops);
  window.localStorage.removeItem(SECTION_COMPARE_KEYS.pc);
});

describe("section compare lists", () => {
  it("keeps each section in its own storage key, apart from phones", () => {
    expect(COMPARE_KEY).toBe("daam-compare-v1");
    expect(SECTION_COMPARE_KEYS).toEqual({
      laptops: "daam-compare-laptops-v1",
      pc: "daam-compare-pc-v1",
    });
    addToCompare("aaa1");
    addToSectionCompare("laptops", "hp-victus-15", null);
    addToSectionCompare("pc", "msi-rtx-4060", "gpu");
    expect(readCompare()).toEqual(["aaa1"]);
    expect(JSON.parse(window.localStorage.getItem(COMPARE_KEY)!)).toEqual(["aaa1"]);
    expect(readSectionCompare("laptops")).toEqual({ group: null, ids: ["hp-victus-15"] });
    expect(readSectionCompare("pc")).toEqual({ group: "gpu", ids: ["msi-rtx-4060"] });
    clearSectionCompare("laptops");
    expect(readCompare()).toEqual(["aaa1"]);
    expect(readSectionCompare("pc").ids).toEqual(["msi-rtx-4060"]);
  });

  it("adds up to three laptops and never replaces one silently", () => {
    for (const s of ["a-1", "b-2", "c-3"])
      expect(addToSectionCompare("laptops", s, null)).toBe("added");
    expect(addToSectionCompare("laptops", "a-1", null)).toBe("exists");
    expect(addToSectionCompare("laptops", "d-4", null)).toBe("full");
    expect(toggleSectionCompare("laptops", "d-4", null)).toBe("full");
    expect(readSectionCompare("laptops").ids).toEqual(["a-1", "b-2", "c-3"]);
  });

  it("only compares PC parts of the same category", () => {
    expect(addToSectionCompare("pc", "rtx-4060", "gpu")).toBe("added");
    expect(addToSectionCompare("pc", "ryzen-7-7800x3d", "cpu")).toBe("other-group");
    expect(toggleSectionCompare("pc", "ryzen-7-7800x3d", "cpu")).toBe("other-group");
    expect(readSectionCompare("pc")).toEqual({ group: "gpu", ids: ["rtx-4060"] });
    // Only on the buyer's own choice: start a new list with the processor.
    expect(restartSectionCompare("pc", "ryzen-7-7800x3d", "cpu")).toBe("added");
    expect(readSectionCompare("pc")).toEqual({ group: "cpu", ids: ["ryzen-7-7800x3d"] });
  });

  it("frees the category once the list is empty", () => {
    addToSectionCompare("pc", "rtx-4060", "gpu");
    removeFromSectionCompare("pc", "rtx-4060");
    expect(readSectionCompare("pc")).toEqual({ group: null, ids: [] });
    expect(addToSectionCompare("pc", "ryzen-5-7600", "cpu")).toBe("added");
  });

  it("toggles and tells other components", () => {
    const listener = vi.fn();
    window.addEventListener(SECTION_COMPARE_EVENT, listener);
    expect(toggleSectionCompare("laptops", "a-1", null)).toBe("added");
    expect(toggleSectionCompare("laptops", "a-1", null)).toBe("removed");
    window.removeEventListener(SECTION_COMPARE_EVENT, listener);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(readSectionCompare("laptops").ids).toEqual([]);
  });

  it("rejects bad ids and PC parts without a category", () => {
    expect(addToSectionCompare("laptops", "Bad Slug", null)).toBe("invalid");
    expect(addToSectionCompare("pc", "rtx-4060", null)).toBe("invalid");
    expect(addToSectionCompare("pc", "rtx-4060", "toaster")).toBe("invalid");
    expect(readSectionCompare("pc").ids).toEqual([]);
  });

  it("survives broken or blocked storage", () => {
    window.localStorage.setItem(SECTION_COMPARE_KEYS.pc, "{oops");
    expect(readSectionCompare("pc")).toEqual({ group: null, ids: [] });
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => writeSectionCompare("laptops", { group: null, ids: ["a-1"] })).not.toThrow();
    spy.mockRestore();
  });

  it("cleans stored lists", () => {
    expect(
      cleanSectionList({ group: "x", ids: ["a", "a", 3, "B!", "b", "c", "d"] }, "laptops"),
    ).toEqual({
      group: null,
      ids: ["a", "b", "c"],
    });
    expect(cleanSectionList({ group: "nope", ids: ["a"] }, "pc")).toEqual({ group: null, ids: [] });
    expect(cleanSectionList({ group: "ram", ids: [] }, "pc")).toEqual({ group: null, ids: [] });
    expect(cleanSectionList(["a"], "laptops")).toEqual({ group: null, ids: [] });
    expect(cleanSectionList(null, "pc")).toEqual({ group: null, ids: [] });
  });

  it("plans an add without touching storage", () => {
    const list = { group: "gpu", ids: ["a"] };
    expect(planSectionAdd(list, "pc", "b", "gpu")).toEqual({
      result: "added",
      next: { group: "gpu", ids: ["a", "b"] },
    });
    expect(planSectionAdd(list, "pc", "b", "ssd").result).toBe("other-group");
    expect(window.localStorage.getItem(SECTION_COMPARE_KEYS.pc)).toBeNull();
  });
});

describe("section compare links", () => {
  it("reads the slug from a card link", () => {
    expect(slugFromHref("/store/laptops/hp-victus-15")).toBe("hp-victus-15");
    expect(slugFromHref("/store/pc/msi-rtx-4060/?x=1#y")).toBe("msi-rtx-4060");
    expect(slugFromHref("/store/pc/Bad Slug")).toBeNull();
  });

  it("builds compare and list links", () => {
    expect(sectionCompareHref("laptops", [])).toBe("/store/laptops/compare");
    expect(sectionCompareHref("laptops", ["a-1", "b-2"])).toBe(
      "/store/laptops/compare?ids=a-1,b-2",
    );
    expect(sectionCompareHref("pc", ["x", "<b>"])).toBe("/store/pc/compare?ids=x");
    expect(sectionListHref("laptops", null)).toBe("/store/laptops");
    expect(sectionListHref("pc", "gpu")).toBe("/store/pc");
    expect(sectionListHref("pc", "ram")).toBe("/store/pc?cat=ram");
    expect(sectionListHref("pc", null)).toBe("/store/pc");
  });

  it("knows which list a page follows", () => {
    expect(compareSectionForPath("/store")).toBe("phones");
    expect(compareSectionForPath("/store/apple-iphone-17-d1")).toBe("phones");
    expect(compareSectionForPath("/store/laptops")).toBe("laptops");
    expect(compareSectionForPath("/store/laptops/hp-1")).toBe("laptops");
    expect(compareSectionForPath("/store/pc")).toBe("pc");
    expect(compareSectionForPath("/store/pcx")).toBe("phones");
  });

  it("keeps the PC categories in step with the PC page", () => {
    expect([...PC_COMPARE_GROUPS]).toEqual(PART_CATEGORIES);
    expect(pcGroupFromParam("ram")).toBe("ram");
    expect(pcGroupFromParam(null)).toBe("gpu");
    expect(pcGroupFromParam("toaster")).toBe("gpu");
  });

  it("gives the phone view exactly the phone functions", () => {
    expect(compareStoreFor("phones", null)).toBe(PHONE_COMPARE_STORE);
    PHONE_COMPARE_STORE.write(["aaa1"]);
    expect(PHONE_COMPARE_STORE.read()).toEqual(["aaa1"]);
    expect(PHONE_COMPARE_STORE.href(["aaa1"])).toBe(compareHref(["aaa1"]));
    const pc = compareStoreFor("pc", "ssd");
    pc.write(["s-1", "s-2"]);
    expect(readSectionCompare("pc")).toEqual({ group: "ssd", ids: ["s-1", "s-2"] });
    expect(pc.read()).toEqual(["s-1", "s-2"]);
    expect(pc.href(["s-1"])).toBe("/store/pc/compare?ids=s-1");
    expect(readCompare()).toEqual(["aaa1"]);
  });
});

describe("differences", () => {
  it("marks rows whose listed values differ", () => {
    expect(rowDiffers(["16GB", "16 gb ", null])).toBe(false);
    expect(rowDiffers(["16GB", "16GB"])).toBe(false);
    expect(rowDiffers(["Windows 11", "windows  11"])).toBe(false);
    expect(rowDiffers(["16GB", "8GB"])).toBe(true);
    expect(rowDiffers(["16GB", null, null])).toBe(false);
    expect(rowDiffers([null, null])).toBe(false);
  });

  it("reads plain numbers and joins spec keys", () => {
    expect(firstNumber("Up To 5,500MB/s")).toBe(5500);
    expect(firstNumber("16")).toBe(16);
    expect(firstNumber("0.03ms")).toBe(0.03);
    expect(firstNumber("Yes")).toBeNull();
    expect(firstNumber(undefined)).toBeNull();
    expect(
      unionSpecKeys([
        [
          ["a", "1"],
          ["b", "2"],
        ],
        [
          ["c", "3"],
          ["a", "4"],
        ],
      ]),
    ).toEqual(["a", "b", "c"]);
  });
});
