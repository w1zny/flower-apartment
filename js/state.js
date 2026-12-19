// Vytvorenie herného stavu (nová hra alebo z uloženej pozície) a jeho serializácia.
Comfy.State = (() => {
  const { Player, Plants, Animals } = Comfy;

  function fresh() {
    const s = Comfy.config.start;
    return {
      coins: s.coins,
      inventory: { ...s.inventory, seeds: { ...s.inventory.seeds } },
      pots: s.pots.map((p) => ({ x: p.x, y: p.y, plant: null })),
      animals: [],
      player: { ...s.player },
      harvested: {},
      tool: 'hand',
      seed: 'basil',
      settings: { muted: false, introSeen: false },
    };
  }

  const knownPlant = (plant) => !plant || Plants.byId(plant.type);

  // Zlúči uložené dáta s predvolenými, aby staršie uloženia stále fungovali.
  function create(saved) {
    const base = fresh();
    const data = saved ? { ...base, ...saved } : base;
    return {
      coins: Number(data.coins) || 0,
      inventory: { ...base.inventory, ...data.inventory, seeds: { ...data.inventory?.seeds } },
      pots: (data.pots || []).filter((p) => knownPlant(p.plant)),
      animals: (data.animals || []).filter((a) => Animals.byId(a.type)).map((a) => ({ ...Animals.create(a.type, { x: Math.floor(a.x), y: Math.floor(a.y) }), hunger: a.hunger, thirst: a.thirst })),
      player: Player.create(data.player || base.player),
      harvested: { ...data.harvested },
      tool: data.tool || 'hand',
      seed: data.seed || 'basil',
      settings: { ...base.settings, ...data.settings },
    };
  }

  function serialize(state) {
    return {
      coins: state.coins,
      inventory: state.inventory,
      pots: state.pots,
      animals: state.animals.map(({ type, x, y, hunger, thirst }) => ({ type, x, y, hunger, thirst })),
      player: { x: state.player.x, y: state.player.y },
      harvested: state.harvested,
      tool: state.tool,
      seed: state.seed,
      settings: state.settings,
    };
  }

  return { create, serialize };
})();
