// Izometrická projekcia: mriežka (x, y, výška z) <-> obrazovka.
Comfy.iso = (() => {
  const { originX, originY } = Comfy.config.view;
  const { halfW, halfH } = Comfy.config.tile;

  function toScreen(px, py, z = 0) {
    return { x: originX + (px - py) * halfW, y: originY + (px + py) * halfH - z };
  }

  function toGrid(sx, sy) {
    const a = (sx - originX) / halfW; // px - py
    const b = (sy - originY) / halfH; // px + py
    return { x: (a + b) / 2, y: (b - a) / 2 };
  }

  return { toScreen, toGrid };
})();
