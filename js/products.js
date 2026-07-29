/**
 * products.js (UI)
 * Renderiza categorias e cardápio, cuida da busca e do fluxo de
 * "adicionar ao carrinho" (incluindo seleção de tamanho para pizzas).
 */

import { CATEGORIES, PRODUCTS, PIZZA_SIZES } from './data/products.js';
import { qs, qsa, formatCurrency, pulse, showToast } from './utils.js';
import { addItem } from './cart.js';

let activeCategory = CATEGORIES[0].id;
let searchTerm = '';
let selectedSize = PIZZA_SIZES[1]; // Média por padrão

const categoryTabsEl = qs('#categoryTabs');
const productListEl = qs('#productList');
const sectionTitleEl = qs('#sectionTitle');

const sizeSheet = qs('#sizeSheet');
const sizeSheetOverlay = qs('#sizeSheetOverlay');
const sizeOptionsEl = qs('#sizeOptions');
const sizeConfirmBtn = qs('#sizeConfirmBtn');
const sizeProductName = qs('#sizeProductName');

let pendingProduct = null;

export function initProducts() {
  renderCategoryTabs();
  renderProducts();
  renderSizeOptions();

  qs('#searchInput').addEventListener('input', (e) => {
    searchTerm = e.target.value.trim().toLowerCase();
    renderProducts();
  });

  sizeSheetOverlay.addEventListener('click', closeSizeSheet);
  qs('#sizeSheetClose').addEventListener('click', closeSizeSheet);
  sizeConfirmBtn.addEventListener('click', confirmAddPizza);
}

function renderCategoryTabs() {
  categoryTabsEl.innerHTML = CATEGORIES.map(
    (cat) => `
      <button class="category-chip ${cat.id === activeCategory ? 'active' : ''}" data-cat="${cat.id}">
        <span class="emoji">${cat.emoji}</span> ${cat.label}
      </button>
    `
  ).join('');

  qsa('.category-chip', categoryTabsEl).forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderCategoryTabs();
      renderProducts();
    });
  });
}

function getFilteredProducts() {
  return PRODUCTS.filter((p) => {
    const matchesCategory = p.category === activeCategory;
    const matchesSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm) || p.description.toLowerCase().includes(searchTerm);
    return searchTerm ? matchesSearch : matchesCategory && matchesSearch;
  });
}

function renderProducts() {
  const list = getFilteredProducts();
  const categoryLabel = CATEGORIES.find((c) => c.id === activeCategory)?.label || '';
  sectionTitleEl.textContent = searchTerm ? `Resultados para "${searchTerm}"` : categoryLabel;

  if (list.length === 0) {
    productListEl.innerHTML = `
      <div class="empty-state">
        <span class="emoji">🔍</span>
        Nenhum item encontrado.
      </div>
    `;
    return;
  }

  productListEl.innerHTML = list
    .map(
      (p) => `
      <div class="product-card fade-in" data-id="${p.id}">
        <div class="product-thumb">${p.emoji}</div>
        <div class="product-info">
          <div class="product-name">${p.name}</div>
          <div class="product-desc">${p.description}</div>
          <div class="product-footer">
            <div class="product-price">
              ${p.type === 'pizza' ? `${formatCurrency(p.price)} <small>a partir de</small>` : formatCurrency(p.price)}
            </div>
            <button class="add-btn" data-add="${p.id}" aria-label="Adicionar ${p.name}">+</button>
          </div>
        </div>
      </div>
    `
    )
    .join('');

  qsa('.add-btn', productListEl).forEach((btn) => {
    btn.addEventListener('click', () => handleAddClick(btn.dataset.add, btn));
  });
}

function handleAddClick(productId, btnEl) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  if (product.type === 'pizza') {
    openSizeSheet(product);
    return;
  }

  addItem({
    productId: product.id,
    name: product.name,
    emoji: product.emoji,
    unitPrice: product.price,
    qty: 1
  });

  pulse(btnEl);
  showToast(`${product.name} adicionado ao carrinho`);
}

function openSizeSheet(product) {
  pendingProduct = product;
  selectedSize = PIZZA_SIZES[1];
  sizeProductName.textContent = product.name;
  renderSizeOptions();
  sizeSheetOverlay.classList.add('open');
  sizeSheet.classList.add('open');
}

function closeSizeSheet() {
  sizeSheetOverlay.classList.remove('open');
  sizeSheet.classList.remove('open');
  pendingProduct = null;
}

function renderSizeOptions() {
  sizeOptionsEl.innerHTML = PIZZA_SIZES.map(
    (size) => `
      <button class="option-card ${size.id === selectedSize.id ? 'selected' : ''}" data-size="${size.id}">
        <span class="emoji">🍕</span>
        <span class="option-info">
          <span class="option-title">${size.label}</span>
          <span class="option-sub">${size.sub}</span>
        </span>
        <span class="radio-dot"></span>
      </button>
    `
  ).join('');

  qsa('.option-card', sizeOptionsEl).forEach((card) => {
    card.addEventListener('click', () => {
      selectedSize = PIZZA_SIZES.find((s) => s.id === card.dataset.size);
      renderSizeOptions();
      updateSizeConfirmLabel();
    });
  });

  updateSizeConfirmLabel();
}

function updateSizeConfirmLabel() {
  if (!pendingProduct) return;
  const price = pendingProduct.price * selectedSize.multiplier;
  sizeConfirmBtn.textContent = `Adicionar — ${formatCurrency(price)}`;
}

function confirmAddPizza() {
  if (!pendingProduct) return;
  const unitPrice = Math.round(pendingProduct.price * selectedSize.multiplier * 100) / 100;

  addItem({
    productId: pendingProduct.id,
    name: pendingProduct.name,
    emoji: pendingProduct.emoji,
    unitPrice,
    variant: `Tamanho ${selectedSize.label}`,
    qty: 1
  });

  showToast(`${pendingProduct.name} (${selectedSize.label}) adicionado`);
  closeSizeSheet();
}
