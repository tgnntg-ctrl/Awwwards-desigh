/* ---------- calm palette: one rule that softens every bright colour on the site ----------
   Bright, saturated mid-tones (product colours, page tints, stickers) are pulled to soft pastels: saturation at most
   55 % (80 % for yellows, which go muddy below that), lightness kept between 72 % and 86 %. Dark inks, greys, black/white and brand greens (LINE) are left alone.
   Running it twice gives the same colour, so it is safe wherever a colour passes through more than once. */
export function calm(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if (!m) return hex;
  const n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  if (s < .35 || l < .45 || l > .88) return hex;
  let h = 0; if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
  const S = Math.min(s, h >= 35 && h <= 65 ? .8 : .55), L = Math.min(.86, Math.max(.72, l));
  const c = (1 - Math.abs(2 * L - 1)) * S, x = c * (1 - Math.abs(h / 60 % 2 - 1)), o = L - c / 2;
  const [R, G, B] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [R, G, B].map(v => Math.round((v + o) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
