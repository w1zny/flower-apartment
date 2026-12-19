// Pozadie bytu (steny, okno, podlaha, koberec) – každá časť má schátranú aj opravenú podobu.
Comfy.RoomArt = (() => {
  const { fillPoly, line, createCanvas } = Comfy.pixel;
  const { P, box, onLeft, onRight, wallRect, floorRect, dot, seeded, CREAM, OLD_WOOD } = Comfy.ArtKit;
  const { width, height } = Comfy.config.view;
  const { cols: N, rows: M, wallHeight: H } = Comfy.config.room;

  // ---------- Steny ----------
  function drawWallEdges(g, c) {
    fillPoly(g, [P(0, 0, H), P(0, M, H), P(-0.3, M, H), P(-0.3, -0.3, H)], c[0]);
    fillPoly(g, [P(0, 0, H), P(N, 0, H), P(N, -0.3, H), P(-0.3, -0.3, H)], c[1]);
    fillPoly(g, [P(0, M, 0), P(-0.3, M, 0), P(-0.3, M, H), P(0, M, H)], c[2]);
    fillPoly(g, [P(N, 0, 0), P(N, -0.3, 0), P(N, -0.3, H), P(N, 0, H)], c[3]);
    const corner = P(0, 0, 0);
    line(g, corner.x, corner.y, corner.x, corner.y - H, c[4]);
  }

  function drawStripedWall(g, at, length, colors) {
    fillPoly(g, wallRect(at, 0, length, 0, H), colors.wall);
    for (let t = 0.25; t < length; t += 0.5) fillPoly(g, wallRect(at, t, t + 0.1, 6, H - 6), colors.stripe);
    fillPoly(g, wallRect(at, 0, length, 0, 5), '#c98f73');
    fillPoly(g, wallRect(at, 0, length, 5, 6), '#e0ab92');
    fillPoly(g, wallRect(at, 0, length, H - 4, H), colors.trim);
  }

  function drawPicture(g) {
    fillPoly(g, wallRect(onRight, 4.3, 5.7, 28, 50), '#a26c48');
    fillPoly(g, wallRect(onRight, 4.42, 5.58, 30, 48), '#fff3e4');
    const c = onRight(5.0, 39);
    g.drawImage(Comfy.sprites.icons.heart, Math.round(c.x) - 4, Math.round(c.y) - 4);
  }

  function drawFreshWalls(g) {
    drawStripedWall(g, onLeft, M, { wall: '#f2cdbf', stripe: '#ecc0b0', trim: '#e2ad99' });
    drawStripedWall(g, onRight, N, { wall: '#fbe0d3', stripe: '#f6d2c2', trim: '#ecbca8' });
    drawWallEdges(g, ['#b97c66', '#c98d76', '#9e6552', '#b07460', '#e2b3a2']);
    drawPicture(g);
  }

  function drawCrack(g, at, t, rnd, color) {
    let z = H - 6 - rnd() * 10;
    let a = at(t, z);
    for (let i = 0; i < 4; i++) {
      t += (rnd() - 0.5) * 0.4;
      z -= 4 + rnd() * 5;
      const b = at(t, z);
      line(g, a.x, a.y, b.x, b.y, color);
      a = b;
    }
  }

  function drawPeelingWall(g, at, length, colors, seed) {
    const rnd = seeded(seed);
    fillPoly(g, wallRect(at, 0, length, 0, H), colors.wall);
    for (let i = 0; i < 6; i++) {
      const t = rnd() * (length - 1), z = 8 + rnd() * (H - 28);
      fillPoly(g, wallRect(at, t, t + 0.4 + rnd() * 0.7, z, z + 4 + rnd() * 9), i % 2 ? colors.stain : colors.plaster);
    }
    for (let i = 0; i < 2; i++) drawCrack(g, at, 0.8 + rnd() * (length - 1.6), rnd, colors.crack);
    fillPoly(g, wallRect(at, 0, length, 0, 5), '#8a7a6b');
    fillPoly(g, wallRect(at, 0, length, H - 4, H), colors.trim);
  }

  function drawShabbyWalls(g) {
    drawPeelingWall(g, onLeft, M, { wall: '#b9ab9c', stain: '#a89a8a', plaster: '#d3c8ba', crack: '#857767', trim: '#a39484' }, 11);
    drawPeelingWall(g, onRight, N, { wall: '#c7baab', stain: '#b6a899', plaster: '#ddd3c6', crack: '#928474', trim: '#b0a191' }, 29);
    drawWallEdges(g, ['#8f8173', '#9d8f80', '#776a5d', '#86786a', '#a89a8b']);
  }

  // ---------- Okno ----------
  const WIN = [3.1, 5.5];

  function skyColors(hour) {
    if (hour >= 7 && hour < 17) return ['#dff3ff', '#b5e3ff', '#8fd3ff'];
    if (hour >= 17 && hour < 20) return ['#ffd29a', '#ff9e7a', '#7a6fd0'];
    if (hour >= 5 && hour < 7) return ['#ffe6c4', '#ffc6d9', '#9fb5ff'];
    return ['#3b3f7f', '#2a2f6a', '#1d2150'];
  }

  const isNight = (hour) => hour < 5 || hour >= 20;

  function drawPanes(g, hour, frame) {
    const [t0, t1] = WIN;
    fillPoly(g, wallRect(onLeft, t0, t1, 20, 56), frame);
    skyColors(hour).forEach((color, i) => fillPoly(g, wallRect(onLeft, t0 + 0.15, t1 - 0.15, 23 + i * 10, 33 + i * 10), color));
    if (isNight(hour)) {
      [[3.6, 48], [4.6, 44], [5.0, 50], [3.9, 36]].forEach(([t, z]) => dot(g, onLeft(t, z), '#fff6b0'));
    } else {
      fillPoly(g, wallRect(onLeft, 3.5, 4.1, 44, 47), '#ffffff');
      fillPoly(g, wallRect(onLeft, 3.7, 4.3, 46, 49), '#ffffff');
    }
    fillPoly(g, wallRect(onLeft, 4.25, 4.35, 23, 53), frame);
    fillPoly(g, wallRect(onLeft, t0 + 0.15, t1 - 0.15, 37, 39), frame);
  }

  function drawFreshWindow(g, hour) {
    const [t0, t1] = WIN;
    drawPanes(g, hour, '#fff6ee');
    box(g, { x: 0, y: t0 - 0.1, w: 0.35, d: t1 - t0 + 0.2, h: 2, z: 18 }, { top: '#fffaf4', left: '#eadbd0', right: '#d9c6b8' });
    fillPoly(g, wallRect(onLeft, t0 - 0.35, t0 + 0.2, 14, 60), '#ff9fb6');
    fillPoly(g, wallRect(onLeft, t0 - 0.15, t0 - 0.05, 14, 60), '#ef8aa3');
    fillPoly(g, wallRect(onLeft, t1 - 0.2, t1 + 0.35, 14, 60), '#ff9fb6');
    fillPoly(g, wallRect(onLeft, t1 + 0.1, t1 + 0.2, 14, 60), '#ef8aa3');
    fillPoly(g, wallRect(onLeft, t0 - 0.5, t1 + 0.5, 60, 62), '#8a5a3c');
  }

  function drawBrokenWindow(g, hour) {
    const [t0, t1] = WIN;
    drawPanes(g, hour, '#cfc4b6');
    g.globalAlpha = 0.3;
    fillPoly(g, wallRect(onLeft, t0 + 0.15, t1 - 0.15, 23, 53), '#7d7262');
    g.globalAlpha = 1;
    const crack = [onLeft(4.6, 52), onLeft(4.9, 46), onLeft(4.7, 42), onLeft(5.1, 40)];
    crack.slice(1).forEach((b, i) => line(g, crack[i].x, crack[i].y, b.x, b.y, '#f4f1ea'));
    box(g, { x: 0, y: t0 - 0.1, w: 0.3, d: t1 - t0 + 0.2, h: 2, z: 18 }, { top: '#bfb3a5', left: '#a99d90', right: '#968a7d' });
    const rodA = onLeft(t0 - 0.4, 61), rodB = onLeft(t1 + 0.4, 58);
    line(g, rodA.x, rodA.y, rodB.x, rodB.y, '#6b5a4c');
  }

  // ---------- Kuchynské skrinky (opravuje sa s kuchynkou) ----------
  function drawCabinets(g) {
    box(g, { x: 6, y: 0, w: 3, d: 0.45, h: 16, z: 40 }, CREAM);
    for (const t of [7, 8]) {
      const a = P(t, 0.45, 41), b = P(t, 0.45, 55);
      line(g, a.x, a.y, b.x, b.y, '#c9ad92');
    }
  }

  function drawBareShelf(g) {
    box(g, { x: 6.4, y: 0, w: 1.8, d: 0.35, h: 2, z: 44 }, OLD_WOOD);
    box(g, { x: 6.7, y: 0.05, w: 0.25, d: 0.22, h: 4, z: 46 }, { top: '#e8e0d2', left: '#cfc5b5', right: '#b5ab9b' });
  }

  // ---------- Podlaha ----------
  function drawPlanks(g, colors) {
    fillPoly(g, floorRect(0, 0, N, M), colors.base);
    for (let s = 0, j = 0; j < M; s++, j += 0.5) {
      if (s % 3 === 1) fillPoly(g, floorRect(0, j, N, j + 0.5), colors.alt);
      const a = P(0, j), b = P(N, j);
      line(g, a.x, a.y, b.x, b.y, colors.seam);
      for (let i = (s % 2) * 1.5 + 1; i < N; i += 3) {
        const c = P(i, j), d = P(i, j + 0.5);
        line(g, c.x, c.y, d.x, d.y, colors.seam);
      }
    }
  }

  const drawParquet = (g) => drawPlanks(g, { base: '#d9a273', alt: '#d39b6b', seam: '#bf8557' });

  const MISSING_BOARDS = [[6.2, 4.5, 7.3, 5], [1.4, 4, 2.3, 4.5], [5, 7.5, 6.4, 8], [7.5, 2, 8.5, 2.5]];

  function drawWornFloor(g) {
    drawPlanks(g, { base: '#a3876a', alt: '#987c60', seam: '#7f664f' });
    MISSING_BOARDS.forEach(([x0, y0, x1, y1]) => fillPoly(g, floorRect(x0, y0, x1, y1), '#4e3d33'));
    const rnd = seeded(5);
    for (let i = 0; i < 40; i++) dot(g, P(rnd() * N, rnd() * M), '#8c735a');
  }

  // ---------- Koberec a slnko ----------
  function drawRug(g) {
    const { x, y, w, d } = Comfy.config.rug;
    const inset = (k) => floorRect(x + k, y + k, x + w - k, y + d - k);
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

  // Poradie kreslenia: zozadu dopredu.
  const PARTS = [
    { repair: 'walls', fixed: drawFreshWalls, shabby: drawShabbyWalls },
    { repair: 'window', fixed: drawFreshWindow, shabby: drawBrokenWindow },
    { repair: 'kitchen', fixed: drawCabinets, shabby: drawBareShelf },
    { repair: 'floor', fixed: drawParquet, shabby: drawWornFloor },
    { repair: 'rug', fixed: drawRug, shabby: () => {} },
  ];

  // isRepaired(id) → či je daná časť bytu už opravená.
  function build(hour, isRepaired) {
    const c = createCanvas(width, height);
    const g = c.getContext('2d');
    g.fillStyle = '#2e2236';
    g.fillRect(0, 0, width, height);
    PARTS.forEach((part) => (isRepaired(part.repair) ? part.fixed : part.shabby)(g, hour));
    drawSunbeam(g, hour);
    return c;
  }

  return { build };
})();
