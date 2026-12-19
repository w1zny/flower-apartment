// Statická grafika bytu: steny, okno, podlaha, koberec a nábytok (predkreslené do canvasov).
Comfy.Art = (() => {
  const { fillPoly, line, createCanvas } = Comfy.pixel;
  const P = Comfy.iso.toScreen;
  const { width, height } = Comfy.config.view;
  const { cols: N, rows: M, wallHeight: H } = Comfy.config.room;

  const WOOD = { top: '#c08a5e', left: '#a26c48', right: '#835535' };
  const WOOD_DARK = { top: '#8a5a3c', left: '#74492f', right: '#5e3b27' };
  const CREAM = { top: '#f6e8d8', left: '#ead5bf', right: '#d6bca3' };

  function box(g, { x, y, w, d, h, z = 0 }, colors) {
    fillPoly(g, [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], colors.left);
    fillPoly(g, [P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z + h), P(x + w, y + d, z + h)], colors.right);
    fillPoly(g, [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], colors.top);
  }

  // Plochy na stenách: ľavá stena je rovina x=0, pravá rovina y=0.
  const onLeft = (t, z) => P(0, t, z);
  const onRight = (t, z) => P(t, 0, z);
  const wallRect = (at, t0, t1, z0, z1) => [at(t0, z0), at(t1, z0), at(t1, z1), at(t0, z1)];

  // ---------- Steny ----------
  function drawWall(g, at, length, colors) {
    fillPoly(g, wallRect(at, 0, length, 0, H), colors.wall);
    for (let t = 0.25; t < length; t += 0.5) fillPoly(g, wallRect(at, t, t + 0.1, 6, H - 6), colors.stripe);
    fillPoly(g, wallRect(at, 0, length, 0, 5), '#c98f73');
    fillPoly(g, wallRect(at, 0, length, 5, 6), '#e0ab92');
    fillPoly(g, wallRect(at, 0, length, H - 4, H), colors.trim);
  }

  function drawWalls(g) {
    drawWall(g, onLeft, M, { wall: '#f2cdbf', stripe: '#ecc0b0', trim: '#e2ad99' });
    drawWall(g, onRight, N, { wall: '#fbe0d3', stripe: '#f6d2c2', trim: '#ecbca8' });
    // horná hrana a konce stien
    fillPoly(g, [P(0, 0, H), P(0, M, H), P(-0.3, M, H), P(-0.3, -0.3, H)], '#b97c66');
    fillPoly(g, [P(0, 0, H), P(N, 0, H), P(N, -0.3, H), P(-0.3, -0.3, H)], '#c98d76');
    fillPoly(g, [P(0, M, 0), P(-0.3, M, 0), P(-0.3, M, H), P(0, M, H)], '#9e6552');
    fillPoly(g, [P(N, 0, 0), P(N, -0.3, 0), P(N, -0.3, H), P(N, 0, H)], '#b07460');
    const corner = P(0, 0, 0);
    line(g, corner.x, corner.y, corner.x, corner.y - H, '#e2b3a2');
  }

  function skyColors(hour) {
    if (hour >= 7 && hour < 17) return ['#dff3ff', '#b5e3ff', '#8fd3ff'];
    if (hour >= 17 && hour < 20) return ['#ffd29a', '#ff9e7a', '#7a6fd0'];
    if (hour >= 5 && hour < 7) return ['#ffe6c4', '#ffc6d9', '#9fb5ff'];
    return ['#3b3f7f', '#2a2f6a', '#1d2150'];
  }

  const isNight = (hour) => hour < 5 || hour >= 20;

  function drawWindow(g, hour) {
    const [t0, t1] = [3.1, 5.5];
    fillPoly(g, wallRect(onLeft, t0, t1, 20, 56), '#fff6ee');
    skyColors(hour).forEach((color, i) => fillPoly(g, wallRect(onLeft, t0 + 0.15, t1 - 0.15, 23 + i * 10, 33 + i * 10), color));
    if (isNight(hour)) {
      [[3.6, 48], [4.6, 44], [5.0, 50], [3.9, 36]].forEach(([t, z]) => { const s = onLeft(t, z); g.fillStyle = '#fff6b0'; g.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); });
    } else {
      fillPoly(g, wallRect(onLeft, 3.5, 4.1, 44, 47), '#ffffff');
      fillPoly(g, wallRect(onLeft, 3.7, 4.3, 46, 49), '#ffffff');
    }
    fillPoly(g, wallRect(onLeft, 4.25, 4.35, 23, 53), '#fff6ee');
    fillPoly(g, wallRect(onLeft, t0 + 0.15, t1 - 0.15, 37, 39), '#fff6ee');
    box(g, { x: 0, y: t0 - 0.1, w: 0.35, d: t1 - t0 + 0.2, h: 2, z: 18 }, { top: '#fffaf4', left: '#eadbd0', right: '#d9c6b8' });
    // záclony a garniža
    fillPoly(g, wallRect(onLeft, t0 - 0.35, t0 + 0.2, 14, 60), '#ff9fb6');
    fillPoly(g, wallRect(onLeft, t0 - 0.15, t0 - 0.05, 14, 60), '#ef8aa3');
    fillPoly(g, wallRect(onLeft, t1 - 0.2, t1 + 0.35, 14, 60), '#ff9fb6');
    fillPoly(g, wallRect(onLeft, t1 + 0.1, t1 + 0.2, 14, 60), '#ef8aa3');
    fillPoly(g, wallRect(onLeft, t0 - 0.5, t1 + 0.5, 60, 62), '#8a5a3c');
  }

  function drawPicture(g) {
    fillPoly(g, wallRect(onRight, 4.3, 5.7, 28, 50), '#a26c48');
    fillPoly(g, wallRect(onRight, 4.42, 5.58, 30, 48), '#fff3e4');
    const c = onRight(5.0, 39);
    g.drawImage(Comfy.sprites.icons.heart, Math.round(c.x) - 4, Math.round(c.y) - 4);
  }

  function drawCabinets(g) {
    box(g, { x: 6, y: 0, w: 3, d: 0.45, h: 16, z: 40 }, CREAM);
    for (const t of [7, 8]) {
      const a = P(t, 0.45, 41), b = P(t, 0.45, 55);
      line(g, a.x, a.y, b.x, b.y, '#c9ad92');
    }
  }

  // ---------- Podlaha ----------
  function drawFloor(g) {
    fillPoly(g, [P(0, 0), P(N, 0), P(N, M), P(0, M)], '#d9a273');
    for (let s = 0, j = 0; j < M; s++, j += 0.5) {
      if (s % 3 === 1) fillPoly(g, [P(0, j), P(N, j), P(N, j + 0.5), P(0, j + 0.5)], '#d39b6b');
      const a = P(0, j), b = P(N, j);
      line(g, a.x, a.y, b.x, b.y, '#bf8557');
      for (let i = (s % 2) * 1.5 + 1; i < N; i += 3) {
        const c = P(i, j), d = P(i, j + 0.5);
        line(g, c.x, c.y, d.x, d.y, '#bf8557');
      }
    }
  }

  function drawRug(g) {
    const { x, y, w, d } = Comfy.config.rug;
    const inset = (k) => [P(x + k, y + k), P(x + w - k, y + k), P(x + w - k, y + d - k), P(x + k, y + d - k)];
    fillPoly(g, inset(0), '#c9607d');
    fillPoly(g, inset(0.15), '#e98aa2');
    fillPoly(g, inset(0.45), '#f6b8c6');
    fillPoly(g, inset(0.6), '#e98aa2');
    fillPoly(g, inset(1.2), '#fff1e6');
  }

  function drawSunbeam(g, hour) {
    g.globalAlpha = isNight(hour) ? 0.08 : 0.18;
    fillPoly(g, [P(0.05, 3.3), P(0.05, 5.3), P(3.2, 6.6), P(3.2, 4.6)], isNight(hour) ? '#bfc8ff' : '#fff3c0');
    g.globalAlpha = 1;
  }

  function buildBackground(hour) {
    const c = createCanvas(width, height);
    const g = c.getContext('2d');
    g.fillStyle = '#2e2236';
    g.fillRect(0, 0, width, height);
    drawWalls(g);
    drawWindow(g, hour);
    drawPicture(g);
    drawCabinets(g);
    drawFloor(g);
    drawRug(g);
    drawSunbeam(g, hour);
    return c;
  }

  // ---------- Nábytok ----------
  function drawDesk(g, { x, y, w, d }) {
    for (const [lx, ly] of [[x + 0.05, y + 0.1], [x + w - 0.2, y + 0.1], [x + 0.05, y + d - 0.2], [x + w - 0.2, y + d - 0.2]]) {
      box(g, { x: lx, y: ly, w: 0.15, d: 0.12, h: 12 }, WOOD_DARK);
    }
    box(g, { x, y: y + 0.05, w, d: d - 0.1, h: 3, z: 12 }, WOOD);
    const sy = y + 0.25;
    box(g, { x: x + 0.5, y: sy, w: 0.9, d: 0.55, h: 1, z: 15 }, { top: '#d8d4e4', left: '#b9b4c9', right: '#9e99b0' });
    fillPoly(g, [P(x + 0.5, sy, 16), P(x + 1.4, sy, 16), P(x + 1.4, sy, 28), P(x + 0.5, sy, 28)], '#4a4560');
    fillPoly(g, [P(x + 0.58, sy, 17.5), P(x + 1.32, sy, 17.5), P(x + 1.32, sy, 26.5), P(x + 0.58, sy, 26.5)], '#a8e0ff');
    const s = P(x + 0.95, sy, 22);
    g.drawImage(Comfy.sprites.icons.coin, Math.round(s.x) - 4, Math.round(s.y) - 4);
    box(g, { x: x + 1.6, y: y + 0.35, w: 0.22, d: 0.22, h: 5, z: 15 }, { top: '#ffd0da', left: '#ff9fb6', right: '#e8849c' });
  }

  function drawCounter(g, { x, y, w, d }) {
    box(g, { x, y, w, d, h: 16 }, CREAM);
    for (let k = 1; k < w; k++) {
      const a = P(x + k, y + d, 2), b = P(x + k, y + d, 14);
      line(g, a.x, a.y, b.x, b.y, '#c9ad92');
    }
    box(g, { x, y, w, d, h: 2, z: 16 }, WOOD);
    fillPoly(g, [P(x + 1.2, y + 0.2, 18), P(x + 1.9, y + 0.2, 18), P(x + 1.9, y + 0.8, 18), P(x + 1.2, y + 0.8, 18)], '#8fb4c8');
    box(g, { x: x + 1.5, y: y + 0.05, w: 0.1, d: 0.12, h: 7, z: 18 }, { top: '#e4edf2', left: '#c9d6de', right: '#a9b8c2' });
    box(g, { x: x + 0.3, y: y + 0.3, w: 0.35, d: 0.3, h: 5, z: 18 }, { top: '#ffb3c1', left: '#ff8fa3', right: '#e0728a' });
    const pot = Comfy.sprites.pot, herb = Comfy.sprites.plants.basil[4];
    const s = P(x + 2.5, y + 0.5, 18);
    const top = Math.round(s.y) - 6, left = Math.round(s.x) - 7;
    g.drawImage(pot, left, top);
    g.drawImage(herb, left, top + 2 - herb.height);
  }

  function drawShelf(g, { x, y, d, h }) {
    const w = 0.7;
    box(g, { x, y, w, d, h }, { top: WOOD.top, left: WOOD.left, right: '#5e3b27' });
    const face = (t0, t1, z0, z1, color) => fillPoly(g, [P(x + w, t0, z0), P(x + w, t1, z0), P(x + w, t1, z1), P(x + w, t0, z1)], color);
    const BOOKS = ['#ff8fab', '#7fb8e6', '#ffd23f', '#9bd88f', '#b195f5', '#f2a65a', '#fff1e6'];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const z of [2, 14, 26, 38]) {
      face(y, y + d, z - 2, z, WOOD.right);
      if (z === 38) continue;
      for (let t = y + 0.1; t < y + d - 0.3;) {
        const bw = 0.12 + rnd() * 0.08;
        face(t, t + bw, z, z + 6 + Math.round(rnd() * 4), BOOKS[Math.floor(rnd() * BOOKS.length)]);
        t += bw + 0.03;
      }
    }
    face(y, y + 0.08, 0, h, WOOD.left);
    face(y + d - 0.08, y + d, 0, h, WOOD.left);
    const top = P(x + 0.35, y + 1.4, h);
    g.drawImage(Comfy.sprites.plants.daisy[4], Math.round(top.x) - 7, Math.round(top.y) - 19);
  }

  function drawBed(g, { x, y, w, d }) {
    box(g, { x, y, w: 0.2, d, h: 24 }, WOOD_DARK);
    box(g, { x: x + 0.2, y, w: w - 0.2, d, h: 7 }, WOOD);
    box(g, { x: x + 0.25, y: y + 0.1, w: w - 0.35, d: d - 0.2, h: 4, z: 7 }, { top: '#fff8f2', left: '#efe3da', right: '#e0d0c6' });
    box(g, { x: x + 0.35, y: y + 0.3, w: 0.55, d: d - 0.6, h: 3, z: 11 }, { top: '#ffffff', left: '#f1e8e2', right: '#e3d6cf' });
    box(g, { x: x + 1.05, y: y + 0.05, w: w - 1.1, d: d - 0.1, h: 5, z: 7 }, { top: '#ffb3c6', left: '#f59ab2', right: '#e07f99' });
    box(g, { x: x + 1.05, y: y + 0.05, w: 0.25, d: d - 0.1, h: 5.5, z: 7 }, { top: '#ffd0dc', left: '#ffbfce', right: '#f0a3b8' });
  }

  const FURNITURE_ART = { desk: drawDesk, counter: drawCounter, shelf: drawShelf, bed: drawBed };

  function buildFurniture(f) {
    const c = createCanvas(width, height);
    FURNITURE_ART[f.kind](c.getContext('2d'), f);
    return c;
  }

  return { buildBackground, buildFurniture };
})();
