import { describe, expect, it } from "vitest";
import { imageMeta, logoShareImage, pageUrl, shareImage } from "@/lib/share-images";

describe("sharing images", () => {
  it("uses the Vice logo for the homepage", () => {
    expect(logoShareImage).toMatch(/^https:\/\/crimson-center-mark\.lovable\.app\/.+vice-share\.jpg$/);
  });
  it("uses the product photo in both preview tags without its display label", () => {
    expect(imageMeta("https://images.example.com/product.jpg#name=Front")).toEqual([
      { property: "og:image", content: "https://images.example.com/product.jpg" },
      { name: "twitter:image", content: "https://images.example.com/product.jpg" },
    ]);
  });
  it("keeps signed image access and ignores invalid sources", () => {
    expect(shareImage("https://images.example.com/photo?token=signed#name=Front")).toBe("https://images.example.com/photo?token=signed");
    expect(imageMeta()).toEqual([]);
    expect(imageMeta("data:image/png;base64,abc")).toEqual([]);
  });
  it("points product sharing URLs at the product itself", () => {
    expect(pageUrl("/product/hoodie-type-1")).toBe("https://crimson-center-mark.lovable.app/product/hoodie-type-1");
  });
});