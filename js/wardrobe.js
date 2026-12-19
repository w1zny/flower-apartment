// Šatník: kúpené oblečenie, čo má postavička na sebe a v akých farbách. Všetko potrebuje skriňu.
Comfy.Wardrobe = (() => {
  const { Wallet, Furnishing, Sound } = Comfy;
  const CLOSET = 'closet';
  const NO_CLOSET = 'Najprv si v obchode kúp skriňu – oblečenie nemáš kam dať.';
  const { ok, fail } = Comfy.Result;
  const { slots, items, palettes } = Comfy.config.wardrobe;

  const byId = (id) => items.find((i) => i.id === id);
  const itemsFor = (slotId) => items.filter((i) => i.slot === slotId);
  const paletteOf = (slotId) => palettes[slots.find((s) => s.id === slotId).palette];
  const isOwned = (state, id) => byId(id).price === 0 || state.clothes.includes(id);
  const isWorn = (state, id) => state.look[byId(id).slot].item === id;
  const hasCloset = (state) => Furnishing.isOwned(state, CLOSET);

  function wear(state, id) {
    const item = byId(id);
    if (!hasCloset(state)) return fail(NO_CLOSET);
    if (!isOwned(state, id)) return fail(`${item.name} ešte nemáš.`);
    state.look[item.slot].item = id;
    Sound.play('pop');
    return ok();
  }

  function buy(state, id) {
    const item = byId(id);
    if (!hasCloset(state)) return fail(NO_CLOSET);
    if (isOwned(state, id)) return fail(`${item.name} už máš v skrini.`);
    if (!Wallet.pay(state, item.price)) return fail('Na to nemáš dosť mincí.');
    state.clothes.push(id);
    return ok(`Kúpené: ${item.name}! Prezlečieš sa kliknutím na skriňu.`);
  }

  function setColor(state, slotId, index) {
    state.look[slotId].color = Number(index);
    Sound.play('pop');
    return ok();
  }

  function setSkin(state, index) {
    state.look.skin = Number(index);
    Sound.play('pop');
    return ok();
  }

  // Zo starého alebo poškodeného uloženia spraví platný vzhľad.
  function normalizeLook(saved, base) {
    const inRange = (value, palette, fallback) => (Number.isInteger(value) && value >= 0 && value < palette.length ? value : fallback);
    const slot = ({ id }) => {
      const s = saved?.[id];
      const item = byId(s?.item)?.slot === id ? s.item : base[id].item;
      return [id, { item, color: inRange(s?.color, paletteOf(id), base[id].color) }];
    };
    return { skin: inRange(saved?.skin, palettes.skin, base.skin), ...Object.fromEntries(slots.map(slot)) };
  }

  const normalizeClothes = (saved) => (Array.isArray(saved) ? saved.filter((id) => byId(id)) : []);

  return { CLOSET, slots, palettes, byId, itemsFor, paletteOf, isOwned, isWorn, hasCloset, wear, buy, setColor, setSkin, normalizeLook, normalizeClothes };
})();
