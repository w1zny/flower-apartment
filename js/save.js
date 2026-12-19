// Ukladanie do prehliadača + zachovanie hry pri publikovaní novej verzie stránky.
Comfy.Save = (() => {
  const KEY = 'kvetinkovy-byt-v1';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function store(state) {
    try { localStorage.setItem(KEY, JSON.stringify(Comfy.State.serialize(state))); } catch { /* bez úložiska hra beží ďalej */ }
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch { /* nič */ }
  }

  function boot(start) {
    const hot = window.claude?.hot;
    if (hot?.ready) hot.ready(start);
    else start(hot?.data ?? {});
  }

  function watchHot(getState) {
    window.claude?.hot?.snapshot?.(() => Comfy.State.serialize(getState()));
  }

  return { load, store, clear, boot, watchHot };
})();
