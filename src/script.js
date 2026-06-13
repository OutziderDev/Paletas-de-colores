function hexToHSL(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)))
      .toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function generatePalette(type, count) {
  const palette = [];
  let baseHue, variation;

  if (type === 'cold') {
    baseHue = 190 + Math.random() * 80;
    variation = 50;
  } else {
    baseHue = Math.random() < 0.5
      ? Math.random() * 50
      : 330 + Math.random() * 30;
    variation = 45;
  }

  for (let i = 0; i < count; i++) {
    const hue = baseHue + (Math.random() - 0.5) * variation;
    const sat = 50 + Math.random() * 40;
    const lig = 25 + Math.random() * 50;
    const hex = hslToHex(hue, sat, lig);
    palette.push({ hex });
  }

  palette.sort((a, b) => hexToHSL(a.hex).l - hexToHSL(b.hex).l);
  return palette;
}

function parseHexInput(input) {
  const regex = /#?[0-9A-Fa-f]{3,6}/g;
  const matches = input.match(regex);
  if (!matches) return [];

  const hexes = [];
  for (const match of matches) {
    let hex = match.replace('#', '');
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (/^[0-9A-Fa-f]{6}$/.test(hex)) {
      hexes.push('#' + hex.toUpperCase());
    }
  }
  return hexes;
}

function copyHex(hex) {
  navigator.clipboard.writeText(hex).catch(() => {});
  showToast(`✓ ${hex} copiado`);
}

function showToast(msg, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

function createSwatchHTML(color) {
  return `
    <div class="color-swatch">
      <div class="color-block" style="background: ${color.hex}" onclick="copyHex('${color.hex}')">
        <div class="copy-indicator">Copiar</div>
      </div>
      <div class="color-info">
        <span class="color-hex" onclick="copyHex('${color.hex}')">${color.hex}</span>
      </div>
    </div>
  `;
}

function renderPalette(palette, title, meta = '') {
  const main = document.getElementById('mainContent');
  const card = document.createElement('div');
  card.className = 'palette-card';
  card.innerHTML = `
    <div class="palette-header">
      <h3>${title}</h3>
      ${meta ? `<span class="palette-meta">${meta}</span>` : ''}
    </div>
    <div class="palette-swatches">
      ${palette.map(createSwatchHTML).join('')}
    </div>
  `;
  main.appendChild(card);
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearAll() {
  document.getElementById('mainContent').innerHTML = '';
}

function getTimeStr() {
  return new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
}

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateBtn');
  const showCustomBtn = document.getElementById('showCustomBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');
  const colorRange = document.getElementById('colorRange');
  const colorCount = document.getElementById('colorCount');
  const coldBtn = document.querySelector('[data-type="cold"]');
  const warmBtn = document.querySelector('[data-type="warm"]');

  let currentType = 'cold';

  colorRange.addEventListener('input', () => {
    colorCount.textContent = colorRange.value;
  });

  coldBtn.addEventListener('click', () => {
    coldBtn.classList.add('active');
    warmBtn.classList.remove('active');
    currentType = 'cold';
  });

  warmBtn.addEventListener('click', () => {
    warmBtn.classList.add('active');
    coldBtn.classList.remove('active');
    currentType = 'warm';
  });

  generateBtn.addEventListener('click', () => {
    const count = parseInt(colorRange.value);
    const palette = generatePalette(currentType, count);
    const typeLabel = currentType === 'cold' ? '❄️ Fría' : '🔥 Cálida';
    renderPalette(palette, `Paleta ${typeLabel}`, `${count} colores • ${getTimeStr()}`);
  });

  showCustomBtn.addEventListener('click', () => {
    const input = document.getElementById('hexInput').value;
    const hexes = parseHexInput(input);
    if (hexes.length === 0) {
      showToast('⚠ No se encontraron códigos hex válidos', true);
      return;
    }
    if (hexes.length > 15) {
      showToast('⚠ Máximo 15 colores', true);
      return;
    }
    const colors = hexes.map(hex => ({ hex }));
    renderPalette(colors, `✏ Personalizado`, `${hexes.length} colores • ${getTimeStr()}`);
  });

  clearAllBtn.addEventListener('click', clearAll);

  const initialColors = ['#1CFAFF', '#48CAE4', '#0077B6', '#023E8A', '#03045E'];
  const initial = initialColors.map(hex => ({ hex }));
  renderPalette(initial, '🎨 Ejemplo', 'Paleta fría • 5 colores');
});
