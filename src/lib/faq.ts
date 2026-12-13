import { queryOptions } from "@tanstack/react-query";
import { FAQ } from "@/data/faq";
import { storeClient } from "@/lib/store-client";

export type FaqItem = { id: string; q: string; a: string };
export const FAQ_KEY = "faq_json";
export const defaultFaq = (): FaqItem[] => FAQ.map((item, i) => ({ ...item, id: `default-${i}` }));

export function parseFaq(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) throw new Error("The saved FAQ is invalid. Reload or contact the store owner.");
  const ids = new Set<string>();
  return value.map((item: unknown, i) => {
    if (!item || typeof item !== "object") throw new Error("Invalid FAQ entry.");
    const row = item as Record<string, unknown>;
    if (typeof row["q"] !== "string" || typeof row["a"] !== "string") throw new Error("Invalid FAQ question or answer.");
    const id = typeof row["id"] === "string" ? row["id"] : `faq-${i}`;
    if (ids.has(id)) throw new Error("Duplicate FAQ entry.");
    ids.add(id);
    return { id, q: row["q"], a: row["a"] };
  });
}

export function moveFaq(list: FaqItem[], index: number, direction: -1 | 1): FaqItem[] {
  const next = [...list];
  const other = index + direction;
  const item = next[index];
  const target = next[other];
  if (item && target) { next[index] = target; next[other] = item; }
  return next;
}

export function validateFaq(list: FaqItem[]): string {
  return list.some((item) => !item.q.trim() || !item.a.trim()) ? "Each question needs both a question and an answer." : "";
}

export async function loadFaq(): Promise<FaqItem[]> {
  const { data, error } = await storeClient.from("store_settings").select("value").eq("key", FAQ_KEY).maybeSingle();
  if (error) throw new Error("Couldn't load questions. Please try again.");
  return data?.value == null ? defaultFaq() : parseFaq(JSON.parse(data.value));
}

export const faqQueryOptions = () => queryOptions({ queryKey: [FAQ_KEY], queryFn: loadFaq, staleTime: 0 });

export async function saveFaq(list: FaqItem[]): Promise<void> {
  const validation = validateFaq(list);
  if (validation) throw new Error(validation);
  const { error } = await storeClient.from("store_settings").upsert({ key: FAQ_KEY, value: JSON.stringify(list), updated_at: new Date().toISOString() });
  if (error) throw new Error("Couldn't save questions. Check your admin session and try again.");
}