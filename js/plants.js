// Model rastlinky: rast, voda, živiny. Žiadne kreslenie ani UI.
Comfy.Plants = (() => {
  const types = Comfy.config.plants;
  const balance = Comfy.config.balance;

  const byId = (id) => types.find((t) => t.id === id);
  const indexOf = (id) => types.findIndex((t) => t.id === id);

  function create(typeId) {
    return { type: typeId, progress: 0, water: balance.plantedWater, nutrients: 0 };
  }

  const isReady = (plant) => plant.progress >= 1;
  const stage = (plant) => (isReady(plant) ? 4 : Math.min(3, Math.floor(plant.progress * 4)));

  function growthFactor(plant) {
    if (plant.water <= 0) return 0;
    return plant.nutrients > 0 ? 1 : balance.unfertilizedGrowth;
  }

  function update(plant, dt, boost) {
    if (isReady(plant)) return;
    const rate = (growthFactor(plant) * boost) / byId(plant.type).grow;
    plant.progress = Math.min(1, plant.progress + rate * dt);
    plant.water = Math.max(0, plant.water - balance.waterDecay * dt);
    plant.nutrients = Math.max(0, plant.nutrients - balance.nutrientDecay * dt);
  }

  // Čo rastlinka práve najviac potrebuje (pre ikonku nad ňou).
  function need(plant) {
    if (isReady(plant)) return 'ready';
    if (plant.water < balance.needThreshold) return 'water';
    if (plant.nutrients <= 0) return 'fertilize';
    return null;
  }

  return { types, byId, indexOf, create, isReady, stage, update, need };
})();
