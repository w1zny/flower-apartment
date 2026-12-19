// Služba záhradky: spoločné akcie nad kvetináčmi pre hráčku aj zvieratká (+ spätná väzba).
Comfy.Garden = (() => {
  const { Plants, Animals, Renovation, FX, Sound, iso } = Comfy;

  const potScreen = (pot) => iso.toScreen(pot.x + 0.5, pot.y + 0.5);

  function water(pot) {
    pot.plant.water = 100;
    const p = potScreen(pot);
    FX.burst(p.x, p.y - 8, '#7fc8f8', 10);
    Sound.play('water');
  }

  function fertilize(pot) {
    pot.plant.nutrients = 100;
    const p = potScreen(pot);
    FX.burst(p.x, p.y - 6, '#b0874e', 8);
    Sound.play('pop');
  }

  function plantSeed(pot, typeId) {
    pot.plant = Plants.create(typeId);
    const p = potScreen(pot);
    FX.burst(p.x, p.y - 6, '#8a5a3c', 6);
    Sound.play('pop');
  }

  function harvest(state, pot) {
    const type = Plants.byId(pot.plant.type);
    const price = Renovation.sellPrice(state, type);
    state.coins += price;
    state.harvested[type.id] = (state.harvested[type.id] || 0) + 1;
    pot.plant = null;
    const p = potScreen(pot);
    FX.text(p.x, p.y - 24, `+${price}`);
    FX.burst(p.x, p.y - 14, type.colors.petal, 12);
    Sound.play('coin');
    return { type, price };
  }

  function placePot(state, x, y) {
    state.pots.push({ x, y, plant: null });
    const p = iso.toScreen(x + 0.5, y + 0.5);
    FX.burst(p.x, p.y, '#d9774a', 6);
    Sound.play('pop');
  }

  function removePot(state, pot) {
    state.pots.splice(state.pots.indexOf(pot), 1);
    Sound.play('pop');
  }

  // Šťastná mačka zrýchľuje rast všetkých rastliniek.
  function growthBoost(state) {
    const purring = state.animals.some((a) => Animals.byId(a.type).ability === 'aura' && Animals.isHappy(a));
    return purring ? Comfy.config.balance.catBoost : 1;
  }

  return { water, fertilize, plantSeed, harvest, placePot, removePot, growthBoost, potScreen };
})();
