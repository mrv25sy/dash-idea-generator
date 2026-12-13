import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ started: [] as string[], hidden: [] as string[], fail: false }));
vi.mock("@/lib/store-client", () => {
  const from = (table: string) => {
    const query = {
      select: () => query,
      order: () => query,
      in: () => query,
      then: (resolve: (value: { data: { key: string; value: string }[] | null; error: { message: string } | null }) => unknown) => {
        state.started.push(table);
        return Promise.resolve({
          data: state.fail ? null : table === "store_settings" ? [{ key: "hidden_sections_json", value: JSON.stringify(state.hidden) }] : [],
          error: state.fail ? { message: "Offline" } : null,
        }).then(resolve);
      },
    };
    return query;
  };
  return { storeClient: { from }, supabase: { from } };
});

afterEach(() => { vi.restoreAllMocks(); });

describe("catalog loading", () => {
  it("starts lazy product and bundle requests alongside settings, caches only in memory, and refreshes saved visibility", async () => {
    const { loadCatalog, sectionHidden } = await import("@/data/products");
    expect(sectionHidden("singles")).toBe(true);
    const first = loadCatalog();
    expect(loadCatalog()).toBe(first);
    await first;
    expect(state.started).toEqual(["products", "bundles", "store_settings"]);
    expect(sectionHidden("singles")).toBe(false);

    await loadCatalog();
    expect(state.started).toHaveLength(3);
    state.hidden = ["singles"];
    await loadCatalog(true);
    expect(sectionHidden("singles")).toBe(true);
    expect(state.started).toHaveLength(6);

    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now + 31_000);
    await loadCatalog();
    expect(state.started).toHaveLength(9);
  });
});