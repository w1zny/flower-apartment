// Obchod: ceny, odomykanie a nákupy. Vracia výsledok, UI rieši zobrazenie.
Comfy.Shop = (() => {
  const { Plants, Animals, Room, Sound } = Comfy;
  const cfg = Comfy.config;

  const ok = (msg) => ({ ok: true, msg });
  const fail = (msg) => ({ ok: false, msg });

  function pay(state, price) {
    if (state.coins < price) return false;
    state.coins -= price;
    Sound.play('buy');
    return true;
  }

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

  const ownsAnimal = (state, typeId) => state.animals.some((a) => a.type === typeId);

  function buyAnimal(state, typeId) {
    const type = Animals.byId(typeId);
    if (ownsAnimal(state, typeId)) return fail(`${type.name} už u teba býva.`);
    const spot = Room.randomWalkableNear(state, 4, 5, 4);
    if (!spot) return fail('V byte nie je voľné miesto.');
    if (!pay(state, type.price)) return fail('Na to nemáš dosť mincí.');
    state.animals.push(Animals.create(typeId, spot));
    return ok(`${type.name} teraz býva u teba! Nezabudni na krmivo a vodu.`);
  }

  return { isSeedUnlocked, buySeeds, potPrice, buyPot, buySupply, ownsAnimal, buyAnimal };
})();
