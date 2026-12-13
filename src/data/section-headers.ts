export type SectionHeader = { eyebrow: string; title: string; description: string };
export const DEFAULT_SECTION_HEADERS = {
  singles: { eyebrow: "Everyday", title: "Singles", description: "Hoodies, T-shirts and caps for every day." },
  bundles: { eyebrow: "Bundles", title: "Get the Fit", description: "Pieces that go together, for less." },
} satisfies Record<string, SectionHeader>;
export type SectionHeaderId = keyof typeof DEFAULT_SECTION_HEADERS;
export type SectionHeaders = Record<SectionHeaderId, SectionHeader>;

// Empty text is intentional: owners can remove a label or description.
export function parseSectionHeaders(value: unknown): SectionHeaders {
  const result = structuredClone(DEFAULT_SECTION_HEADERS);
  if (!value || typeof value !== "object") return result;
  for (const id of ["singles", "bundles"] as const) {
    const header = (value as Record<string, unknown>)[id];
    if (!header || typeof header !== "object") continue;
    for (const field of ["eyebrow", "title", "description"] as const) {
      const text = (header as Record<string, unknown>)[field];
      if (typeof text === "string") result[id][field] = text;
    }
  }
  return result;
}