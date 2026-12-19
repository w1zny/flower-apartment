// Nábytok predkreslený do canvasov – každý kus v schátranej aj opravenej podobe.
Comfy.FurnitureArt = (() => {
  const { fillPoly, line, createCanvas } = Comfy.pixel;
  const { P, box, dot, seeded, WOOD, WOOD_DARK, OLD_WOOD, CREAM } = Comfy.ArtKit;
  const { width, height } = Comfy.config.view;

  const CARDBOARD = { top: '#d9b47a', left: '#c09a5e', right: '#a07c46' };
  const OLD_LINEN = { top: '#ddd0b8', left: '#cabda4', right: '#b3a68f' };

  // ---------- Stôl s notebookom (obchod) ----------
  function drawLaptop(g, x, y, z, colors) {
    box(g, { x, y, w: 0.9, d: 0.55, h: 1, z }, colors.base);
    fillPoly(g, [P(x, y, z + 1), P(x + 0.9, y, z + 1), P(x + 0.9, y, z + 13), P(x, y, z + 13)], colors.lid);
    fillPoly(g, [P(x + 0.08, y, z + 2.5), P(x + 0.82, y, z + 2.5), P(x + 0.82, y, z + 11.5), P(x + 0.08, y, z + 11.5)], colors.screen);
    const s = P(x + 0.45, y, z + 7);
    g.drawImage(Comfy.sprites.icons.coin, Math.round(s.x) - 4, Math.round(s.y) - 4);
  }

  function drawDesk(g, { x, y, w, d }) {
    for (const [lx, ly] of [[x + 0.05, y + 0.1], [x + w - 0.2, y + 0.1], [x + 0.05, y + d - 0.2], [x + w - 0.2, y + d - 0.2]]) {
      box(g, { x: lx, y: ly, w: 0.15, d: 0.12, h: 12 }, WOOD_DARK);
    }
    box(g, { x, y: y + 0.05, w, d: d - 0.1, h: 3, z: 12 }, WOOD);
    drawLaptop(g, x + 0.5, y + 0.25, 15, { base: { top: '#d8d4e4', left: '#b9b4c9', right: '#9e99b0' }, lid: '#4a4560', screen: '#a8e0ff' });
    box(g, { x: x + 1.6, y: y + 0.35, w: 0.22, d: 0.22, h: 5, z: 15 }, { top: '#ffd0da', left: '#ff9fb6', right: '#e8849c' });
  }

  function drawCrateDesk(g, { x, y }) {
    box(g, { x: x + 0.35, y: y + 0.1, w: 1.3, d: 0.8, h: 12 }, CARDBOARD);
    const a = P(x + 0.35, y + 0.5, 12), b = P(x + 1.65, y + 0.5, 12);
    line(g, a.x, a.y, b.x, b.y, '#efd9a8');
    drawLaptop(g, x + 0.55, y + 0.25, 12, { base: { top: '#a9a6ae', left: '#8f8c95', right: '#77747d' }, lid: '#4f4a52', screen: '#7fa6b8' });
  }

  // ---------- Kuchynka ----------
  function drawCounterBody(g, { x, y, w, d }, colors) {
    box(g, { x, y, w, d, h: 16 }, colors.body);
    for (let k = 1; k < w; k++) {
      const a = P(x + k, y + d, 2), b = P(x + k, y + d, 14);
      line(g, a.x, a.y, b.x, b.y, colors.seam);
    }
    box(g, { x, y, w, d, h: 2, z: 16 }, colors.top);
    fillPoly(g, [P(x + 1.2, y + 0.2, 18), P(x + 1.9, y + 0.2, 18), P(x + 1.9, y + 0.8, 18), P(x + 1.2, y + 0.8, 18)], colors.sink);
    box(g, { x: x + 1.5, y: y + 0.05, w: 0.1, d: 0.12, h: 7, z: 18 }, colors.tap);
  }

  function drawCounter(g, f) {
    const { x, y } = f;
    drawCounterBody(g, f, { body: CREAM, seam: '#c9ad92', top: WOOD, sink: '#8fb4c8', tap: { top: '#e4edf2', left: '#c9d6de', right: '#a9b8c2' } });
    box(g, { x: x + 0.3, y: y + 0.3, w: 0.35, d: 0.3, h: 5, z: 18 }, { top: '#ffb3c1', left: '#ff8fa3', right: '#e0728a' });
    const pot = Comfy.sprites.pot, herb = Comfy.sprites.plants.basil[4];
    const s = P(x + 2.5, y + 0.5, 18);
    const top = Math.round(s.y) - 6, left = Math.round(s.x) - 7;
    g.drawImage(pot, left, top);
    g.drawImage(herb, left, top + 2 - herb.height);
  }

  function drawRustyCounter(g, f) {
    const { x, y, w, d } = f;
    drawCounterBody(g, f, {
      body: { top: '#c4b8a8', left: '#b3a695', right: '#9c8f7e' }, seam: '#8f8272',
      top: { top: '#8f8577', left: '#7d7366', right: '#6b6256' }, sink: '#7a6b5c', tap: { top: '#b59a7e', left: '#9c8064', right: '#80664e' },
    });
    const rnd = seeded(3);
    for (let i = 0; i < 12; i++) dot(g, P(x + rnd() * w, y + d, 3 + rnd() * 11), '#9a6f4e');
    box(g, { x: x + 0.3, y: y + 0.3, w: 0.3, d: 0.3, h: 4, z: 18 }, { top: '#e0d8cc', left: '#c8bfb2', right: '#aea597' });
  }

  // ---------- Knižnica ----------
  function drawBookRow(g, face, from, to, z, rnd, books) {
    for (let t = from; t < to;) {
      const bw = 0.12 + rnd() * 0.08;
      face(t, t + bw, z, z + 6 + Math.round(rnd() * 4), books[Math.floor(rnd() * books.length)]);
      t += bw + 0.03;
    }
  }

  function shelfFace(g, x, w) {
    return (t0, t1, z0, z1, color) => fillPoly(g, [P(x + w, t0, z0), P(x + w, t1, z0), P(x + w, t1, z1), P(x + w, t0, z1)], color);
  }

  function drawShelf(g, { x, y, d, h }) {
    const w = 0.7;
    box(g, { x, y, w, d, h }, { top: WOOD.top, left: WOOD.left, right: '#5e3b27' });
    const face = shelfFace(g, x, w);
    const rnd = seeded(7);
    for (const z of [2, 14, 26, 38]) {
      face(y, y + d, z - 2, z, WOOD.right);
      if (z !== 38) drawBookRow(g, face, y + 0.1, y + d - 0.3, z, rnd, ['#ff8fab', '#7fb8e6', '#ffd23f', '#9bd88f', '#b195f5', '#f2a65a', '#fff1e6']);
    }
    face(y, y + 0.08, 0, h, WOOD.left);
    face(y + d - 0.08, y + d, 0, h, WOOD.left);
    const top = P(x + 0.35, y + 1.4, h);
    g.drawImage(Comfy.sprites.plants.daisy[4], Math.round(top.x) - 7, Math.round(top.y) - 19);
  }

  function drawRickettyShelf(g, { x, y, d }) {
    const w = 0.6;
    const face = shelfFace(g, x, w);
    face(y, y + 0.08, 0, 34, OLD_WOOD.left);
    face(y + d - 0.08, y + d, 0, 30, OLD_WOOD.left);
    face(y, y + d, 2, 4, OLD_WOOD.right);
    fillPoly(g, [P(x + w, y, 18), P(x + w, y + d, 14), P(x + w, y + d, 16), P(x + w, y, 20)], OLD_WOOD.right);
    drawBookRow(g, face, y + 0.2, y + 0.75, 4, seeded(9), ['#a9908a', '#8a9aa8', '#b8a57a']);
  }

  // ---------- Posteľ ----------
  function drawBed(g, { x, y, w, d }) {
    box(g, { x, y, w: 0.2, d, h: 24 }, WOOD_DARK);
    box(g, { x: x + 0.2, y, w: w - 0.2, d, h: 7 }, WOOD);
    box(g, { x: x + 0.25, y: y + 0.1, w: w - 0.35, d: d - 0.2, h: 4, z: 7 }, { top: '#fff8f2', left: '#efe3da', right: '#e0d0c6' });
    box(g, { x: x + 0.35, y: y + 0.3, w: 0.55, d: d - 0.6, h: 3, z: 11 }, { top: '#ffffff', left: '#f1e8e2', right: '#e3d6cf' });
    box(g, { x: x + 1.05, y: y + 0.05, w: w - 1.1, d: d - 0.1, h: 5, z: 7 }, { top: '#ffb3c6', left: '#f59ab2', right: '#e07f99' });
    box(g, { x: x + 1.05, y: y + 0.05, w: 0.25, d: d - 0.1, h: 5.5, z: 7 }, { top: '#ffd0dc', left: '#ffbfce', right: '#f0a3b8' });
  }

  function drawFloorMattress(g, { x, y, w, d }) {
    box(g, { x: x + 0.15, y: y + 0.15, w: w - 0.3, d: d - 0.3, h: 5 }, OLD_LINEN);
    box(g, { x: x + 0.3, y: y + 0.4, w: 0.5, d: d - 0.8, h: 2, z: 5 }, { top: '#c9c3bb', left: '#b5aea5', right: '#a09990' });
    box(g, { x: x + 1.2, y: y + 0.25, w: w - 1.5, d: d - 0.5, h: 1.5, z: 5 }, { top: '#9d97ab', left: '#88829a', right: '#757087' });
    const stain = P(x + 1.0, y + 1.4, 5);
    fillPoly(g, [P(x + 0.9, y + 1.3, 5), P(x + 1.1, y + 1.3, 5), P(x + 1.1, y + 1.6, 5), P(x + 0.9, y + 1.6, 5)], '#c4b597');
    dot(g, stain, '#b8a888');
  }

  // ---------- Skriňa (kupuje sa nová, nemá schátranú podobu) ----------
  const CLOSET_BODY = { top: '#fff3e4', left: '#f3dcc8', right: '#e0c4ad' };

  function drawCloset(g, { x, y, w, d, h }) {
    const front = y + d - 0.15;
    box(g, { x: x + 0.05, y: y + 0.1, w: w - 0.1, d: d - 0.25, h: 4 }, WOOD_DARK);
    box(g, { x: x + 0.05, y: y + 0.1, w: w - 0.1, d: d - 0.25, h: h - 6, z: 4 }, CLOSET_BODY);
    box(g, { x, y: y + 0.05, w, d: d - 0.1, h: 3, z: h - 3 }, { top: '#ffb3c6', left: '#f59ab2', right: '#e07f99' });
    const door = (t0, t1) => fillPoly(g, [P(t0, front, 7), P(t1, front, 7), P(t1, front, h - 6), P(t0, front, h - 6)], '#f8e6d4');
    door(x + 0.15, x + w / 2 - 0.05);
    door(x + w / 2 + 0.05, x + w - 0.15);
    for (const t of [x + w / 2 - 0.15, x + w / 2 + 0.15]) box(g, { x: t - 0.04, y: front, w: 0.08, d: 0.05, h: 5, z: h / 2 - 2 }, { top: '#ffd23f', left: '#e8a317', right: '#c9871a' });
    const heart = P(x + w / 2, front, h - 12);
    g.drawImage(Comfy.sprites.icons.heart, Math.round(heart.x) - 4, Math.round(heart.y) - 4);
  }

  const ART = {
    desk: { fixed: drawDesk, shabby: drawCrateDesk },
    counter: { fixed: drawCounter, shabby: drawRustyCounter },
    shelf: { fixed: drawShelf, shabby: drawRickettyShelf },
    bed: { fixed: drawBed, shabby: drawFloorMattress },
    closet: { fixed: drawCloset },
  };

  function build(f, repaired) {
    const c = createCanvas(width, height);
    const art = ART[f.kind];
    (repaired ? art.fixed : art.shabby)(c.getContext('2d'), f);
    return c;
  }

  return { build };
})();
