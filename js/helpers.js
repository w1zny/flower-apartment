// Čím zvieratká pomáhajú: hľadanie úlohy a jej vykonanie.
Comfy.Helpers = (() => {
  const { Plants, Animals, Room, Garden, FX, iso } = Comfy;
  const threshold = Comfy.config.balance.needThreshold;

  const growing = (pot) => pot.plant && !Plants.isReady(pot.plant);

  // Pre každú schopnosť: ktorý kvetináč potrebuje pomoc a čo s ním urobiť.
  const ABILITIES = {
    water: { needs: (pot) => growing(pot) && pot.plant.water < threshold, act: (state, pot) => Garden.water(pot), icon: 'drop' },
    fertilize: { needs: (pot) => growing(pot) && pot.plant.nutrients < threshold, act: (state, pot) => Garden.fertilize(pot), icon: 'bag' },
    harvest: { needs: (pot) => pot.plant && Plants.isReady(pot.plant), act: (state, pot) => Garden.harvest(state, pot), icon: 'coin' },
  };

  const abilityOf = (animal) => ABILITIES[Animals.byId(animal.type).ability];

  function isReserved(state, animal, pot) {
    return state.animals.some((o) => o !== animal && o.task && o.task.x === pot.x && o.task.y === pot.y);
  }

  function findTask(animal, state) {
    const ability = abilityOf(animal);
    if (!ability) return null;
    const candidates = state.pots.filter((pot) => ability.needs(pot) && !isReserved(state, animal, pot));
    const distance = (pot) => Math.hypot(pot.x + 0.5 - animal.x, pot.y + 0.5 - animal.y);
    const nearest = candidates.sort((a, b) => distance(a) - distance(b))[0];
    return nearest ? { x: nearest.x, y: nearest.y } : null;
  }

  function perform(animal, task, state) {
    const ability = abilityOf(animal);
    const pot = Room.potAt(state, task.x, task.y);
    if (!ability || !pot || !ability.needs(pot)) return;
    ability.act(state, pot);
    const p = iso.toScreen(animal.x, animal.y);
    FX.icon(p.x, p.y - 18, ability.icon);
  }

  return { findTask, perform };
})();
