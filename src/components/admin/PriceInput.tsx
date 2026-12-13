import { useEffect, useState } from "react";

export function normalizePriceText(text: string) {
  return text.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) - (digit >= "۰" ? 0x6f0 : 0x660))).replace(/٫/g, ".");
}

/** Keep the typed draft, including an empty value and an unfinished decimal. */
export function PriceInput({ value, onChange, className, label }: { value: number | null; onChange: (value: number | null) => void; className: string; label: string }) {
  const [draft, setDraft] = useState(value == null ? "" : String(value));
  useEffect(() => {
    setDraft((current) => {
      const parsed = current === "" ? null : Number(normalizePriceText(current));
      return parsed === value || (current === "" && value === 0) ? current : value == null ? "" : String(value);
    });
  }, [value]);
  return <input aria-label={label} className={className} type="text" inputMode="decimal" value={draft} onChange={(event) => {
    const next = normalizePriceText(event.target.value);
    if (!/^\d*(\.\d*)?$/.test(next)) return;
    setDraft(next);
    onChange(next === "" ? null : Number(next) || 0);
  }} />;
}