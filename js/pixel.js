// Nízkoúrovňové kreslenie s ostrými pixelmi (bez antialiasingu).
Comfy.pixel = (() => {
  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function scanIntersections(points, y) {
    const xs = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
        xs.push(a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y));
      }
    }
    return xs.sort((p, q) => p - q);
  }

  // Vyplní konvexný aj konkávny polygón po riadkoch – výsledok je pixelovo ostrý.
  function fillPoly(g, points, color) {
    const ys = points.map((p) => p.y);
    const minY = Math.floor(Math.min(...ys));
    const maxY = Math.ceil(Math.max(...ys));
    g.fillStyle = color;
    for (let y = minY; y < maxY; y++) {
      const xs = scanIntersections(points, y + 0.5);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]);
        const x1 = Math.round(xs[i + 1]);
        if (x1 > x0) g.fillRect(x0, y, x1 - x0, 1);
      }
    }
  }

  function line(g, x0, y0, x1, y1, color) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    g.fillStyle = color;
    for (;;) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  // Sprite z ASCII mapy: každý znak = farba z palety, '.' = priehľadné.
  function compile(rows, palette) {
    const w = Math.max(...rows.map((r) => r.length));
    const c = createCanvas(w, rows.length);
    const g = c.getContext('2d');
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        const color = palette[ch];
        if (!color) return;
        g.fillStyle = color;
        g.fillRect(x, y, 1, 1);
      });
    });
    return c;
  }

  function flip(src) {
    const c = createCanvas(src.width, src.height);
    const g = c.getContext('2d');
    g.translate(src.width, 0);
    g.scale(-1, 1);
    g.drawImage(src, 0, 0);
    return c;
  }

  // Malé písmo 3×5 pre čísla nad hlavou (+14 a pod.).
  const GLYPHS = {
    0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'],
    2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'],
    4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'],
    6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'],
    8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'],
    '+': ['000', '010', '111', '010', '000'], '-': ['000', '000', '111', '000', '000'],
  };

  const textWidth = (text) => text.length * 4 - 1;

  function drawGlyphs(g, text, x, y, color) {
    g.fillStyle = color;
    [...text].forEach((ch, i) => {
      const glyph = GLYPHS[ch];
      if (!glyph) return;
      glyph.forEach((row, gy) => {
        [...row].forEach((bit, gx) => {
          if (bit === '1') g.fillRect(x + i * 4 + gx, y + gy, 1, 1);
        });
      });
    });
  }

  function drawText(g, text, x, y, color, outline) {
    if (outline) {
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) {
        drawGlyphs(g, text, x + ox, y + oy, outline);
      }
    }
    drawGlyphs(g, text, x, y, color);
  }

  return { createCanvas, fillPoly, line, compile, flip, drawText, textWidth };
})();
