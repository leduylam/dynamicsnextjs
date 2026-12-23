import test from "node:test";
import assert from "node:assert/strict";
import { knownStockOfLine, quantityInCart } from "../src/utils/cart-stock.ts";

// Node không có window ⇒ readHints() = {} (không có gợi ý sessionStorage).

test("available_stock BE (kể cả 0) được dùng", () => {
  assert.equal(knownStockOfLine({ product_id: 1, variant_id: 2, available_stock: 4 }), 4);
  assert.equal(knownStockOfLine({ product_id: 1, variant_id: 2, available_stock: 0 }), 0);
});

test("available_stock null = không giới hạn", () => {
  assert.equal(knownStockOfLine({ product_id: 1, variant_id: 2, available_stock: null }), undefined);
});

test("field vắng hẳn, không gợi ý = không biết", () => {
  assert.equal(knownStockOfLine({ product_id: 1, variant_id: 2 }), undefined);
});

test("BE thắng gợi ý sessionStorage", () => {
  globalThis.window = {
    sessionStorage: { getItem: () => JSON.stringify({ v2: 99 }), setItem() {} },
  };
  try {
    assert.equal(knownStockOfLine({ product_id: 1, variant_id: 2, available_stock: 4 }), 4);
    assert.equal(knownStockOfLine({ product_id: 1, variant_id: 2, available_stock: null }), undefined);
    assert.equal(knownStockOfLine({ product_id: 1, variant_id: 2 }), 99);
  } finally {
    delete globalThis.window;
  }
});

test("tổng quantity các dòng cùng biến thể", () => {
  const items = [
    { product_id: 1, variant_id: 2, quantity: 3 },
    { product_id: 1, variant_id: 2, quantity: 2 },
    { product_id: 1, variant_id: 3, quantity: 7 },
  ];
  assert.equal(quantityInCart(items, 1, 2), 5);
});
