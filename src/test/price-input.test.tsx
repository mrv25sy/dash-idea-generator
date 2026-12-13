import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PriceInput } from "@/components/admin/PriceInput";
afterEach(cleanup);
function Field() {
  const [price, setPrice] = useState<number | null>(0);
  return <PriceInput label="Price" className="" value={price} onChange={(value) => setPrice(value ?? 0)} />;
}
describe("price entry", () => {
  it("allows clearing the initial zero then typing a price", () => {
    render(<Field />);
    const input = screen.getByRole("textbox", { name: "Price" });
    fireEvent.change(input, { target: { value: "" } });
    expect(input).toHaveValue("");
    fireEvent.change(input, { target: { value: "25" } });
    expect(input).toHaveValue("25");
  });
  it("preserves an unfinished decimal while typing", () => {
    render(<Field />);
    const input = screen.getByRole("textbox", { name: "Price" });
    fireEvent.change(input, { target: { value: "12." } });
    expect(input).toHaveValue("12.");
    fireEvent.change(input, { target: { value: "12.5" } });
    expect(input).toHaveValue("12.5");
  });
  it("accepts Arabic digits and decimal separators", () => {
    render(<Field />);
    const input = screen.getByRole("textbox", { name: "Price" });
    fireEvent.change(input, { target: { value: "٢٥٫٥" } });
    expect(input).toHaveValue("25.5");
  });
});
