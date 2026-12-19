// Klávesnica a myš/dotyk → volania handlerov. Sama nič v hre nemení.
Comfy.Input = (() => {
  const held = new Set();
  const MOVE_KEYS = {
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
  };
  const ALL_MOVE = Object.values(MOVE_KEYS).flat();
  const { width, height } = Comfy.config.view;

  function toCanvasPoint(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * width) / r.width, y: ((e.clientY - r.top) * height) / r.height };
  }

  function onKeyDown(e, h) {
    h.anyInput();
    if (h.isBlocked()) {
      held.clear();
      if (e.code === 'Escape') h.escape();
      return;
    }
    const tool = /^Digit([1-6])$/.exec(e.code);
    if (ALL_MOVE.includes(e.code)) { held.add(e.code); h.usedKeys(); }
    else if (e.code === 'KeyE' || e.code === 'Space') h.act();
    else if (tool) h.tool(Number(tool[1]) - 1);
    else if (e.code === 'KeyQ') h.cycleSeed();
    else if (e.code === 'KeyO') h.shop();
    else return;
    e.preventDefault();
  }

  function init(canvas, h) {
    addEventListener('keydown', (e) => onKeyDown(e, h));
    addEventListener('keyup', (e) => held.delete(e.code));
    addEventListener('blur', () => held.clear());
    canvas.addEventListener('pointermove', (e) => h.hover(toCanvasPoint(canvas, e)));
    canvas.addEventListener('pointerleave', () => h.hover(null));
    canvas.addEventListener('pointerdown', (e) => {
      h.anyInput();
      h.tap(toCanvasPoint(canvas, e));
    });
  }

  function directions() {
    return Object.fromEntries(Object.entries(MOVE_KEYS).map(([dir, codes]) => [dir, codes.some((c) => held.has(c))]));
  }

  return { init, directions };
})();
