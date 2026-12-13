import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BannersTab, SectionsTab } from "@/components/admin/ContentTabs";

const mocks = vi.hoisted(() => ({
  saved: new Map<string, string>(),
  upload: vi.fn(), signed: vi.fn(), write: vi.fn(), catalog: vi.fn(),
}));
vi.mock("@/lib/store-client", () => {
  const client = {
    from: () => ({
      select: () => ({
        eq: (_field: string, key: string) => ({ maybeSingle: async () => ({ data: mocks.saved.has(key) ? { value: mocks.saved.get(key) } : null, error: null }) }),
        order: async () => ({ data: [], error: null }),
      }),
      upsert: (row: { key: string; value: string }) => {
        mocks.write(row);
        mocks.saved.set(row.key, row.value);
        return { error: null, select: () => ({ single: async () => ({ data: { value: row.value }, error: null }) }) };
      },
    }),
    storage: { from: () => ({ upload: mocks.upload, createSignedUrl: mocks.signed }) },
  };
  return { storeClient: client, supabase: client };
});
vi.mock("@/data/products", () => ({
  loadCatalog: mocks.catalog, resolveImage: (value: string) => value,
  toBanner: (value: unknown) => value, dropClosed: () => false,
  sectionAnchor: (name: string) => `section-${name.toLowerCase()}`,
  BUILTIN_SECTIONS: [{ id: "bundles", label: "Bundles (Get the Fit)" }], BANNER_PLACEMENTS: [{ id: "after-drops", label: "Under Drops" }],
}));
beforeEach(() => {
  vi.clearAllMocks(); mocks.saved.clear(); mocks.saved.set("banners_json", "[]");
  vi.stubGlobal("crypto", { randomUUID: () => "test-banner" });
  mocks.upload.mockResolvedValue({ error: null });
  mocks.signed.mockResolvedValue({ data: { signedUrl: "https://example.com/banner.png" }, error: null });
});
afterEach(cleanup);

describe("explicit admin content saving", () => {
  it("uploads a banner without publishing until Save, then persists it", async () => {
    render(<BannersTab />);
    const upload = await screen.findByLabelText("Add banner photos");
    fireEvent.change(upload, { target: { files: [new File(["a"], "photo.png", { type: "image/png" })] } });
    const save = screen.getByRole("button", { name: "Save changes" });
    await waitFor(() => expect(save).toBeEnabled());
    expect(mocks.write).not.toHaveBeenCalled();
    fireEvent.click(save);
    await waitFor(() => expect(save).toBeDisabled());
    expect(JSON.parse(mocks.saved.get("banners_json") ?? "null")).toEqual([{ src: "https://example.com/banner.png", placement: "after-drops", titleSize: "l" }]);
    expect(mocks.catalog).toHaveBeenCalledWith(true);
  });
  it("does not mark failed uploads as publishable", async () => {
    mocks.upload.mockResolvedValue({ error: { message: "permission denied" } });
    render(<BannersTab />);
    fireEvent.change(await screen.findByLabelText("Add banner photos"), { target: { files: [new File(["a"], "photo.png", { type: "image/png" })] } });
    await screen.findByRole("alert");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it("discards staged banners without changing saved content", async () => {
    render(<BannersTab />);
    fireEvent.change(await screen.findByLabelText("Add banner photos"), { target: { files: [new File(["a"], "photo.png", { type: "image/png" })] } });
    const discard = screen.getByRole("button", { name: "Discard" });
    await waitFor(() => expect(discard).toBeEnabled());
    fireEvent.click(discard);
    expect(mocks.saved.get("banners_json")).toBe("[]");
    expect(mocks.write).not.toHaveBeenCalled();
  });
  it("persists edited Singles descriptions only after Save", async () => {
    render(<SectionsTab />);
    fireEvent.change(await screen.findByLabelText("Description", { selector: "#singles-description" }), { target: { value: "New collection" } });
    expect(mocks.write).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(mocks.saved.has("section_headers_json")).toBe(true));
    expect(JSON.parse(mocks.saved.get("section_headers_json") ?? "null").singles.description).toBe("New collection");
  });
  it("stages and saves hiding Bundles without deleting its content", async () => {
    render(<SectionsTab />);
    const toggle = await screen.findByRole("checkbox", { name: "Show Bundles (Get the Fit)" });
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(mocks.write).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(mocks.saved.get("hidden_sections_json")).toBe('["bundles"]'));
  });

});