// Mriežka bytu: kde sa dá chodiť, nábytok, kvetináče a hľadanie cesty.
Comfy.Room = (() => {
  const { cols, rows } = Comfy.config.room;
  const furniture = Comfy.config.furniture;
  const stations = Comfy.config.stations;
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  const inBounds = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
  const key = (x, y) => `${x},${y}`;

  // Nábytok, ktorý v byte naozaj stojí (kupovaný až po kúpe).
  const furnishings = (state) => furniture.filter((f) => !f.price || state.furniture.includes(f.id));

  function furnitureAt(state, x, y) {
    return furnishings(state).find((f) => x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.d) || null;
  }

  function potAt(state, x, y) {
    return state.pots.find((p) => p.x === x && p.y === y) || null;
  }

  function stationAt(state, x, y) {
    return stations.find((s) => state.stations[s.id] && s.x === x && s.y === y) || null;
  }

  function isWalkable(state, x, y) {
    return inBounds(x, y) && !furnitureAt(state, x, y) && !potAt(state, x, y) && !stationAt(state, x, y);
  }

  // Chebyshevova vzdialenosť dlaždice od obdĺžnika (0 = vnútri, 1 = hneď vedľa).
  function distanceToRect(x, y, rect) {
    const dx = Math.max(rect.x - x, 0, x - (rect.x + rect.w - 1));
    const dy = Math.max(rect.y - y, 0, y - (rect.y + rect.d - 1));
    return Math.max(dx, dy);
  }

  // Cieľ cesty: dlaždica vedľa obdĺžnika (alebo aj na ňom, ak allowInside).
  function nextTo(rect, allowInside = false) {
    return (x, y) => {
      const d = distanceToRect(x, y, rect);
      return d === 1 || (allowInside && d === 0);
    };
  }

  const exactly = (tx, ty) => (x, y) => x === tx && y === ty;

  // BFS cez 8 smerov, bez prechádzania cez rohy prekážok. Vracia zoznam dlaždíc (bez štartu).
  function findPath(state, start, isGoal) {
    if (isGoal(start.x, start.y)) return [];
    const cameFrom = new Map([[key(start.x, start.y), null]]);
    const queue = [start];
    while (queue.length) {
      const cur = queue.shift();
      for (const [dx, dy] of DIRS) {
        const nx = cur.x + dx, ny = cur.y + dy;
        if (cameFrom.has(key(nx, ny)) || !isWalkable(state, nx, ny)) continue;
        if (dx && dy && (!isWalkable(state, cur.x + dx, cur.y) || !isWalkable(state, cur.x, cur.y + dy))) continue;
        const next = { x: nx, y: ny };
        cameFrom.set(key(nx, ny), cur);
        if (isGoal(nx, ny)) return unwind(cameFrom, next);
        queue.push(next);
      }
    }
    return null;
  }

  function unwind(cameFrom, end) {
    const path = [];
    for (let n = end; cameFrom.get(key(n.x, n.y)); n = cameFrom.get(key(n.x, n.y))) path.unshift(n);
    return path;
  }

  // Či sa na obdĺžnik dá niečo postaviť: nestojí tam kvetináč, postavička ani zvieratko.
  function isAreaFree(state, { x, y, w = 1, d = 1 }) {
    const PLAYER_RADIUS = 0.25; // aj okraj postavičky, inak by zostala zaseknutá
    const inside = (o, margin = 0) => o.x > x - margin && o.x < x + w + margin && o.y > y - margin && o.y < y + d + margin;
    const hasPot = state.pots.some((p) => inside({ x: p.x + 0.5, y: p.y + 0.5 }));
    return !hasPot && !inside(state.player, PLAYER_RADIUS) && !state.animals.some((a) => inside(a));
  }

  function walkableTiles(state) {
    const tiles = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (isWalkable(state, x, y)) tiles.push({ x, y });
    return tiles;
  }

  function randomWalkableNear(state, x, y, radius) {
    const near = walkableTiles(state).filter((t) => Math.abs(t.x - x) <= radius && Math.abs(t.y - y) <= radius);
    return near.length ? near[Math.floor(Math.random() * near.length)] : null;
  }

  return { cols, rows, inBounds, furnishings, furnitureAt, isAreaFree, potAt, stationAt, isWalkable, distanceToRect, nextTo, exactly, findPath, walkableTiles, randomWalkableNear };
})();
