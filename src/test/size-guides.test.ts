import { describe, expect, it } from "vitest";
import { addWeightColumn, measurementUnit, removeGuideColumn, guideFor, type SizeGuide } from "@/lib/size-guides";

const g = (id: string, category: string, productIds: string[] = []): SizeGuide => ({ id, name: id, category, productIds, columns: [], rows: [] });
const guides = [g("fallback", ""), g("hoodie", "hoodie"), g("boxy", "", ["boxy-hoodie"])];

describe("size guides", () => {
  it("keeps old measurements in cm and adds product weight in g", () => {
    const old = { ...g("test", ""), columns: ["Chest"], rows: [{ size: "M", values: ["55"] }] };
    const withWeight = addWeightColumn(old);
    expect(measurementUnit(old, 0)).toBe("cm");
    expect(withWeight.columns).toEqual(["Chest", "Weight"]);
    expect(withWeight.units).toEqual(["cm", "g"]);
    expect(withWeight.rows[0]?.values).toEqual(["55", ""]);
    expect(measurementUnit(withWeight, 1)).toBe("g");
    expect(old.columns).toEqual(["Chest"]);
  });
  it("keeps weight units aligned after removing another column", () => {
    const withWeight = addWeightColumn({ ...g("test", ""), columns: ["Chest"], rows: [{ size: "M", values: ["55"] }] });
    const result = removeGuideColumn(withWeight, 0);
    expect(result.columns).toEqual(["Weight"]);
    expect(measurementUnit(result, 0)).toBe("g");
    expect(result.rows[0]?.values).toEqual([""]);
    expect(removeGuideColumn(result, 0).columns).toEqual([]);
  });
  it("design-specific guide beats its category", () => expect(guideFor(guides, "boxy-hoodie", "hoodie")?.id).toBe("boxy"));
  it("category default", () => expect(guideFor(guides, "midnight", "hoodie")?.id).toBe("hoodie"));
  it("falls back to general guide", () => expect(guideFor(guides, "x", "pants")?.id).toBe("fallback"));
  it("no guide when nothing matches", () => expect(guideFor([g("hoodie", "hoodie")], "x", "pants")).toBeNull());
});
