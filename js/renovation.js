// Opravy bytu: čo je opravené, koľko to stojí a o koľko drahšie sa potom predávajú kvety.
Comfy.Renovation = (() => {
  const { Wallet, FX, Sound } = Comfy;
  const { ok, fail } = Comfy.Result;
  const cfg = Comfy.config;
  const list = cfg.repairs;

  const byId = (id) => list.find((r) => r.id === id);
  const isDone = (state, id) => state.repairs.includes(id);
  const isComplete = (state) => list.every((r) => isDone(state, r.id));
  const bonusPercent = (state) => Math.round(state.repairs.length * cfg.repairBonus * 100);

  // Útulnejší byt = kvety sa predávajú drahšie.
  function sellPrice(state, type) {
    return Math.round(type.sell * (1 + state.repairs.length * cfg.repairBonus));
  }

  // Kľúč pre cache grafiky: mení sa iba po oprave.
  const key = (state) => [...state.repairs].sort().join(',');

  // Nový nábytok (bez opravy) je vždy v poriadku.
  const isFixed = (state, furniture) => !furniture.repair || isDone(state, furniture.repair);

  function labelOf(state, furniture) {
    return isFixed(state, furniture) ? furniture : furniture.shabby;
  }

  function celebrate(finished) {
    const { width, height } = cfg.view;
    const colors = finished ? ['#ffd23f', '#ff8fab', '#8fcff0', '#9bd88f'] : ['#ffd23f', '#ff8fab'];
    colors.forEach((color, i) => FX.burst(width / 2 + (i - colors.length / 2) * 30, height / 2 - 20, color, 14));
    Sound.play('fanfare');
  }

  function repair(state, id) {
    const item = byId(id);
    if (isDone(state, id)) return fail(`${item.name} už je opravené.`);
    if (!Wallet.pay(state, item.price)) return fail('Na túto opravu nemáš dosť mincí.');
    state.repairs.push(id);
    const finished = isComplete(state);
    celebrate(finished);
    if (finished) return ok('Byt je ako nový! Ďakujem, že sa oň tak pekne staráš ♥');
    return ok(`Opravené: ${item.name}! Kvety sa teraz predávajú o ${bonusPercent(state)} % drahšie.`);
  }

  // Zo starého uloženia ponechá iba známe opravy.
  const normalize = (saved) => (Array.isArray(saved) ? saved.filter((id, i) => byId(id) && saved.indexOf(id) === i) : []);

  return { list, isDone, isFixed, isComplete, bonusPercent, sellPrice, key, labelOf, repair, normalize };
})();
