/**
 * app.js
 * Ponto de entrada do aplicativo: inicializa módulos e liga o carrinho
 * (barra flutuante + sheet do carrinho) ao restante da interface.
 */

import { qs, qsa, formatCurrency } from './utils.js';
import { subscribe, getState, increaseQty, decreaseQty, removeItem } from './cart.js';
import { initProducts } from './products.js';
import { initCheckout } from './checkout.js';
import { initTheme } from './theme.js';

const cartBadge = qs('#cartBadge');
const floatBar = qs('#floatCartBar');
const floatCount = qs('#floatCartCount');
const floatTotal = qs('#floatCartTotal');

const cartSheet = qs('#cartSheet');
const cartOverlay = qs('#cartOverlay');
const cartItemsEl = qs('#cartItems');
const cartSubtotalEl = qs('#cartSubtotal');
const startCheckoutBtn = qs('#startCheckoutBtn');

function openCartSheet() {
  cartOverlay.classList.add('open');
  cartSheet.classList.add('open');
}

function closeCartSheet() {
  cartOverlay.classList.remove('open');
  cartSheet.classList.remove('open');
}

function renderCart(state) {
  // Badge no ícone do cabeçalho
  if (state.count > 0) {
    cartBadge.textContent = state.count;
    cartBadge.style.display = 'grid';
  } else {
    cartBadge.style.display = 'none';
  }

  // Barra flutuante
  if (state.count > 0) {
    floatBar.classList.add('visible');
    floatCount.textContent = state.count;
    floatTotal.textContent = formatCurrency(state.subtotal);
  } else {
    floatBar.classList.remove('visible');
  }

  // Sheet do carrinho
  if (state.items.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="empty-state">
        <span class="emoji">🛒</span>
        Seu carrinho está vazio.<br/>Adicione itens do cardápio para começar.
      </div>
    `;
    startCheckoutBtn.disabled = true;
  } else {
    cartItemsEl.innerHTML = state.items
      .map(
        (item) => `
        <div class="cart-item">
          <div class="cart-item-thumb">${item.emoji}</div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            ${item.variant ? `<div class="cart-item-variant">${item.variant}</div>` : ''}
            <div class="cart-item-row">
              <div class="qty-control">
                <button data-decrease="${item.cartItemId}" aria-label="Diminuir quantidade">−</button>
                <span>${item.qty}</span>
                <button data-increase="${item.cartItemId}" aria-label="Aumentar quantidade">+</button>
              </div>
              <div class="cart-item-price">${formatCurrency(item.unitPrice * item.qty)}</div>
            </div>
          </div>
        </div>
      `
      )
      .join('');
    startCheckoutBtn.disabled = false;
  }

  cartSubtotalEl.textContent = formatCurrency(state.subtotal);

  qsa('[data-increase]', cartItemsEl).forEach((btn) =>
    btn.addEventListener('click', () => increaseQty(btn.dataset.increase))
  );
  qsa('[data-decrease]', cartItemsEl).forEach((btn) =>
    btn.addEventListener('click', () => decreaseQty(btn.dataset.decrease))
  );
}

function init() {
  initTheme();
  initProducts();
  initCheckout();

  subscribe(renderCart);
  renderCart(getState());

  qs('#cartIconBtn').addEventListener('click', openCartSheet);
  floatBar.addEventListener('click', openCartSheet);
  qs('#cartSheetClose').addEventListener('click', closeCartSheet);
  cartOverlay.addEventListener('click', closeCartSheet);

  document.addEventListener('cart:close-all', () => {
    closeCartSheet();
  });
}

document.addEventListener('DOMContentLoaded', init);
