// Kupovaný nábytok (napr. skriňa): nákup a kontrola, či ho hráčka má.
Comfy.Furnishing = (() => {
  const { Wallet, Room, FX, iso } = Comfy;
  const { ok, fail } = Comfy.Result;
  const buyable = Comfy.config.furniture.filter((f) => f.price);

  const byId = (id) => buyable.find((f) => f.id === id);
  const isOwned = (state, id) => state.furniture.includes(id);

  function buy(state, id) {
    const item = byId(id);
    if (isOwned(state, id)) return fail(`${item.name} už stojí v byte.`);
    if (!Room.isAreaFree(state, item)) return fail(`Miesto, kam príde ${item.name.toLowerCase()}, je obsadené – uvoľni ho.`);
    if (!Wallet.pay(state, item.price)) return fail('Na to nemáš dosť mincí.');
    state.furniture.push(id);
    const p = iso.toScreen(item.x + item.w / 2, item.y + item.d / 2, item.h / 2);
    FX.burst(p.x, p.y, '#ffd23f', 14);
    return ok(`${item.name} stojí v rohu! ${item.hint}.`);
  }

  const normalize = (saved) => (Array.isArray(saved) ? saved.filter((id, i) => byId(id) && saved.indexOf(id) === i) : []);

  return { byId, isOwned, buy, normalize };
})();
