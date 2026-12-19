// Spoločné HTML kúsky pre okno obchodu (cena, tlačidlo, riadok ponuky).
Comfy.ShopUI = (() => {
  const { sprites } = Comfy;

  const price = (n) => `${n.toLocaleString('sk-SK')} <img class="coin" src="${sprites.url(sprites.icons.coin)}" alt="mincí">`;

  const button = (action, label, cost, state) =>
    `<button class="buy" data-act="${action}" ${state.coins < cost ? 'disabled' : ''}>${label} · ${price(cost)}</button>`;

  function row(icon, title, text, actions) {
    return `<div class="row"><img src="${sprites.url(icon)}" alt=""><div><strong>${title}</strong><p>${text}</p></div><div class="acts">${actions}</div></div>`;
  }

  return { price, button, row };
})();
