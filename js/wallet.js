// Mince: jediné miesto, kde sa za niečo platí.
Comfy.Wallet = (() => {
  function pay(state, price) {
    if (state.coins < price) return false;
    state.coins -= price;
    Comfy.Sound.play('buy');
    return true;
  }

  return { pay };
})();
