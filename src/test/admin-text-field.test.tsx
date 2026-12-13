import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { AdminTextInput, AdminTextArea } from "@/components/admin/AdminTextField";

afterEach(cleanup);

it("stages mobile composing input without replacing the field or moving selection", () => {
  function Editor() {
    const [value, setValue] = useState("Shipping?");
    return <AdminTextInput aria-label="Question" value={value} onValueChange={setValue} />;
  }
  render(<Editor />);
  const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Question" });
  field.focus();
  fireEvent.compositionStart(field);
  fireEvent.input(field, { target: { value: "Shipping اليوم?", selectionStart: 14, selectionEnd: 14 }, isComposing: true });
  expect(field).toHaveValue("Shipping اليوم?");
  expect(field).toHaveFocus();
  expect(field.selectionStart).toBe(14);
  expect(screen.getByRole("textbox", { name: "Question" })).toBe(field);
  fireEvent.compositionEnd(field);
});

it("stages native answer input and restores a discarded external value", () => {
  const onValueChange = vi.fn();
  const { rerender } = render(<AdminTextArea aria-label="Answer" value="Original answer" onValueChange={onValueChange} />);
  const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Answer" });
  fireEvent.input(field, { target: { value: "Edited answer" } });
  expect(onValueChange).toHaveBeenCalledWith("Edited answer");
  rerender(<AdminTextArea aria-label="Answer" value="Edited answer" onValueChange={onValueChange} />);
  rerender(<AdminTextArea aria-label="Answer" value="Original answer" onValueChange={onValueChange} />);
  expect(field).toHaveValue("Original answer");
});