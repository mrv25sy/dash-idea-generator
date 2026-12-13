import logo from "@/assets/vice-share.jpg.asset.json";

export const SITE_ORIGIN = "https://crimson-center-mark.lovable.app";
export const pageUrl = (path: string) => new URL(path, SITE_ORIGIN).href;
export function shareImage(src?: string): string | undefined {
  if (!src) return undefined;
  try {
    const url = new URL(src, SITE_ORIGIN);
    if (url.protocol !== "https:") return undefined;
    url.hash = "";
    return url.href;
  } catch { return undefined; }
}
export const logoShareImage = pageUrl(logo.url);
export function imageMeta(src?: string) {
  const image = shareImage(src);
  return image ? [
    { property: "og:image", content: image },
    { name: "twitter:image", content: image },
  ] : [];
}