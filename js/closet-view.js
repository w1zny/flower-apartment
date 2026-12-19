// Okno skrine: prezliekanie a prefarbovanie postavičky.
Comfy.ClosetView = (() => {
  const { WardrobeView, Sound } = Comfy;
  const $ = (id) => document.getElementById(id);
  let getState = null;
  let onChange = null;

  function render() {
    $('closet-body').innerHTML = WardrobeView.closetHtml(getState());
  }

  function act(action) {
    const [kind, ...args] = action.split(':');
    const result = WardrobeView.closetActions[kind](getState(), ...args);
    if (!result.ok) Sound.play('nope');
    onChange();
    render();
  }

  function init(stateGetter, changed) {
    getState = stateGetter;
    onChange = changed;
    $('closet-close').addEventListener('click', close);
    $('closet').addEventListener('click', (e) => {
      if (e.target.id === 'closet') return close();
      const btn = e.target.closest('[data-act]');
      if (btn) act(btn.dataset.act);
    });
  }

  function open() {
    render();
    $('closet').hidden = false;
    $('closet-close').focus();
  }

  function close() { $('closet').hidden = true; }
  const isOpen = () => !$('closet').hidden;

  return { init, open, close, isOpen };
})();
