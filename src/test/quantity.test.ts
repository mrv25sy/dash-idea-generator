import { describe, expect, it } from "vitest";
import { clampQuantity, quantityLimit } from "@/lib/quantity";
import { cart, cartLines, initCart } from "@/lib/cart";
import { products } from "@/data/products";

describe("quantity selection", () => {
  it("allows up to 20 when stock is unspecified or higher", () => {
    expect(quantityLimit()).toBe(20);
    expect(quantityLimit(100)).toBe(20);
    expect(clampQuantity(20)).toBe(20);
    expect(clampQuantity(21)).toBe(20);
  });
  it("respects lower stock and sold-out stock", () => {
    expect(quantityLimit(7)).toBe(7);
    expect(quantityLimit(0)).toBe(0);
  });
  it("keeps cart additions, repeated additions, and edits at 20", () => {
    initCart();
    const p = { id: "quantity-test", name: "Quantity test", price: 19, images: [], colors: [], sizes: ["M"], category: "tee", type: "single", inStock: true };
    products.push(p);
    cart.addProduct(p, { qty: 19 });
    const line = cartLines()?.find((l) => l.pieces[0]?.productId === p.id);
    if (!line) throw new Error("Cart line not added");
    cart.setQty(line.key, 20);
    expect(cartLines()?.find((l) => l.key === line.key)?.qty).toBe(20);
    cart.addProduct(p, { qty: 10 });
    expect(cartLines()?.find((l) => l.key === line.key)?.qty).toBe(20);
    cart.setQty(line.key, 99);
    expect(cartLines()?.find((l) => l.key === line.key)?.qty).toBe(20);
    cart.remove(line.key);
    cart.addProduct(p, { qty: 99 });
    expect(cartLines()?.find((l) => l.pieces[0]?.productId === p.id)?.qty).toBe(20);
    for (const l of cartLines() ?? []) cart.remove(l.key);
    products.splice(products.indexOf(p), 1);
  });
});
