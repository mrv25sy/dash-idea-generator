/** Presentation-only ordering: never inserts sizes or changes their saved labels. */
export function sortSizes(sizes: readonly string[]): string[] {
  const order = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL", "ONESIZE"];
  const rank = (size: string) => {
    const key = size.trim().toUpperCase().replace(/[\s-]/g, "");
    const aliases: Record<string, string> = { SMALL: "S", MEDIUM: "M", LARGE: "L", "2XL": "XXL", "3XL": "XXXL", OS: "ONESIZE", OSFA: "ONESIZE" };
    const index = order.indexOf(aliases[key] ?? key);
    return index < 0 ? order.length : index;
  };
  return [...sizes].sort((a, b) => rank(a) - rank(b));
}