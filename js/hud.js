// HTML rozhranie okolo hry: mince, nástroje, info o cieli, hlášky a úvodné okno.
Comfy.HUD = (() => {
  const { Actions, Plants, Animals, sprites } = Comfy;
  const $ = (id) => document.getElementById(id);
  const cache = {};
  let toastTimer = null;
  let resetArmed = false;

  // Prepíše HTML iba vtedy, keď sa naozaj zmenilo.
  function setHtml(id, html) {
    if (cache[id] === html) return;
    cache[id] = html;
    $(id).innerHTML = html;
  }

  function init(h) {
    $('coin-icon').src = sprites.url(sprites.icons.coin);
    $('shop-btn').addEventListener('click', h.openShop);
    $('help-btn').addEventListener('click', showIntro);
    $('sound-btn').addEventListener('click', h.toggleSound);
    $('intro-start').addEventListener('click', () => { hideIntro(); h.introDone(); });
    $('reset-btn').addEventListener('click', () => onReset(h));
    $('hotbar').addEventListener('click', (e) => {
      const slot = e.target.closest('[data-tool]');
      if (slot) h.selectTool(slot.dataset.tool);
    });
  }

  // ---------- Nástroje ----------
  function slotHtml(state, tool, index) {
    const isSeed = tool.id === 'seed';
    const icon = isSeed ? sprites.packets[state.seed] : sprites.icons[tool.icon];
    const label = isSeed ? Plants.byId(state.seed).name : tool.name;
    const active = state.tool === tool.id;
    const count = tool.stock ? `<span class="count">${tool.stock(state)}</span>` : '';
    return `<button class="slot${active ? ' on' : ''}" data-tool="${tool.id}" aria-pressed="${active}" title="${tool.hint}">
      <span class="key">${index + 1}</span><img src="${sprites.url(icon)}" alt=""><span class="name">${label}</span>${count}</button>`;
  }

  // ---------- Info panel ----------
  const meter = (label, value, color) =>
    `<div class="meter"><span>${label}</span><b><i style="width:${Math.round(value)}%;background:${color}"></i></b></div>`;

  function describePlant(pot) {
    const plant = pot.plant;
    const type = Plants.byId(plant.type);
    if (Plants.isReady(plant)) return { title: `${type.name} – dozretá!`, text: `Klikni na ňu hocijakým nástrojom a predáš ju za ${type.sell} mincí.` };
    const status = plant.water <= 0 ? 'Je smädná, nerastie!' : plant.nutrients <= 0 ? 'Bez hnojiva rastie pomaly.' : 'Darí sa jej.';
    return {
      title: `${type.name} · ${Math.floor(plant.progress * 100)} %`,
      text: status,
      meters: meter('Voda', plant.water, '#5ab4f0') + meter('Hnojivo', plant.nutrients, '#9bd88f') + meter('Rast', plant.progress * 100, '#ff8fab'),
    };
  }

  function describeAnimal(a) {
    const type = Animals.byId(a.type);
    const status = Animals.isHappy(a) ? type.help : 'Je hladné alebo smädné – teraz nepomáha.';
    return { title: type.name, text: status, meters: meter('Jedlo', a.hunger, '#f2a65a') + meter('Voda', a.thirst, '#5ab4f0') };
  }

  function describe(state, target) {
    const tool = Actions.TOOLS.find((t) => t.id === state.tool);
    if (!target || target.kind === 'floor') return { title: `Nástroj: ${tool.id === 'seed' ? Plants.byId(state.seed).name : tool.name}`, text: tool.hint };
    if (target.kind === 'animal') return describeAnimal(target.animal);
    if (target.kind === 'furniture') return { title: target.furniture.name, text: `${target.furniture.hint}.` };
    if (!target.pot.plant) return { title: 'Prázdny kvetináč', text: 'Vyber Semienko (6) a zasaď niečo pekné.' };
    return describePlant(target.pot);
  }

  function refresh(state, target) {
    $('coins').textContent = state.coins.toLocaleString('sk-SK');
    $('sound-btn').textContent = state.settings.muted ? 'Zvuk: vyp' : 'Zvuk: zap';
    setHtml('hotbar', Actions.TOOLS.map((t, i) => slotHtml(state, t, i)).join(''));
    const info = describe(state, target);
    const meters = info.meters ? `<div class="meters">${info.meters}</div>` : '';
    setHtml('info', `<strong>${info.title}</strong><p>${info.text}</p>${meters}`);
  }

  // ---------- Hlášky a okná ----------
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function showIntro() { $('intro').hidden = false; $('intro-start').focus(); }
  function hideIntro() { $('intro').hidden = true; resetArmed = false; $('reset-btn').textContent = 'Začať odznova'; }
  const isIntroOpen = () => !$('intro').hidden;

  function onReset(h) {
    if (!resetArmed) {
      resetArmed = true;
      $('reset-btn').textContent = 'Naozaj? Klikni ešte raz';
      return;
    }
    hideIntro();
    h.reset();
  }

  return { init, refresh, toast, showIntro, hideIntro, isIntroOpen };
})();
