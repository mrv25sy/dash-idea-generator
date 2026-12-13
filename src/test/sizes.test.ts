import { describe, expect, it } from "vitest";
import { sortSizes } from "@/lib/sizes";

describe("listed size ordering", () => {
  it("sorts standard clothing sizes", () => {
    expect(sortSizes(["M", "L", "XL", "S"])).toEqual(["S", "M", "L", "XL"]);
  });
  it("never inserts an absent Large size", () => {
    expect(sortSizes(["XL", "S", "M"])).toEqual(["S", "M", "XL"]);
  });
  it("recognizes common labels without renaming them", () => {
    expect(sortSizes(["3XL", "Large", "XS", "2XL", "Small", "Medium"])).toEqual(["XS", "Small", "Medium", "Large", "2XL", "3XL"]);
  });
  it("preserves custom sizes and the original saved array", () => {
    const saved = ["6 m²", "XL", "Custom fit", "S"];
    expect(sortSizes(saved)).toEqual(["S", "XL", "6 m²", "Custom fit"]);
    expect(saved).toEqual(["6 m²", "XL", "Custom fit", "S"]);
    expect(sortSizes([])).toEqual([]);
  });
});