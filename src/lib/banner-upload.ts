import type { Banner } from "@/data/products";

export const BANNER_MAX_BYTES = 10 * 1024 * 1024;
export const BANNER_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif",
};
type StorageResult = { error: { message: string } | null };
type BannerStorage = {
  upload: (path: string, file: File, options: { contentType: string }) => PromiseLike<StorageResult>;
  createSignedUrl: (path: string, seconds: number) => PromiseLike<StorageResult & { data: { signedUrl: string } | null }>;
};

export async function uploadBannerFiles(files: File[], storage: BannerStorage) {
  const added: Banner[] = [];
  const errors: string[] = [];
  for (const file of files) {
    const extension = BANNER_IMAGE_TYPES[file.type];
    if (!extension) { errors.push(`${file.name}: choose a JPEG, PNG, WebP, GIF or AVIF image.`); continue; }
    if (file.size > BANNER_MAX_BYTES) { errors.push(`${file.name}: image exceeds 10 MB — please compress or resize before uploading.`); continue; }
    try {
      const path = `banners/${crypto.randomUUID()}.${extension}`;
      const uploaded = await storage.upload(path, file, { contentType: file.type });
      if (uploaded.error) { errors.push(`${file.name}: upload failed — ${uploaded.error.message}`); continue; }
      const signed = await storage.createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (signed.error || !signed.data?.signedUrl) {
        errors.push(`${file.name}: image uploaded, but its display link could not be created — ${signed.error?.message ?? "no link returned"}.`);
        continue;
      }
      added.push({ src: signed.data.signedUrl, placement: "after-drops", titleSize: "l" });
    } catch (error) {
      errors.push(`${file.name}: ${error instanceof Error ? error.message : "upload failed; please try again"}`);
    }
  }
  return { added, errors };
}