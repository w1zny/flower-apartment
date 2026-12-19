// Oblečenie v dvoch podobách: ponuka v obchode (kúpa) a skriňa (prezliekanie a farby).
Comfy.WardrobeView = (() => {
  const { Wardrobe, Furnishing, Avatar, ShopUI, sprites } = Comfy;

  function swatches(action, palette, selected, label) {
    return `<div class="swatches" role="group" aria-label="${label}">${palette.map(([color], i) =>
      `<button class="swatch${i === selected ? ' on' : ''}" data-act="${action}:${i}" style="--c:${color}" aria-label="${label} ${i + 1}" aria-pressed="${i === selected}"></button>`).join('')}</div>`;
  }

  // Náhľad kúsku priamo na postavičke s ostatným aktuálnym oblečením.
  function itemPreview(state, item) {
    const look = { ...state.look, [item.slot]: { ...state.look[item.slot], item: item.id } };
    return sprites.url(Avatar.frames(look).front[0]);
  }

  function itemButton(state, item, { action, status, on = false, disabled = false }) {
    return `<button class="item${on ? ' on' : ''}" data-act="${action}:${item.id}" aria-pressed="${on}" ${disabled ? 'disabled' : ''}>
      <img src="${itemPreview(state, item)}" alt=""><span>${item.name}</span><small>${status}</small></button>`;
  }

  // ---------- Obchod: kúpa ----------
  function shopItem(state, item) {
    const owned = Wardrobe.isOwned(state, item.id);
    const status = owned ? 'V skrini' : ShopUI.price(item.price);
    return itemButton(state, item, { action: 'cloth', status, disabled: owned || state.coins < item.price });
  }

  function closetRow(state) {
    const closet = Furnishing.byId(Wardrobe.CLOSET);
    const action = Wardrobe.hasCloset(state) ? '<span class="owned">Stojí v rohu</span>' : ShopUI.button(`furniture:${closet.id}`, 'Kúpiť', closet.price, state);
    return ShopUI.row(sprites.icons.shirt, closet.name, closet.desc, action);
  }

  function shopHtml(state) {
    if (!Wardrobe.hasCloset(state)) return closetRow(state) + '<p class="progress">Oblečenie sa dá kupovať, až keď máš skriňu.</p>';
    const sections = Wardrobe.slots.map((slot) => {
      const items = Wardrobe.itemsFor(slot.id).filter((i) => i.price > 0).map((i) => shopItem(state, i)).join('');
      return `<section class="closet"><h3>${slot.name}</h3><div class="items">${items}</div></section>`;
    });
    return closetRow(state) + sections.join('');
  }

  // ---------- Skriňa: prezliekanie ----------
  function closetItem(state, item) {
    const worn = Wardrobe.isWorn(state, item.id);
    return itemButton(state, item, { action: 'wear', status: worn ? 'Oblečené' : 'Obliecť', on: worn });
  }

  function slotSection(state, slot) {
    const items = Wardrobe.itemsFor(slot.id).filter((i) => Wardrobe.isOwned(state, i.id)).map((i) => closetItem(state, i)).join('');
    const colors = swatches(`color:${slot.id}`, Wardrobe.paletteOf(slot.id), state.look[slot.id].color, `${slot.name} – farba`);
    return `<section class="closet"><h3>${slot.name}</h3><div class="items">${items}</div>${colors}</section>`;
  }

  function closetHtml(state) {
    const portrait = sprites.url(Avatar.portrait(state.look));
    const skin = swatches('skin', Wardrobe.palettes.skin, state.look.skin, 'Pleť');
    const head = `<div class="dressing"><img class="portrait" src="${portrait}" alt="Tvoja postavička spredu a zozadu">
      <div><strong>Pleť</strong>${skin}<p class="small">Farby sú zadarmo. Nové kúsky kúpiš v obchode v záložke Oblečenie.</p></div></div>`;
    return head + Wardrobe.slots.map((slot) => slotSection(state, slot)).join('');
  }

  const shopActions = {
    cloth: (state, id) => Wardrobe.buy(state, id),
    furniture: (state, id) => Furnishing.buy(state, id),
  };

  const closetActions = {
    wear: (state, id) => Wardrobe.wear(state, id),
    color: (state, slotId, index) => Wardrobe.setColor(state, slotId, index),
    skin: (state, index) => Wardrobe.setSkin(state, index),
  };

  return { shopHtml, closetHtml, shopActions, closetActions };
})();
