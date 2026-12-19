// Okno obchodu: záložky Semienka / Potreby / Zvieratká.
Comfy.ShopView = (() => {
  const { Shop, Plants, Animals, sprites, Sound } = Comfy;
  const cfg = Comfy.config;
  const $ = (id) => document.getElementById(id);
  let getState = null;
  let onChange = null;
  let tab = 'seeds';

  const price = (n) => `${n.toLocaleString('sk-SK')} <img class="coin" src="${sprites.url(sprites.icons.coin)}" alt="mincí">`;
  const button = (action, label, cost, state) =>
    `<button class="buy" data-buy="${action}" ${state.coins < cost ? 'disabled' : ''}>${label} · ${price(cost)}</button>`;

  function row(icon, title, text, actions) {
    return `<div class="row"><img src="${sprites.url(icon)}" alt=""><div><strong>${title}</strong><p>${text}</p></div><div class="acts">${actions}</div></div>`;
  }

  function seedRow(state, type, i) {
    if (!Shop.isSeedUnlocked(state, type.id)) {
      return `<div class="row locked"><span class="lock">?</span><div><strong>Zatiaľ tajomstvo</strong><p>Odomkne sa, keď predáš prvý kvet: ${Plants.types[i - 1].name}.</p></div></div>`;
    }
    const owned = state.inventory.seeds[type.id] || 0;
    const text = `Predáš za ${type.sell} · rastie ${type.grow} s · máš ${owned}`;
    return row(sprites.packets[type.id], type.name, text, button(`seed:${type.id}:1`, '1×', type.seed, state) + button(`seed:${type.id}:5`, '5×', type.seed * 5, state));
  }

  function suppliesHtml(state) {
    const potCost = Shop.potPrice(state);
    const pot = row(sprites.icons.pot, 'Kvetináč', `Každý ďalší je o trochu drahší · máš ${state.inventory.pot}`, button('pot', 'Kúpiť', potCost, state));
    const rest = cfg.supplies.map((s) => row(sprites.icons[s.id === 'food' ? 'food' : 'bag'], s.name, `${s.desc} · máš ${state.inventory[s.id]}`, button(`supply:${s.id}`, 'Kúpiť', s.price, state)));
    return [pot, ...rest].join('');
  }

  function animalRow(state, type) {
    const owned = Shop.ownsAnimal(state, type.id);
    const action = owned ? '<span class="owned">Už býva u teba</span>' : button(`animal:${type.id}`, 'Adoptovať', type.price, state);
    return row(sprites.animals[type.id].right, type.name, type.help, action);
  }

  const TABS = {
    seeds: { label: 'Semienka', html: (s) => Plants.types.map((t, i) => seedRow(s, t, i)).join('') },
    supplies: { label: 'Potreby', html: suppliesHtml },
    animals: { label: 'Zvieratká', html: (s) => Animals.types.map((t) => animalRow(s, t)).join('') },
  };

  function render() {
    const state = getState();
    $('shop-coins').innerHTML = price(state.coins);
    $('shop-tabs').innerHTML = Object.entries(TABS)
      .map(([id, t]) => `<button data-tab="${id}" aria-pressed="${id === tab}" class="${id === tab ? 'on' : ''}">${t.label}</button>`).join('');
    $('shop-list').innerHTML = TABS[tab].html(state);
  }

  const PURCHASES = {
    seed: (state, id, count) => Shop.buySeeds(state, id, Number(count)),
    pot: (state) => Shop.buyPot(state),
    supply: (state, id) => Shop.buySupply(state, id),
    animal: (state, id) => Shop.buyAnimal(state, id),
  };

  function buy(action) {
    const [kind, ...args] = action.split(':');
    const result = PURCHASES[kind](getState(), ...args);
    if (!result.ok) Sound.play('nope');
    $('shop-msg').textContent = result.msg || '';
    render();
    onChange();
  }

  function init(stateGetter, changed) {
    getState = stateGetter;
    onChange = changed;
    $('shop-close').addEventListener('click', close);
    $('shop').addEventListener('click', (e) => {
      if (e.target.id === 'shop') return close();
      const tabBtn = e.target.closest('[data-tab]');
      const buyBtn = e.target.closest('[data-buy]');
      if (tabBtn) { tab = tabBtn.dataset.tab; render(); }
      if (buyBtn) buy(buyBtn.dataset.buy);
    });
  }

  function open() {
    $('shop-msg').textContent = '';
    render();
    $('shop').hidden = false;
    $('shop-close').focus();
  }

  function close() { $('shop').hidden = true; }
  const isOpen = () => !$('shop').hidden;

  return { init, open, close, isOpen };
})();
