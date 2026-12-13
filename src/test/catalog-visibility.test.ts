import { describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ hidden: ["drops", "hero-drops", "bundles"], fail: false }));
vi.mock("@/lib/store-client", () => {
  const client = { from: (table: string) => ({ select: () => ({
    order: () => ({ order: async () => ({ data: [], error: null }) }),
    in: async () => state.fail ? { data: null, error: { message: "Offline" } } : { data: [{ key: "hidden_sections_json", value: JSON.stringify(state.hidden) }], error: null },
  }) }) };
  return { storeClient: client, supabase: client };
});
import { loadCatalog, sectionHidden } from "@/data/products";
describe("visibility settings", () => {
  it("never assumes hidden items are visible before settings arrive, including first visits", async () => {
    expect(sectionHidden("drops")).toBe(true);
    expect(sectionHidden("hero-drops")).toBe(true);
    await loadCatalog();
    expect(sectionHidden("drops")).toBe(true);
    expect(sectionHidden("hero-drops")).toBe(true);
    expect(sectionHidden("bundles")).toBe(true);
    expect(sectionHidden("singles")).toBe(false);
  });
  it("reflects changed visibility after a saved settings reload", async () => {
    state.hidden = ["singles"];
    await loadCatalog(true);
    expect(sectionHidden("singles")).toBe(true);
    expect(sectionHidden("bundles")).toBe(false);
  });
  it("retains last known hidden sections if settings refresh fails", async () => {
    state.fail = true;
    await loadCatalog(true);
    expect(sectionHidden("singles")).toBe(true);
  });
});
