// Tiny DOM helpers. All text goes through text nodes, so data can never inject HTML.

import { isNativeApp, saveFileNative } from './native.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const PROPERTIES = new Set(['value', 'checked', 'selected', 'disabled', 'hidden', 'open']);

function apply(node, props, isSvg) {
  for (const [key, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (key.startsWith('on') && typeof v === 'function') node.addEventListener(key.slice(2).toLowerCase(), v);
    else if (key === 'class') node.setAttribute('class', v);
    else if (key === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (key === 'dataset') Object.assign(node.dataset, v);
    else if (!isSvg && PROPERTIES.has(key)) node[key] = v;
    else node.setAttribute(key, v === true ? '' : v);
  }
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

export function el(tag, props, ...children) {
  const node = document.createElement(tag);
  apply(node, props, false);
  append(node, children);
  return node;
}

export function svg(tag, props, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  apply(node, props, true);
  append(node, children);
  return node;
}

/** Append children like el() does: arrays are flattened and null/false are skipped. */
export function appendTo(node, ...children) {
  append(node, children);
  return node;
}

export function clear(node) {
  while (node.firstChild) node.firstChild.remove();
  return node;
}

export function select(options, value, onChange, props = {}) {
  return el(
    'select',
    { ...props, onchange: (e) => onChange(e.target.value) },
    options.map((o) => el('option', { value: String(o.value), selected: String(o.value) === String(value) }, o.label))
  );
}

export function download(fileName, text, type = 'text/csv') {
  const blob = text instanceof Blob ? text : new Blob([text], { type });
  if (isNativeApp()) {
    saveFileNative(fileName, blob).catch((err) => alert(`Couldn't save ${fileName}: ${err?.message ?? err}`));
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: fileName });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** One floating tooltip for every element with a data-tip attribute. */
export function installTooltip(tip) {
  const show = (e) => {
    const target = e.target.closest?.('[data-tip]');
    if (!target) {
      tip.hidden = true;
      return;
    }
    tip.textContent = target.getAttribute('data-tip');
    tip.hidden = false;
    const pad = 14;
    const { innerWidth: w, innerHeight: h } = window;
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.min(e.clientX + pad, w - r.width - 8)}px`;
    tip.style.top = `${Math.min(e.clientY + pad, h - r.height - 8)}px`;
  };
  document.addEventListener('mousemove', show);
  document.addEventListener('mouseleave', () => (tip.hidden = true));
  document.addEventListener('scroll', () => (tip.hidden = true), true);

  // Keyboard: Tab to a chart, then arrow keys step through its bars or points and the
  // tooltip shows each value (screen readers hear it through the live tooltip).
  const showAt = (target) => {
    tip.textContent = target.getAttribute('data-tip');
    tip.hidden = false;
    const b = target.getBoundingClientRect();
    const r = tip.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(b.left + b.width / 2 - r.width / 2, window.innerWidth - r.width - 8))}px`;
    tip.style.top = `${Math.max(8, b.top - r.height - 10)}px`;
  };
  tip.setAttribute('role', 'status');
  tip.setAttribute('aria-live', 'polite');
  document.addEventListener('keydown', (e) => {
    const chart = e.target.closest?.('svg.chart');
    if (!chart || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const items = [...chart.querySelectorAll('[data-tip]')];
    if (!items.length) return;
    e.preventDefault();
    let k = items.findIndex((n) => n.classList.contains('kbd-focus'));
    items[k]?.classList.remove('kbd-focus');
    if (e.key === 'Home') k = 0;
    else if (e.key === 'End') k = items.length - 1;
    else k = (k + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
    if (k < 0) k = 0;
    items[k].classList.add('kbd-focus');
    showAt(items[k]);
  });
  document.addEventListener('focusout', (e) => {
    if (e.target.matches?.('svg.chart')) {
      e.target.querySelector('.kbd-focus')?.classList.remove('kbd-focus');
      tip.hidden = true;
    }
  });
}
