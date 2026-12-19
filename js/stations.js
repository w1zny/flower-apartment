// Automatické kŕmidlo a napájadlo: nákup, dopĺňanie a obsluha smädných či hladných zvieratiek.
Comfy.Stations = (() => {
  const { Wallet, Room, Animals, CareFX, FX, Sound, iso } = Comfy;
  const { ok, fail } = Comfy.Result;
  const list = Comfy.config.stations;
  const threshold = Comfy.config.balance.needThreshold;

  const byId = (id) => list.find((s) => s.id === id);
  const isOwned = (state, id) => Boolean(state.stations[id]);
  const placed = (state) => list.filter((s) => isOwned(state, s.id));
  const needsFood = (station) => station.capacity !== undefined;
  const stock = (state, station) => state.stations[station.id].food;
  const isEmpty = (state, station) => needsFood(station) && stock(state, station) <= 0;

  const NEED_LEVEL = { hunger: (a) => a.hunger, thirst: (a) => a.thirst };
  const SERVE = { hunger: Animals.feed, thirst: Animals.giveWater };

  function canServe(state, station, animal) {
    return NEED_LEVEL[station.serves](animal) < threshold && !isEmpty(state, station);
  }

  // Úloha pre zvieratko, ktoré je hladné alebo smädné a má kam ísť.
  function findFor(animal, state) {
    const station = placed(state).find((s) => canServe(state, s, animal));
    return station ? { station: station.id, x: station.x, y: station.y } : null;
  }

  function use(animal, task, state) {
    const station = byId(task.station);
    if (!isOwned(state, station.id) || !canServe(state, station, animal)) return;
    if (needsFood(station)) state.stations[station.id].food -= 1;
    SERVE[station.serves](animal);
    CareFX.show(animal, station.serves);
  }

  function buy(state, id) {
    const station = byId(id);
    if (isOwned(state, id)) return fail(`${station.name} už máš.`);
    if (!Room.isAreaFree(state, station)) return fail('Miesto pri stene pod obrázkom je obsadené – uvoľni ho.');
    if (!Wallet.pay(state, station.price)) return fail('Na to nemáš dosť mincí.');
    state.stations[id] = needsFood(station) ? { food: 0 } : {};
    const p = iso.toScreen(station.x + 0.5, station.y + 0.5);
    FX.burst(p.x, p.y - 6, '#ffd23f', 10);
    return ok(needsFood(station) ? `${station.name} stojí pri stene. Naplň ho krmivom – klikni naň.` : `${station.name} stojí pri stene!`);
  }

  // Presunie krmivo z batôžka do kŕmidla (koľko sa zmestí).
  function refill(state, station) {
    if (!needsFood(station)) return ok('Napájadlo má vždy čerstvú vodu.');
    const space = station.capacity - stock(state, station);
    if (space <= 0) return ok('Kŕmidlo je plné.');
    const amount = Math.min(space, state.inventory.food);
    if (!amount) return fail('Nemáš krmivo – kúp ho v obchode.');
    state.inventory.food -= amount;
    state.stations[station.id].food += amount;
    Sound.play('pop');
    return ok(`Do kŕmidla si dala ${amount} krmiva (${stock(state, station)}/${station.capacity}).`);
  }

  function normalize(saved) {
    const valid = list.filter((s) => saved?.[s.id]).map((s) => [s.id, needsFood(s) ? { food: Math.max(0, Number(saved[s.id].food) || 0) } : {}]);
    return Object.fromEntries(valid);
  }

  return { list, byId, isOwned, placed, needsFood, stock, isEmpty, findFor, use, buy, refill, normalize };
})();
