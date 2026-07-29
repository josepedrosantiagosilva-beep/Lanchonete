/**
 * utils.js
 * Funções utilitárias compartilhadas pelo app.
 */

export const qs = (sel, ctx = document) => ctx.querySelector(sel);
export const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

export function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Exibe um toast simples no rodapé da tela.
 */
export function showToast(message, duration = 2200) {
  const existing = qs('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast fade-in';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.25s ease';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 250);
  }, duration);
}

/**
 * Aplica ou remove uma classe temporariamente (efeito de "pulso").
 */
export function pulse(el, className = 'bounce-add') {
  if (!el) return;
  el.classList.remove(className);
  // força reflow para permitir reiniciar a animação
  void el.offsetWidth;
  el.classList.add(className);
}

/**
 * Validação simples de nome (mínimo 2 caracteres, sem apenas espaços).
 */
export function isValidName(value) {
  return typeof value === 'string' && value.trim().length >= 2;
}

/**
 * Validação simples de telefone brasileiro (aceita com/sem máscara).
 */
export function isValidPhone(value) {
  if (typeof value !== 'string') return false;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
}

/**
 * Aplica máscara de telefone (99) 99999-9999 enquanto o usuário digita.
 */
export function maskPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.replace(/(\d{0,2})/, '($1');
  if (digits.length <= 6) return digits.replace(/(\d{2})(\d{0,4})/, '($1) $2');
  if (digits.length <= 10) return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
  return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
}

/**
 * Aplica máscara simples de CEP 99999-999.
 */
export function maskCep(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return digits.replace(/(\d{5})(\d{0,3})/, '$1-$2');
}
