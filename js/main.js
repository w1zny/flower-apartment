// Spúšťač hry: herná slučka a prepojenie vstupu, logiky, vykresľovania a UI.
(() => {
  const { config, sprites, State, Save, Render, HUD, ShopView, ClosetView, Wardrobe, Input, Player, Plants, Animals, FX, Garden, Actions, Picking, Room, Sound } = Comfy;
  const canvas = document.getElementById('game');
  const AUTOSAVE_SECONDS = 5;
  const HUD_REFRESH_SECONDS = 0.15;

  let state = null;
  let hover = null;
  let pointerMode = false;
  let lastTime = 0;
  let saveTimer = 0;
  let hudTimer = 0;
  let focus = null;

  const isBlocked = () => ShopView.isOpen() || ClosetView.isOpen() || HUD.isIntroOpen();

  // ---------- Akcie hráčky ----------
  function performAction(target) {
    const player = state.player;
    if (target.kind === 'animal' && Math.hypot(target.animal.x - player.x, target.animal.y - player.y) > 1.9) {
      HUD.toast('Zvieratko ti ušlo :)');
      return;
    }
    const c = Picking.targetCenter(target);
    Player.face(player, c.x - player.x, c.y - player.y);
    const result = Actions.apply(state, state.tool, target);
    if (result.open) OPEN[result.open]();
    if (result.msg) HUD.toast(result.msg);
    if (!result.ok) Sound.play('nope');
    HUD.refresh(state, target);
  }

  function openCloset() {
    if (Wardrobe.hasCloset(state)) return ClosetView.open();
    HUD.toast('Najprv si v obchode kúp skriňu.');
    ShopView.open('clothes');
  }

  const OPEN = { shop: () => ShopView.open(), closet: openCloset };

  function goAndAct(target) {
    const player = state.player;
    const from = Player.tileOf(player);
    if (target.kind === 'floor' && state.tool !== 'pot') {
      Player.walkTo(player, Room.findPath(state, from, Room.exactly(target.x, target.y)) || [], null);
      return;
    }
    if (target.kind === 'animal') Animals.hold(target.animal, 4);
    const path = Room.findPath(state, from, Room.nextTo(Picking.targetRect(target), target.kind === 'animal'));
    if (!path) {
      HUD.toast('Tam sa neviem dostať.');
      return;
    }
    Player.walkTo(player, path, target);
  }

  function selectTool(id) {
    if (!id) return;
    if (id === 'seed' && state.tool === 'seed') cycleSeed();
    state.tool = id;
    HUD.refresh(state);
  }

  function cycleSeed() {
    const owned = Plants.types.filter((t) => state.inventory.seeds[t.id] > 0).map((t) => t.id);
    if (!owned.length) {
      HUD.toast('Nemáš žiadne semienka – kúp ich v obchode.');
      return;
    }
    state.seed = owned[(owned.indexOf(state.seed) + 1) % owned.length];
    state.tool = 'seed';
    HUD.refresh(state);
  }

  // ---------- Herná slučka ----------
  function currentFocus() {
    const target = state.player.pending
      || (pointerMode && hover ? Picking.pickAt(state, hover.x, hover.y) : null)
      || (!pointerMode ? Picking.facingTarget(state) : null);
    return target ? { target, rect: Picking.targetRect(target) } : null;
  }

  function update(dt) {
    const arrived = Player.update(state.player, dt, isBlocked() ? {} : Input.directions(), state);
    if (arrived) performAction(arrived);
    const boost = Garden.growthBoost(state);
    state.pots.forEach((pot) => pot.plant && Plants.update(pot.plant, dt, boost));
    state.animals.forEach((a) => Animals.update(a, dt, state));
    FX.update(dt);
    saveTimer += dt;
    if (saveTimer >= AUTOSAVE_SECONDS) {
      Save.store(state);
      saveTimer = 0;
    }
  }

  function loop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000 || 0);
    lastTime = now;
    update(dt);
    focus = currentFocus();
    Render.frame(state, focus, dt);
    hudTimer -= dt;
    if (hudTimer <= 0) {
      HUD.refresh(state, focus?.target);
      hudTimer = HUD_REFRESH_SECONDS;
    }
    requestAnimationFrame(loop);
  }

  // ---------- Prepojenie ----------
  const inputHandlers = {
    isBlocked,
    anyInput: () => Sound.unlock(),
    usedKeys: () => { pointerMode = false; },
    act: () => {
      pointerMode = false;
      const target = Picking.facingTarget(state);
      if (target && !(target.kind === 'floor' && state.tool !== 'pot')) performAction(target);
    },
    tool: (index) => selectTool(Actions.TOOLS[index]?.id),
    cycleSeed,
    shop: () => ShopView.open(),
    escape: () => { ShopView.close(); ClosetView.close(); HUD.hideIntro(); },
    hover: (point) => { hover = point; if (point) pointerMode = true; },
    tap: (point) => {
      if (isBlocked()) return;
      pointerMode = true;
      hover = point;
      const target = Picking.pickAt(state, point.x, point.y);
      if (target) goAndAct(target);
    },
  };

  const hudHandlers = {
    openShop: (tab) => ShopView.open(tab),
    openCloset,
    selectTool,
    introDone: () => { state.settings.introSeen = true; },
    toggleSound: () => {
      state.settings.muted = !state.settings.muted;
      Sound.setMuted(state.settings.muted);
      HUD.refresh(state);
    },
    reset: () => {
      Save.clear();
      FX.items.length = 0;
      state = State.create(null);
      state.settings.introSeen = true;
      HUD.refresh(state);
      HUD.toast('Nová hra – veľa radosti s kvietkami!');
    },
  };

  // Izba vyplní celú obrazovku; ovládanie leží v prázdnych rohoch nad ňou.
  const app = document.getElementById('app');

  function fitCanvas() {
    const { width, height } = config.view;
    const scale = Math.max(Math.min(app.clientWidth / width, app.clientHeight / height), 0.5);
    canvas.style.width = `${Math.floor(width * scale)}px`;
    canvas.style.height = `${Math.floor(height * scale)}px`;
  }

  function start(hotData) {
    sprites.build();
    state = State.create(hotData && 'coins' in hotData ? hotData : Save.load());
    Sound.setMuted(state.settings.muted);
    Render.init(canvas);
    HUD.init(hudHandlers);
    ShopView.init(() => state, { changed: () => HUD.refresh(state), toast: HUD.toast });
    ClosetView.init(() => state, () => HUD.refresh(state));
    Input.init(canvas, inputHandlers);
    Save.watchHot(() => state);
    fitCanvas();
    new ResizeObserver(fitCanvas).observe(app);
    addEventListener('pagehide', () => Save.store(state));
    document.addEventListener('visibilitychange', () => document.hidden && Save.store(state));
    HUD.refresh(state);
    if (!state.settings.introSeen) HUD.showIntro();
    requestAnimationFrame(loop);
  }

  Save.boot(start);
})();
