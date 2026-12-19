// Postavička: pohyb klávesnicou (s kolíziami) alebo po ceste po kliknutí.
Comfy.Player = (() => {
  const { Room } = Comfy;
  const speed = Comfy.config.speeds.player;
  const RADIUS = 0.22;
  const REACH = 0.85;

  // Smery obrazovky prevedené do mriežky (W = hore na obrazovke).
  const SCREEN_DIRS = { up: [-1, -1], down: [1, 1], left: [-1, 1], right: [1, -1] };

  function create(pos) {
    return { x: pos.x, y: pos.y, facing: { x: 0.7, y: 0.7 }, moving: false, walkT: 0, path: [], pending: null };
  }

  const tileOf = (p) => ({ x: Math.floor(p.x), y: Math.floor(p.y) });

  function cornersOf(x, y) {
    return [[x - RADIUS, y - RADIUS], [x + RADIUS, y - RADIUS], [x - RADIUS, y + RADIUS], [x + RADIUS, y + RADIUS]];
  }

  function canStand(state, x, y) {
    return cornersOf(x, y).every(([cx, cy]) => Room.isWalkable(state, Math.floor(cx), Math.floor(cy)));
  }

  function occupies(p, tx, ty) {
    return cornersOf(p.x, p.y).some(([cx, cy]) => Math.floor(cx) === tx && Math.floor(cy) === ty);
  }

  function inputVector(dirs) {
    let vx = 0, vy = 0;
    for (const [name, [dx, dy]] of Object.entries(SCREEN_DIRS)) {
      if (dirs[name]) { vx += dx; vy += dy; }
    }
    const len = Math.hypot(vx, vy);
    return len ? { x: vx / len, y: vy / len } : null;
  }

  function face(p, dx, dy) {
    const len = Math.hypot(dx, dy);
    if (len > 0.001) p.facing = { x: dx / len, y: dy / len };
  }

  function moveBy(p, v, dt, state) {
    face(p, v.x, v.y);
    const nx = p.x + v.x * speed * dt;
    const ny = p.y + v.y * speed * dt;
    if (canStand(state, nx, p.y)) p.x = nx;
    if (canStand(state, p.x, ny)) p.y = ny;
    p.moving = true;
  }

  function followPath(p, dt) {
    const next = p.path[0];
    const tx = next.x + 0.5, ty = next.y + 0.5;
    const dx = tx - p.x, dy = ty - p.y;
    const dist = Math.hypot(dx, dy);
    const step = speed * dt;
    face(p, dx, dy);
    p.moving = true;
    if (dist <= step) {
      p.x = tx; p.y = ty;
      p.path.shift();
    } else {
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
    }
  }

  // Vráti čakajúci cieľ, keď postavička dorazí na miesto.
  function update(p, dt, dirs, state) {
    p.moving = false;
    const v = inputVector(dirs);
    if (v) {
      p.path = [];
      p.pending = null;
      moveBy(p, v, dt, state);
    } else if (p.path.length) {
      followPath(p, dt);
    }
    if (p.moving) p.walkT += dt;
    if (p.pending && !p.path.length) {
      const arrived = p.pending;
      p.pending = null;
      return arrived;
    }
    return null;
  }

  function walkTo(p, path, pending) {
    p.path = path;
    p.pending = pending;
  }

  const reachPoint = (p) => ({ x: p.x + p.facing.x * REACH, y: p.y + p.facing.y * REACH });
  const facesBack = (p) => p.facing.x + p.facing.y < -0.1;

  return { create, tileOf, occupies, update, walkTo, face, reachPoint, facesBack };
})();
