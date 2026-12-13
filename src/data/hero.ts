// Homepage top section settings (store_settings.hero_json). "default" = the built-in logo + headline.
import { useSyncExternalStore } from "react";
import { storeClient } from "@/lib/store-client";

export type HeroSettings = {
  mode: "default" | "image" | "video";
  url: string;
  mobileUrl?: string;
  headline: string;
  subtext: string;
  overlay: number; // 0-80 darkness %
  logoMode?: "default" | "image" | "video" | "none";
  logoUrl?: string;
  logoSize?: number; // px height
};
export const HERO_DEFAULT: HeroSettings = { mode: "default", url: "", headline: "Street calls,\nwe answer", subtext: "", overlay: 40 };

let current: HeroSettings = HERO_DEFAULT;
let version = 0;
const subs = new Set<() => void>();
const emit = () => { version++; subs.forEach((f) => f()); };
export const getHero = () => current;
export function useHero() {
  useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => version, () => 0);
  return current;
}
let loading: Promise<void> | null = null;
let loaded = false;
/** Catalog loads hero copy with visibility settings to avoid a second startup request. */
export function applyHeroValue(value: string | null | undefined) {
  try { current = value ? { ...HERO_DEFAULT, ...JSON.parse(value) } : HERO_DEFAULT; } catch { return; }
  loaded = true;
  emit();
}
export function loadHero(force = false) {
  if (loading && !force) return loading;
  if (loaded && !force) return Promise.resolve();
  loading = (async () => {
    const { data, error } = await storeClient.from("store_settings").select("value").eq("key", "hero_json").maybeSingle();
    if (!error) applyHeroValue(data?.value);
  })().finally(() => { loading = null; });
  return loading;
}
export async function saveHero(h: HeroSettings) {
  const { error } = await storeClient.from("store_settings").upsert({ key: "hero_json", value: JSON.stringify(h), updated_at: new Date().toISOString() });
  if (!error) { current = h; emit(); }
  return error?.message ?? "";
}
