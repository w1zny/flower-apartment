// Spoločné pomôcky pre statickú grafiku bytu: kvádre, plochy na stenách a farby dreva.
Comfy.ArtKit = (() => {
  const { fillPoly } = Comfy.pixel;
  const P = Comfy.iso.toScreen;

  const WOOD = { top: '#c08a5e', left: '#a26c48', right: '#835535' };
  const WOOD_DARK = { top: '#8a5a3c', left: '#74492f', right: '#5e3b27' };
  const OLD_WOOD = { top: '#9c8268', left: '#86694f', right: '#6b523c' };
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
  const floorRect = (x0, y0, x1, y1) => [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];

  function dot(g, point, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(point.x), Math.round(point.y), 1, 1);
  }

  // Deterministická náhoda: rovnaké škvrny a knihy pri každom prekreslení.
  function seeded(seed) {
    let s = seed;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  }

  return { P, box, onLeft, onRight, wallRect, floorRect, dot, seeded, WOOD, WOOD_DARK, OLD_WOOD, CREAM };
})();
