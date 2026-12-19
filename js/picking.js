// Na čo hráčka ukazuje: myšou/prstom (pixely obrazovky) alebo klávesnicou (smer pohľadu).
Comfy.Picking = (() => {
  const { Room, Player, Plants, Stations, iso, sprites } = Comfy;
  const BUBBLE_HEIGHT = 14; // bublinka s potrebou nad rastlinkou je tiež klikateľná

  function resolveTile(state, x, y) {
    const pot = Room.potAt(state, x, y);
    if (pot) return { kind: 'pot', pot };
    const station = Room.stationAt(state, x, y);
    if (station) return { kind: 'station', station };
    const f = Room.furnitureAt(state, x, y);
    if (f) return { kind: 'furniture', furniture: f };
    return Room.inBounds(x, y) ? { kind: 'floor', x, y } : null;
  }

  // ---------- Hit testy v pixeloch ----------
  function animalBox(a) {
    const img = sprites.animals[a.type].right;
    const p = iso.toScreen(a.x, a.y);
    return { x0: p.x - img.width / 2 - 2, x1: p.x + img.width / 2 + 2, y0: p.y - img.height - 2, y1: p.y + 3 };
  }

  function potBox(pot) {
    const p = iso.toScreen(pot.x + 0.5, pot.y + 0.5);
    const plantHeight = pot.plant ? sprites.plants[pot.plant.type][Plants.stage(pot.plant)].height : 0;
    const bubbleHeight = pot.plant && Plants.need(pot.plant) ? BUBBLE_HEIGHT : 0;
    return { x0: p.x - 8, x1: p.x + 8, y0: p.y - 5 - plantHeight - bubbleHeight, y1: p.y + 4 };
  }

  const insideBox = (b, x, y) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;

  // Obrys izometrického kvádra (šesťuholník) – presný klik na nábytok a pomôcky.
  function boxOutline(f) {
    const { x, y, w, d, h } = f;
    return [iso.toScreen(x, y, h), iso.toScreen(x + w, y, h), iso.toScreen(x + w, y, 0), iso.toScreen(x + w, y + d, 0), iso.toScreen(x, y + d, 0), iso.toScreen(x, y + d, h)];
  }

  function insidePolygon(points, x, y) {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const a = points[i], b = points[j];
      if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }

  function pickEntity(state, sx, sy, includeAnimals) {
    const animals = includeAnimals ? state.animals : [];
    const hits = [
      ...animals.filter((a) => insideBox(animalBox(a), sx, sy)).map((a) => ({ kind: 'animal', animal: a, depth: a.x + a.y })),
      ...state.pots.filter((p) => insideBox(potBox(p), sx, sy)).map((p) => ({ kind: 'pot', pot: p, depth: p.x + p.y + 1 })),
    ];
    return hits.sort((a, b) => b.depth - a.depth)[0] || null;
  }

  // S kvetináčom v ruke sa mieri na podlahu – pobehujúce zvieratká by klik „ukradli“.
  function pickAt(state, sx, sy) {
    const entity = pickEntity(state, sx, sy, state.tool !== 'pot');
    if (entity) return entity;
    const station = Stations.placed(state).find((item) => insidePolygon(boxOutline(item), sx, sy));
    if (station) return { kind: 'station', station };
    const f = Room.furnishings(state).find((item) => insidePolygon(boxOutline(item), sx, sy));
    if (f) return { kind: 'furniture', furniture: f };
    const g = iso.toGrid(sx, sy);
    return resolveTile(state, Math.floor(g.x), Math.floor(g.y));
  }

  // ---------- Klávesnica ----------
  function facingTarget(state) {
    const reach = Player.reachPoint(state.player);
    const animal = (state.tool === 'pot' ? [] : state.animals)
      .map((a) => ({ a, d: Math.hypot(a.x - reach.x, a.y - reach.y) }))
      .filter(({ d }) => d < 0.8)
      .sort((p, q) => p.d - q.d)[0];
    if (animal) return { kind: 'animal', animal: animal.a };
    return resolveTile(state, Math.floor(reach.x), Math.floor(reach.y));
  }

  // ---------- Geometria cieľa ----------
  function targetRect(target) {
    switch (target.kind) {
      case 'animal': return { x: Math.floor(target.animal.x), y: Math.floor(target.animal.y), w: 1, d: 1 };
      case 'pot': return { x: target.pot.x, y: target.pot.y, w: 1, d: 1 };
      case 'furniture': return target.furniture;
      case 'station': return target.station;
      default: return { x: target.x, y: target.y, w: 1, d: 1 };
    }
  }

  function targetCenter(target) {
    if (target.kind === 'animal') return { x: target.animal.x, y: target.animal.y };
    const r = targetRect(target);
    return { x: r.x + r.w / 2, y: r.y + r.d / 2 };
  }

  return { pickAt, facingTarget, targetRect, targetCenter };
})();
