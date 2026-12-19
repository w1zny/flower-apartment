// Vykreslenie snímky: pozadie, kurzor, objekty zoradené podľa hĺbky, bublinky a efekty.
Comfy.Render = (() => {
  const { Plants, Animals, Player, Room, FX, RoomArt, FurnitureArt, StationArt, Renovation, Stations, Avatar, iso, pixel, sprites } = Comfy;
  const P = iso.toScreen;
  let g = null;
  let background = null;
  let furniture = [];
  let artKey = '';
  let time = 0;

  function init(canvas) {
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
  }

  // Statická grafika sa prekreslí iba po oprave alebo keď sa zmení hodina (obloha v okne).
  function refreshArt(state) {
    const hour = new Date().getHours();
    const key = `${hour}|${Renovation.key(state)}|${state.furniture.join(',')}`;
    if (key === artKey) return;
    const isRepaired = (id) => Renovation.isDone(state, id);
    background = RoomArt.build(hour, isRepaired);
    furniture = Room.furnishings(state).map((f) => ({ f, canvas: FurnitureArt.build(f, Renovation.isFixed(state, f)) }));
    artKey = key;
  }

  // ---------- Hĺbka: kto je vpredu ----------
  function compareDepth(a, b) {
    if (a.x1 <= b.x0) return -1;
    if (b.x1 <= a.x0) return 1;
    if (a.y1 <= b.y0) return -1;
    if (b.y1 <= a.y0) return 1;
    return a.x0 + a.x1 + a.y0 + a.y1 - (b.x0 + b.x1 + b.y0 + b.y1);
  }

  const around = (x, y, r) => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });

  // ---------- Objekty ----------
  function shadow(x, y, r) {
    g.globalAlpha = 0.22;
    pixel.fillPoly(g, [P(x - r, y - r), P(x + r, y - r), P(x + r, y + r), P(x - r, y + r)], '#3b2630');
    g.globalAlpha = 1;
  }

  function drawSprite(img, x, y, lift = 0) {
    g.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height + 2 - lift));
  }

  function potTop(pot) {
    const p = P(pot.x + 0.5, pot.y + 0.5);
    return { left: Math.round(p.x) - 7, top: Math.round(p.y) - 5 };
  }

  function drawPot(pot) {
    const { left, top } = potTop(pot);
    g.drawImage(sprites.pot, left, top);
    if (!pot.plant) return;
    const img = sprites.plants[pot.plant.type][Plants.stage(pot.plant)];
    g.drawImage(img, left, top + 2 - img.height);
  }

  function drawAnimal(a) {
    const p = P(a.x, a.y);
    const img = a.facing < 0 ? sprites.animals[a.type].left : sprites.animals[a.type].right;
    const isFrog = a.type === 'frog';
    const lift = a.moving ? Math.round(Math.abs(Math.sin(time * (isFrog ? 9 : 14))) * (isFrog ? 4 : 1)) : 0;
    shadow(a.x, a.y, 0.22);
    drawSprite(img, p.x, p.y, lift);
  }

  function drawPlayer(player, look) {
    const p = P(player.x, player.y);
    const { front, back } = Avatar.frames(look);
    const frames = Player.facesBack(player) ? back : front;
    const step = player.moving ? Math.floor(player.walkT * 8) % 2 : 0;
    shadow(player.x, player.y, 0.25);
    drawSprite(frames[step], p.x, p.y, step);
  }

  function stationFill(state, station) {
    return Stations.needsFood(station) ? Stations.stock(state, station) / station.capacity : 1;
  }

  function drawables(state) {
    return [
      ...Stations.placed(state).map((s) => ({ x0: s.x + 0.1, x1: s.x + 0.9, y0: s.y + 0.1, y1: s.y + 0.9, draw: () => StationArt.draw(g, s, stationFill(state, s), time) })),
      ...furniture.map(({ f, canvas }) => ({ x0: f.x, x1: f.x + f.w, y0: f.y, y1: f.y + f.d, draw: () => g.drawImage(canvas, 0, 0) })),
      ...state.pots.map((pot) => ({ x0: pot.x + 0.1, x1: pot.x + 0.9, y0: pot.y + 0.1, y1: pot.y + 0.9, draw: () => drawPot(pot) })),
      ...state.animals.map((a) => ({ ...around(a.x, a.y, 0.25), draw: () => drawAnimal(a) })),
      { ...around(state.player.x, state.player.y, 0.25), draw: () => drawPlayer(state.player, state.look) },
    ];
  }

  // ---------- Bublinky s potrebami ----------
  const POT_ICONS = { ready: 'sparkle', water: 'drop', fertilize: 'bag' };
  const ANIMAL_ICONS = { thirst: 'drop', hunger: 'food', love: 'heart' };

  function drawBubble(cx, bottom, icon) {
    const bob = Math.round(Math.sin(time * 4));
    const x = Math.round(cx) - 6, y = Math.round(bottom) - 13 + bob;
    g.fillStyle = '#3b2630';
    g.fillRect(x + 1, y, 10, 11);
    g.fillRect(x, y + 1, 12, 9);
    g.fillRect(x + 5, y + 11, 2, 1);
    g.fillStyle = '#fffaf4';
    g.fillRect(x + 1, y + 1, 10, 9);
    const img = sprites.icons[icon];
    g.drawImage(img, x + 6 - Math.ceil(img.width / 2), y + 1 + Math.floor((9 - img.height) / 2));
  }

  function drawPotNeed(pot) {
    const need = pot.plant ? Plants.need(pot.plant) : null;
    if (!need) return;
    const { left, top } = potTop(pot);
    const plantHeight = sprites.plants[pot.plant.type][Plants.stage(pot.plant)].height;
    drawBubble(left + 7, top + 1 - plantHeight, POT_ICONS[need]);
  }

  function drawStationNeed(state, station) {
    if (!Stations.isEmpty(state, station)) return;
    const p = P(station.x + 0.5, station.y + 0.5, station.h);
    drawBubble(p.x, p.y - 2, 'food');
  }

  function drawAnimalNeed(a) {
    const need = Animals.need(a);
    if (!need) return;
    const p = P(a.x, a.y);
    drawBubble(p.x, p.y - sprites.animals[a.type].right.height - 1, ANIMAL_ICONS[need]);
  }

  // ---------- Kurzor a efekty ----------
  function drawCursor(rect) {
    const { x, y, w, d } = rect;
    const c = [P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)];
    g.globalAlpha = 0.55 + 0.35 * Math.sin(time * 6);
    c.forEach((a, i) => { const b = c[(i + 1) % 4]; pixel.line(g, a.x, a.y, b.x, b.y, '#fffaf4'); });
    g.globalAlpha = 1;
  }

  function drawFX() {
    for (const fx of FX.items) {
      g.globalAlpha = Math.min(1, (fx.life - fx.t) / (fx.life * 0.35));
      if (fx.kind === 'text') pixel.drawText(g, fx.value, Math.round(fx.x - pixel.textWidth(fx.value) / 2), Math.round(fx.y), fx.color, '#3b2630');
      else if (fx.kind === 'icon') g.drawImage(sprites.icons[fx.name], Math.round(fx.x), Math.round(fx.y));
      else { g.fillStyle = fx.color; g.fillRect(Math.round(fx.x), Math.round(fx.y), 2, 2); }
    }
    g.globalAlpha = 1;
  }

  function frame(state, focus, dt) {
    time += dt;
    refreshArt(state);
    g.drawImage(background, 0, 0);
    if (focus) drawCursor(focus.rect);
    drawables(state).sort(compareDepth).forEach((item) => item.draw());
    state.pots.forEach(drawPotNeed);
    state.animals.forEach(drawAnimalNeed);
    Stations.placed(state).forEach((s) => drawStationNeed(state, s));
    drawFX();
  }

  return { init, frame };
})();
