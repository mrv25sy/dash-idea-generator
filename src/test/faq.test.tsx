import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FaqTab } from "@/components/admin/FaqTab";
import { loadFaq, moveFaq, parseFaq, saveFaq, validateFaq, type FaqItem } from "@/lib/faq";

const db = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn() }));
vi.mock("@/lib/store-client", () => ({ storeClient: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: db.read }) }), upsert: db.write }) } }));
const items: FaqItem[] = [{ id: "one", q: "First?", a: "First answer" }, { id: "two", q: "Second?", a: "Second answer" }];
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("FAQ management", () => {
  it("preserves an intentionally empty FAQ", () => expect(parseFaq([])).toEqual([]));
  it("rejects invalid stored questions", () => expect(() => parseFaq([{ q: 12, a: "x" }])).toThrow());
  it("reorders without modifying the original list", () => {
    expect(moveFaq(items, 0, 1).map((item) => item.id)).toEqual(["two", "one"]);
    expect(moveFaq(items, 1, -1).map((item) => item.id)).toEqual(["two", "one"]);
    expect(moveFaq(items, 0, -1)).toEqual(items);
    expect(items[0]?.id).toBe("one");
  });
  it("requires both question and answer, but allows deleting all", () => {
    expect(validateFaq([{ id: "x", q: " ", a: "answer" }])).not.toBe("");
    expect(validateFaq([{ id: "x", q: "question", a: " " }])).not.toBe("");
    expect(validateFaq([])).toBe("");
  });
  it("loads defaults only when no saved FAQ exists", async () => {
    db.read.mockResolvedValueOnce({ data: null, error: null });
    expect((await loadFaq()).length).toBeGreaterThan(0);
    db.read.mockResolvedValueOnce({ data: { value: "[]" }, error: null });
    expect(await loadFaq()).toEqual([]);
    db.read.mockResolvedValueOnce({ data: null, error: { message: "denied" } });
    await expect(loadFaq()).rejects.toThrow("Couldn't load");
  });
  it("does not write invalid questions and reports failed saves", async () => {
    await expect(saveFaq([{ id: "x", q: "", a: "" }])).rejects.toThrow();
    expect(db.write).not.toHaveBeenCalled();
    db.write.mockResolvedValueOnce({ error: { message: "denied" } });
    await expect(saveFaq(items)).rejects.toThrow("Couldn't save");
  });
  it("stages edits, additions, ordering and removals until Save; Discard restores saved data", async () => {
    db.read.mockResolvedValue({ data: { value: JSON.stringify(items) }, error: null });
    db.write.mockResolvedValue({ error: null });
    render(<QueryClientProvider client={new QueryClient()}><FaqTab /></QueryClientProvider>);
    await screen.findByDisplayValue("First?");
    fireEvent.input(screen.getAllByLabelText("Question")[0]!, { target: { value: "Edited?" } });
    fireEvent.click(screen.getByRole("button", { name: "+ Add question" }));
    fireEvent.input(screen.getAllByLabelText("Question")[2]!, { target: { value: "Third?" } });
    fireEvent.input(screen.getAllByLabelText("Answer")[2]!, { target: { value: "Third answer" } });
    fireEvent.click(screen.getByRole("button", { name: "Move question 3 up" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove question 3" }));
    expect(db.write).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Questions saved.");
    const row = db.write.mock.calls[0]?.[0] as { key: string; value: string };
    expect(row.key).toBe("faq_json");
    expect(JSON.parse(row.value).map((item: FaqItem) => item.q)).toEqual(["Edited?", "Third?"]);
    fireEvent.input(screen.getAllByLabelText("Question")[0]!, { target: { value: "Unsaved?" } });
    fireEvent.click(screen.getByRole("button", { name: "Discard changes" }));
    expect(screen.getAllByLabelText("Question")[0]).toHaveValue("Edited?");
    await waitFor(() => expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled());
  });
});