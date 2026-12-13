import { beforeEach, describe, expect, it, vi } from "vitest";
import { BANNER_MAX_BYTES, uploadBannerFiles } from "@/lib/banner-upload";

const storage = () => ({
  upload: vi.fn().mockResolvedValue({ error: null }),
  createSignedUrl: vi.fn().mockResolvedValue({ error: null, data: { signedUrl: "https://example.com/banner.png" } }),
});
beforeEach(() => { vi.stubGlobal("crypto", { randomUUID: () => "unique-banner-id" }); });

describe("banner uploads", () => {
  it("keeps upload failures instead of staging an empty successful upload", async () => {
    const bucket = storage();
    bucket.upload.mockResolvedValue({ error: { message: "new row violates row-level security policy" } });
    const result = await uploadBannerFiles([new File(["image"], "banner.png", { type: "image/png" })], bucket);
    expect(result.added).toEqual([]);
    expect(result.errors).toHaveLength(1);
    expect(bucket.createSignedUrl).not.toHaveBeenCalled();
  });
  it("stages successful files while retaining failed files in a mixed batch", async () => {
    const bucket = storage();
    bucket.upload.mockResolvedValueOnce({ error: { message: "denied" } });
    const result = await uploadBannerFiles([new File(["a"], "a.png", { type: "image/png" }), new File(["b"], "b.png", { type: "image/png" })], bucket);
    expect(result.added).toEqual([{ src: "https://example.com/banner.png", placement: "after-drops", titleSize: "l" }]);
    expect(result.errors).toHaveLength(1);
  });
  it("does not stage an image without a working display link", async () => {
    const bucket = storage();
    bucket.createSignedUrl.mockResolvedValue({ error: { message: "read denied" }, data: null });
    const result = await uploadBannerFiles([new File(["a"], "a.png", { type: "image/png" })], bucket);
    expect(result.added).toEqual([]);
    expect(result.errors).toHaveLength(1);
  });
  it("rejects files over the existing 10 MB storage limit before uploading", async () => {
    const bucket = storage();
    const file = new File(["a"], "large.png", { type: "image/png" });
    Object.defineProperty(file, "size", { value: BANNER_MAX_BYTES + 1 });
    const result = await uploadBannerFiles([file], bucket);
    expect(bucket.upload).not.toHaveBeenCalled();
    expect(result.errors).toHaveLength(1);
  });
  it("rejects non-image uploads", async () => {
    const bucket = storage();
    const result = await uploadBannerFiles([new File(["html"], "banner.html", { type: "text/html" })], bucket);
    expect(bucket.upload).not.toHaveBeenCalled();
    expect(result.added).toEqual([]);
  });
  it("reports network exceptions and continues remaining uploads", async () => {
    const bucket = storage();
    bucket.upload.mockRejectedValueOnce(new Error("Network unavailable"));
    const result = await uploadBannerFiles([new File(["a"], "a.png", { type: "image/png" }), new File(["b"], "b.png", { type: "image/png" })], bucket);
    expect(result.added).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
  });
});