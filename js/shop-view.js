// Okno obchodu: záložky Semienka / Potreby / Zvieratká / Opravy / Oblečenie.
Comfy.ShopView = (() => {
  const { Shop, Plants, Animals, Renovation, Stations, ShopUI, WardrobeView, sprites, Sound } = Comfy;
  const { price, button, row } = ShopUI;
  const cfg = Comfy.config;
  const $ = (id) => document.getElementById(id);
  let getState = null;
  let callbacks = null;
  let tab = 'seeds';

  function seedRow(state, type, i) {
    if (!Shop.isSeedUnlocked(state, type.id)) {
      return `<div class="row locked"><span class="lock">?</span><div><strong>Zatiaľ tajomstvo</strong><p>Odomkne sa, keď predáš prvý kvet: ${Plants.types[i - 1].name}.</p></div></div>`;
    }
    const owned = state.inventory.seeds[type.id] || 0;
    const text = `Predáš za ${Renovation.sellPrice(state, type)} · rastie ${type.grow} s · máš ${owned}`;
    return row(sprites.packets[type.id], type.name, text, button(`seed:${type.id}:1`, '1×', type.seed, state) + button(`seed:${type.id}:5`, '5×', type.seed * 5, state));
  }

  function suppliesHtml(state) {
    const potCost = Shop.potPrice(state);
    const pot = row(sprites.icons.pot, 'Kvetináč', `Každý ďalší je o trochu drahší · máš ${state.inventory.pot}`, button('pot', 'Kúpiť', potCost, state));
    const rest = cfg.supplies.map((s) => row(sprites.icons[s.id === 'food' ? 'food' : 'bag'], s.name, `${s.desc} · máš ${state.inventory[s.id]}`, button(`supply:${s.id}`, 'Kúpiť', s.price, state)));
    return [pot, ...rest].join('');
  }

  function animalRow(state, type) {
    const count = Shop.animalCount(state, type.id);
    const text = count ? `${type.help} · u teba: ${count}` : type.help;
    const action = Shop.isHomeFull(state) ? '<span class="owned">Byt je plný</span>' : button(`animal:${type.id}`, 'Adoptovať', Shop.animalPrice(state, type.id), state);
    return row(sprites.animals[type.id].right, type.name, text, action);
  }

  const homeSummary = (state) => `<p class="progress">Zvieratká v byte: ${state.animals.length} z ${cfg.maxAnimals} · každé potrebuje krmivo, vodu a hladkanie</p>`;

  const STATION_ICONS = { feeder: 'food', fountain: 'drop' };

  function stationRow(state, station) {
    const owned = Stations.isOwned(state, station.id);
    const fill = owned && Stations.needsFood(station) ? ` · v ňom ${Stations.stock(state, station)}/${station.capacity}` : '';
    const action = owned ? '<span class="owned">Už ho máš</span>' : button(`station:${station.id}`, 'Kúpiť', station.price, state);
    return row(sprites.icons[STATION_ICONS[station.id]], station.name, station.desc + fill, action);
  }

  const animalsHtml = (state) => [homeSummary(state), ...Animals.types.map((t) => animalRow(state, t)), ...Stations.list.map((s) => stationRow(state, s))].join('');

  function repairsHtml(state) {
    const done = state.repairs.length;
    const summary = `<p class="progress">Opravené ${done} z ${Renovation.list.length} · kvety sa predávajú o <b>${Renovation.bonusPercent(state)} %</b> drahšie</p>`;
    const rows = Renovation.list.map((r) => {
      const fixed = Renovation.isDone(state, r.id);
      const action = fixed ? '<span class="owned">Hotovo</span>' : button(`repair:${r.id}`, 'Opraviť', r.price, state);
      return row(fixed ? sprites.icons.sparkle : sprites.icons.hammer, r.name, r.desc, action);
    });
    return summary + rows.join('');
  }

  const TABS = {
    seeds: { label: 'Semienka', html: (s) => Plants.types.map((t, i) => seedRow(s, t, i)).join('') },
    supplies: { label: 'Potreby', html: suppliesHtml },
    animals: { label: 'Zvieratká', html: animalsHtml },
    repairs: { label: 'Opravy', html: repairsHtml },
    clothes: { label: 'Oblečenie', html: WardrobeView.shopHtml },
  };

  function render() {
    const state = getState();
    $('shop-coins').innerHTML = price(state.coins);
    $('shop-tabs').innerHTML = Object.entries(TABS)
      .map(([id, t]) => `<button data-tab="${id}" aria-pressed="${id === tab}" class="${id === tab ? 'on' : ''}">${t.label}</button>`).join('');
    $('shop-list').innerHTML = TABS[tab].html(state);
  }

  const ACTIONS = {
    seed: (state, id, count) => Shop.buySeeds(state, id, Number(count)),
    pot: (state) => Shop.buyPot(state),
    supply: (state, id) => Shop.buySupply(state, id),
    animal: (state, id) => Shop.buyAnimal(state, id),
    station: (state, id) => Stations.buy(state, id),
    repair: (state, id) => Renovation.repair(state, id),
    ...WardrobeView.shopActions,
  };

  // Po oprave sa obchod zavrie, aby bolo vidieť, ako sa byt zmenil.
  const SHOW_ROOM_AFTER = new Set(['repair']);

  function act(action) {
    const [kind, ...args] = action.split(':');
    const result = ACTIONS[kind](getState(), ...args);
    if (!result.ok) Sound.play('nope');
    callbacks.changed();
    if (result.ok && SHOW_ROOM_AFTER.has(kind)) {
      close();
      callbacks.toast(result.msg);
      return;
    }
    $('shop-msg').textContent = result.msg || '';
    render();
  }

  function init(stateGetter, handlers) {
    getState = stateGetter;
    callbacks = handlers;
    $('shop-close').addEventListener('click', close);
    $('shop').addEventListener('click', (e) => {
      if (e.target.id === 'shop') return close();
      const tabBtn = e.target.closest('[data-tab]');
      const actBtn = e.target.closest('[data-act]');
      if (tabBtn) { tab = tabBtn.dataset.tab; $('shop-msg').textContent = ''; render(); }
      if (actBtn) act(actBtn.dataset.act);
    });
  }

  function open(startTab) {
    if (startTab) tab = startTab;
    $('shop-msg').textContent = '';
    render();
    $('shop').hidden = false;
    $('shop-close').focus();
  }

  function close() { $('shop').hidden = true; }
  const isOpen = () => !$('shop').hidden;

  return { init, open, close, isOpen };
})();
