// Krátke efekty: plávajúce čísla, ikonky a čiastočky. Súradnice sú v pixeloch obrazovky.
Comfy.FX = (() => {
  const items = [];

  function text(x, y, value, color = '#ffd23f') {
    items.push({ kind: 'text', x, y, value, color, t: 0, life: 1.3, vy: -14 });
  }

  function icon(x, y, name) {
    items.push({ kind: 'icon', x, y, name, t: 0, life: 1.1, vy: -12 });
  }

  function burst(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 15 + Math.random() * 25;
      items.push({ kind: 'particle', x, y, color, t: 0, life: 0.6 + Math.random() * 0.3, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 25 });
    }
  }

  function update(dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const fx = items[i];
      fx.t += dt;
      fx.x += (fx.vx || 0) * dt;
      fx.y += fx.vy * dt;
      if (fx.kind === 'particle') fx.vy += 90 * dt;
      if (fx.t >= fx.life) items.splice(i, 1);
    }
  }

  return { items, text, icon, burst, update };
})();
