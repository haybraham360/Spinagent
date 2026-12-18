// Small helpers for building DOM safely. User data always goes in via textContent.

function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  Object.entries(options.attrs || {}).forEach(([name, value]) => node.setAttribute(name, value));
  children.filter(Boolean).forEach((child) => node.appendChild(child));
  return node;
}

function fillSelect(select, values, placeholder) {
  select.replaceChildren();
  if (placeholder) select.appendChild(el('option', { text: placeholder, attrs: { value: '' } }));
  values.forEach((value) => select.appendChild(el('option', { text: value, attrs: { value } })));
}

const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
});

function formatNaira(amount) {
  return nairaFormatter.format(amount);
}

// '2026-12-18' -> '18 Dec 2026', read as a local date (no UTC shift).
function formatDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

function statusClass(status) {
  return 'status-' + status.toLowerCase().replace(/[^a-z]+/g, '-');
}
