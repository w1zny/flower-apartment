// Model zvieratka: potreby (jedlo, voda) a jednoduchá AI (túlanie / pomoc).
Comfy.Animals = (() => {
  const types = Comfy.config.animals;
  const balance = Comfy.config.balance;
  const speed = Comfy.config.speeds.animal;

  const byId = (id) => types.find((t) => t.id === id);
  const randomBetween = (a, b) => a + Math.random() * (b - a);
  const tileOf = (a) => ({ x: Math.floor(a.x), y: Math.floor(a.y) });

  function create(typeId, tile) {
    return { type: typeId, x: tile.x + 0.5, y: tile.y + 0.5, hunger: 100, thirst: 100, path: [], task: null, timer: 1, held: 0, facing: 1, moving: false };
  }

  const isHappy = (a) => a.hunger > 0 && a.thirst > 0;

  function need(a) {
    if (a.thirst < balance.needThreshold) return 'thirst';
    if (a.hunger < balance.needThreshold) return 'hunger';
    return null;
  }

  const feed = (a) => { a.hunger = 100; };
  const giveWater = (a) => { a.thirst = 100; };

  // Zastaví zvieratko, kým k nemu príde postavička.
  function hold(a, seconds) {
    a.path = [];
    a.task = null;
    a.held = seconds;
  }

  function update(a, dt, state) {
    a.hunger = Math.max(0, a.hunger - balance.hungerDecay * dt);
    a.thirst = Math.max(0, a.thirst - balance.thirstDecay * dt);
    a.moving = false;
    if (a.held > 0) { a.held -= dt; return; }
    if (a.path.length) { followPath(a, dt); return; }
    if (a.task) {
      Comfy.Helpers.perform(a, a.task, state);
      a.task = null;
      a.timer = randomBetween(1, 2);
      return;
    }
    a.timer -= dt;
    if (a.timer <= 0) planNext(a, state);
  }

  function followPath(a, dt) {
    const next = a.path[0];
    const tx = next.x + 0.5, ty = next.y + 0.5;
    const dx = tx - a.x, dy = ty - a.y;
    const dist = Math.hypot(dx, dy);
    const step = speed * dt;
    a.moving = true;
    if (Math.abs(dx - dy) > 0.01) a.facing = dx - dy > 0 ? 1 : -1;
    if (dist <= step) {
      a.x = tx; a.y = ty;
      a.path.shift();
    } else {
      a.x += (dx / dist) * step;
      a.y += (dy / dist) * step;
    }
  }

  function planNext(a, state) {
    const task = isHappy(a) ? Comfy.Helpers.findTask(a, state) : null;
    const path = task && Comfy.Room.findPath(state, tileOf(a), Comfy.Room.nextTo({ x: task.x, y: task.y, w: 1, d: 1 }));
    if (path) {
      a.task = task;
      a.path = path;
      return;
    }
    wander(a, state);
  }

  function wander(a, state) {
    const here = tileOf(a);
    const dest = Comfy.Room.randomWalkableNear(state, here.x, here.y, 3);
    a.path = (dest && Comfy.Room.findPath(state, here, Comfy.Room.exactly(dest.x, dest.y))) || [];
    a.timer = randomBetween(2, 5);
  }

  return { types, byId, create, isHappy, need, feed, giveWater, hold, update, tileOf };
})();
