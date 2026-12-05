import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import {
  PRODUCTS,
  addItem,
  cartItemCount,
  cartSubtotal,
  changeQuantity,
  filterProducts,
  formatPrice,
  getProductFromHash,
} from '../store.js';

test('category filters return only matching products', () => {
  assert.equal(filterProducts(PRODUCTS, 'running').length, 3);
  assert.equal(filterProducts(PRODUCTS, 'training')[0].id, 'shift-02');
  assert.equal(filterProducts(PRODUCTS, 'all').length, PRODUCTS.length);
});

test('every product has a local photo and a resolvable detail route', () => {
  for (const product of PRODUCTS) {
    assert.ok(existsSync(new URL(`../${product.image}`, import.meta.url)), product.image);
    assert.equal(getProductFromHash(`#product/${product.id}`), product);
  }
  assert.equal(getProductFromHash('#product/not-a-product'), null);
});

test('adding the same product and size increases quantity', () => {
  const cart = addItem(addItem([], 'tempo-01', 8), 'tempo-01', 8);
  assert.deepEqual(cart, [{ productId: 'tempo-01', size: 8, quantity: 2 }]);
});

test('different sizes remain separate cart lines and quantity can remove a line', () => {
  const cart = addItem(addItem([], 'tempo-01', 8), 'tempo-01', 9);
  assert.equal(cart.length, 2);
  assert.deepEqual(changeQuantity(cart, 'tempo-01', 8, -1), [
    { productId: 'tempo-01', size: 9, quantity: 1 },
  ]);
});

test('cart count, subtotal, and INR price are calculated', () => {
  const cart = addItem(addItem([], 'tempo-01', 8), 'court-01', 7);
  assert.equal(cartItemCount(cart), 2);
  assert.equal(cartSubtotal(cart), 16498);
  assert.equal(formatPrice(8999), '₹8,999');
});
