import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FAQ_KEY, loadFaq, moveFaq, saveFaq, type FaqItem } from "@/lib/faq";
import { AdminTextInput, AdminTextArea } from "@/components/admin/AdminTextField";

const input = "w-full min-w-0 border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary";

export function FaqTab() {
  const client = useQueryClient();
  const [list, setList] = useState<FaqItem[] | null>(null);
  const [saved, setSaved] = useState<FaqItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const load = async () => {
    setMessage("");
    try { const data = await loadFaq(); setList(data); setSaved(data); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Couldn't load questions."); }
  };
  useEffect(() => { void load(); }, []);
  const dirty = list !== null && JSON.stringify(list) !== JSON.stringify(saved);
  const update = (next: FaqItem[]) => { setList(next); setMessage(""); };
  const save = async () => {
    if (!list) return;
    setBusy(true); setMessage("");
    try { await saveFaq(list); setSaved(list); await client.invalidateQueries({ queryKey: [FAQ_KEY] }); setMessage("Questions saved."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Couldn't save questions."); }
    finally { setBusy(false); }
  };
  if (!list) return <div className="space-y-3"><p role="status">{message || "Loading questions…"}</p>{message && <button className="btn btn-ghost" onClick={() => void load()}>Try again</button>}</div>;
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-display text-2xl uppercase">Shipping & FAQ</h2><p className="mt-2 text-sm text-muted-foreground">Add, edit, remove or reorder questions. Nothing goes live until you save.</p></div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost h-10" disabled={busy} onClick={() => update([...list, { id: crypto.randomUUID(), q: "", a: "" }])}>+ Add question</button>
          <button className="btn btn-ghost h-10" disabled={!dirty || busy} onClick={() => { setList(saved); setMessage("Changes discarded."); }}>Discard changes</button>
          <button className="btn btn-primary h-10" disabled={!dirty || busy} onClick={() => void save()}>{busy ? "Saving…" : "Save changes"}</button>
        </div>
      </div>
      {message && <p role="status" className="text-sm">{message}</p>}
      {!list.length && <p className="border border-border p-5 text-sm text-muted-foreground">No questions. Save to remove them from the website, or add a new question.</p>}
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        {list.map((item, i) => <div key={item.id} className="space-y-3 border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">Question {i + 1}</h3><div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost h-9 px-3" aria-label={`Move question ${i + 1} up`} disabled={i === 0} onClick={() => update(moveFaq(list, i, -1))}>↑</button>
            <button className="btn btn-ghost h-9 px-3" aria-label={`Move question ${i + 1} down`} disabled={i === list.length - 1} onClick={() => update(moveFaq(list, i, 1))}>↓</button>
            <button className="btn btn-ghost h-9 text-destructive" aria-label={`Remove question ${i + 1}`} onClick={() => update(list.filter((row) => row.id !== item.id))}>Remove</button>
          </div></div>
          <label className="block text-xs font-semibold" htmlFor={`question-${item.id}`}>Question</label>
          <AdminTextInput id={`question-${item.id}`} className={input} dir="auto" value={item.q} onValueChange={(q) => update(list.map((row) => row.id === item.id ? { ...row, q } : row))} />
          <label className="block text-xs font-semibold" htmlFor={`answer-${item.id}`}>Answer</label>
          <AdminTextArea id={`answer-${item.id}`} rows={4} className={input} dir="auto" value={item.a} onValueChange={(a) => update(list.map((row) => row.id === item.id ? { ...row, a } : row))} />
        </div>)}
      </fieldset>
    </section>
  );
}