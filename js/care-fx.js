// Spätná väzba pri starostlivosti o zvieratko – rovnaká od hráčky aj z kŕmidla či napájadla.
// Srdiečko patrí len hladkaniu, aby bolo jasné, že lásku pridáva iba ono.
Comfy.CareFX = (() => {
  const { FX, Sound, iso } = Comfy;

  const EFFECTS = {
    love: (p) => { FX.icon(p.x - 4, p.y - 20, 'heart'); Sound.play('pet'); },
    hunger: (p) => { FX.icon(p.x - 4, p.y - 20, 'food'); FX.burst(p.x, p.y - 4, '#b07a4e', 6); Sound.play('munch'); },
    thirst: (p) => { FX.burst(p.x, p.y - 6, '#7fc8f8', 8); Sound.play('water'); },
  };

  function show(animal, need) {
    EFFECTS[need](iso.toScreen(animal.x, animal.y));
  }

  return { show };
})();
