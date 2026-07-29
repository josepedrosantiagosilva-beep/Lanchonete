/**
 * cart.js
 * Estado do carrinho de compras: adicionar, remover, alterar quantidades
 * e calcular subtotal. Notifica "assinantes" sempre que o estado muda,
 * para que a interface se atualize em tempo real.
 */

import { generateId } from './utils.js';

let items = [];
const listeners = [];

/** Registra uma função a ser chamada sempre que o carrinho mudar. */
export function subscribe(fn) {
  listeners.push(fn);
}

function notify() {
  listeners.forEach((fn) => fn(getState()));
}

/**
 * Adiciona um item ao carrinho.
 * Se já existir um item idêntico (mesmo produto + mesma variante), soma a quantidade.
 */
export function addItem({ productId, name, emoji, unitPrice, variant = '', qty = 1 }) {
  const key = `${productId}::${variant}`;
  const existing = items.find((i) => i.key === key);

  if (existing) {
    existing.qty += qty;
  } else {
    items.push({
      cartItemId: generateId(),
      key,
      productId,
      name,
      emoji,
      unitPrice,
      variant,
      qty
    });
  }
  notify();
}

export function increaseQty(cartItemId) {
  const item = items.find((i) => i.cartItemId === cartItemId);
  if (item) {
    item.qty += 1;
    notify();
  }
}

export function decreaseQty(cartItemId) {
  const item = items.find((i) => i.cartItemId === cartItemId);
  if (!item) return;
  item.qty -= 1;
  if (item.qty <= 0) {
    removeItem(cartItemId);
    return;
  }
  notify();
}

export function removeItem(cartItemId) {
  items = items.filter((i) => i.cartItemId !== cartItemId);
  notify();
}

export function clearCart() {
  items = [];
  notify();
}

export function getItems() {
  return items.map((i) => ({ ...i }));
}

export function getSubtotal() {
  return items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
}

export function getTotalItemsCount() {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

export function getState() {
  return {
    items: getItems(),
    subtotal: getSubtotal(),
    count: getTotalItemsCount()
  };
}
