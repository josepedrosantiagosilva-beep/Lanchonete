/**
 * theme.js
 * Alterna entre modo claro e escuro trocando o atributo
 * data-theme na tag <html>. As cores em si vivem em
 * css/variables.css (bloco :root[data-theme='light']).
 */

import { qs } from './utils.js';

const STORAGE_KEY = 'casa-da-pizza:theme';
const root = document.documentElement;
const themeIcon = qs('#themeIcon');

function getSystemPreference() {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function getSavedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    return null; // ambiente sem acesso a localStorage (ex.: preview em sandbox)
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (e) {
    /* ignora se localStorage não estiver disponível */
  }
}

function applyTheme(theme) {
  if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
    themeIcon.textContent = '☀️';
  } else {
    root.removeAttribute('data-theme'); // escuro é o padrão (sem atributo)
    themeIcon.textContent = '🌙';
  }
}

export function initTheme() {
  const initial = getSavedTheme() || getSystemPreference();
  applyTheme(initial);

  qs('#themeToggleBtn').addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    const next = isLight ? 'dark' : 'light';
    applyTheme(next);
    saveTheme(next);
  });
}
