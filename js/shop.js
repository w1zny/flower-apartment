// Obchod: ceny, odomykanie a nákupy. Vracia výsledok, UI rieši zobrazenie.
Comfy.Shop = (() => {
  const { Plants, Animals, Room } = Comfy;
  const { pay } = Comfy.Wallet;
  const { ok, fail } = Comfy.Result;
  const cfg = Comfy.config;

  // Ďalší druh sa odomkne, keď predáš aspoň jeden kvet predošlého druhu.
  function isSeedUnlocked(state, typeId) {
    const i = Plants.indexOf(typeId);
    return i === 0 || (state.harvested[Plants.types[i - 1].id] || 0) > 0;
  }

  function buySeeds(state, typeId, count) {
    const type = Plants.byId(typeId);
    if (!isSeedUnlocked(state, typeId)) return fail('Tento druh ešte nie je odomknutý.');
    if (!pay(state, type.seed * count)) return fail('Na to nemáš dosť mincí.');
    state.inventory.seeds[typeId] = (state.inventory.seeds[typeId] || 0) + count;
    state.seed = typeId;
    return ok(`Kúpené: ${type.name} ×${count}`);
  }

  const potPrice = (state) => cfg.potPrice(state.pots.length + state.inventory.pot);

  function buyPot(state) {
    if (!pay(state, potPrice(state))) return fail('Na kvetináč nemáš dosť mincí.');
    state.inventory.pot += 1;
    return ok('Nový kvetináč! Polož ho nástrojom Kvetináč (5).');
  }

  function buySupply(state, supplyId) {
    const supply = cfg.supplies.find((s) => s.id === supplyId);
    if (!pay(state, supply.price)) return fail('Na to nemáš dosť mincí.');
    state.inventory[supplyId] += supply.amount;
    return ok(`Kúpené: ${supply.name} +${supply.amount}`);
  }

  const animalCount = (state, typeId) => state.animals.filter((a) => a.type === typeId).length;
  const isHomeFull = (state) => state.animals.length >= cfg.maxAnimals;

  // Každé ďalšie zvieratko rovnakého druhu je drahšie.
  function animalPrice(state, typeId) {
    return Math.round(Animals.byId(typeId).price * (1 + cfg.animalPriceStep * animalCount(state, typeId)));
  }

  function buyAnimal(state, typeId) {
    const type = Animals.byId(typeId);
    if (isHomeFull(state)) return fail(`Viac ako ${cfg.maxAnimals} zvieratiek sa do bytu nezmestí.`);
    const spot = Room.randomWalkableNear(state, 4, 5, 4);
    if (!spot) return fail('V byte nie je voľné miesto.');
    if (!pay(state, animalPrice(state, typeId))) return fail('Na to nemáš dosť mincí.');
    state.animals.push(Animals.create(typeId, spot));
    return ok(`${type.name} teraz býva u teba! Potrebuje krmivo, vodu a veľa hladkania.`);
  }

  return { isSeedUnlocked, buySeeds, potPrice, buyPot, buySupply, animalCount, isHomeFull, animalPrice, buyAnimal };
})();
