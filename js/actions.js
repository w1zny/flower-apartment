// Čo sa stane, keď hráčka použije nástroj na cieľ (kvetináč, zvieratko, nábytok, podlahu).
Comfy.Actions = (() => {
  const { Plants, Animals, Garden, Player, Renovation, Stations, CareFX } = Comfy;

  const TOOLS = [
    { id: 'hand', name: 'Ruka', icon: 'hand', hint: 'Hladkanie zvieratiek a zdvihnutie prázdneho kvetináča.' },
    { id: 'water', name: 'Krhla', icon: 'can', hint: 'Polej rastlinku alebo daj zvieratku vodu.' },
    { id: 'fertilizer', name: 'Hnojivo', icon: 'bag', hint: 'S hnojivom rastú rastlinky 2,5× rýchlejšie.', stock: (s) => s.inventory.fertilizer },
    { id: 'food', name: 'Krmivo', icon: 'food', hint: 'Nakŕm zvieratko, aby ti mohlo pomáhať.', stock: (s) => s.inventory.food },
    { id: 'pot', name: 'Kvetináč', icon: 'pot', hint: 'Klikni na voľnú podlahu a polož kvetináč.', stock: (s) => s.inventory.pot },
    { id: 'seed', name: 'Semienko', hint: 'Klikni na prázdny kvetináč. Q alebo ďalší klik mení druh.', stock: (s) => s.inventory.seeds[s.seed] || 0 },
  ];

  const { ok, fail } = Comfy.Result;

  // ---------- Zvieratká ----------
  function pet(state, animal) {
    Animals.pet(animal);
    CareFX.show(animal, 'love');
    return ok();
  }

  function waterAnimal(state, animal) {
    Animals.giveWater(animal);
    CareFX.show(animal, 'thirst');
    return ok();
  }

  function feedAnimal(state, animal) {
    if (!state.inventory.food) return fail('Nemáš krmivo – kúp ho v obchode (notebook na stole).');
    state.inventory.food -= 1;
    Animals.feed(animal);
    CareFX.show(animal, 'hunger');
    return ok();
  }

  const ANIMAL_TOOLS = { hand: pet, water: waterAnimal, food: feedAnimal };

  function onAnimal(state, tool, { animal }) {
    const action = ANIMAL_TOOLS[tool];
    return action ? action(state, animal) : fail('Zvieratko pohlaď rukou (1), daj mu krmivo (4) alebo vodu (2).');
  }

  // ---------- Kvetináče ----------
  function handOnPot(state, pot) {
    if (!pot.plant) {
      Garden.removePot(state, pot);
      state.inventory.pot += 1;
      return ok('Kvetináč si odložila do batôžka.');
    }
    return ok(`${Plants.byId(pot.plant.type).name} ešte rastie (${Math.floor(pot.plant.progress * 100)} %).`);
  }

  function requireGrowing(pot) {
    return pot.plant ? null : fail('Kvetináč je prázdny – najprv zasaď semienko (6).');
  }

  function waterPot(state, pot) {
    const problem = requireGrowing(pot);
    if (problem) return problem;
    Garden.water(pot);
    return ok();
  }

  function fertilizePot(state, pot) {
    const problem = requireGrowing(pot);
    if (problem) return problem;
    if (!state.inventory.fertilizer) return fail('Nemáš hnojivo – kúp ho v obchode.');
    state.inventory.fertilizer -= 1;
    Garden.fertilize(pot);
    return ok();
  }

  function seedPot(state, pot) {
    if (pot.plant) return fail('Tu už niečo rastie.');
    const seeds = state.inventory.seeds;
    if (!seeds[state.seed]) return fail('Tieto semienka ti došli – kúp nové v obchode alebo zmeň druh (Q).');
    seeds[state.seed] -= 1;
    Garden.plantSeed(pot, state.seed);
    return ok();
  }

  const POT_TOOLS = { hand: handOnPot, water: waterPot, fertilizer: fertilizePot, seed: seedPot };

  function harvestPot(state, pot) {
    const { type, price } = Garden.harvest(state, pot);
    return ok(`Predané: ${type.name} za ${price} mincí`);
  }

  // Dozretý kvet sa zbiera hocijakým nástrojom – netreba prepínať na ruku.
  function onPot(state, tool, { pot }) {
    if (pot.plant && Plants.isReady(pot.plant)) return harvestPot(state, pot);
    const action = POT_TOOLS[tool];
    if (action) return action(state, pot);
    return fail(tool === 'food' ? 'Rastlinky krmivo nejedia :)' : 'Tu už kvetináč stojí.');
  }

  // ---------- Podlaha a nábytok ----------
  function isOccupied(state, x, y) {
    const animalHere = state.animals.some((a) => Math.floor(a.x) === x && Math.floor(a.y) === y);
    return animalHere || Player.occupies(state.player, x, y);
  }

  function onFloor(state, tool, { x, y }) {
    if (tool !== 'pot') return ok();
    if (!state.inventory.pot) return fail('Nemáš kvetináč – kúp si ho v obchode.');
    if (isOccupied(state, x, y)) return fail('Tu niekto stojí.');
    state.inventory.pot -= 1;
    Garden.placePot(state, x, y);
    return ok();
  }

  function onFurniture(state, tool, { furniture }) {
    if (furniture.action) return { ok: true, open: furniture.action };
    const { name, hint } = Renovation.labelOf(state, furniture);
    return ok(`${name} – ${hint}.`);
  }

  // Kŕmidlo sa dopĺňa hocijakým nástrojom – krmivo sa vezme z batôžka.
  const onStation = (state, tool, { station }) => Stations.refill(state, station);

  const TARGETS = { animal: onAnimal, pot: onPot, floor: onFloor, furniture: onFurniture, station: onStation };

  function apply(state, tool, target) {
    return TARGETS[target.kind](state, tool, target);
  }

  return { TOOLS, apply };
})();
