// Herné dáta a vyváženie. Všetko, čo chceš ladiť (ceny, časy rastu), je tu.
window.Comfy = window.Comfy || {};

Comfy.config = {
  view: { width: 304, height: 228, originX: 152, originY: 82 },
  tile: { halfW: 16, halfH: 8 },
  room: { cols: 9, rows: 9, wallHeight: 72 },
  speeds: { player: 3.2, animal: 1.5 },

  balance: {
    waterDecay: 100 / 75, // za sekundu
    nutrientDecay: 100 / 170,
    unfertilizedGrowth: 0.4, // bez hnojiva rastie rastlinka pomalšie
    catBoost: 1.3,
    hungerDecay: 100 / 300,
    thirstDecay: 100 / 230,
    needThreshold: 35,
    plantedWater: 40,
  },

  potPrice: (owned) => 20 + owned * 15,

  supplies: [
    { id: 'fertilizer', name: 'Hnojivo', desc: 'Vrecko na 5 hnojení', price: 12, amount: 5 },
    { id: 'food', name: 'Krmivo', desc: 'Balíček na 5 misiek', price: 10, amount: 5 },
  ],

  plants: [
    { id: 'basil', name: 'Bazalka', seed: 5, sell: 14, grow: 35, shape: 'herb', colors: { petal: '#8fd67a', dark: '#4f9a4a', center: '#b8ec9a' } },
    { id: 'daisy', name: 'Sedmokráska', seed: 15, sell: 40, grow: 55, shape: 'daisy', colors: { petal: '#fffaf2', dark: '#f0c6d2', center: '#ffcf3f' } },
    { id: 'tulip', name: 'Tulipán', seed: 40, sell: 100, grow: 80, shape: 'tulip', colors: { petal: '#ff6b8a', dark: '#d6406a', center: '#ffd0da' } },
    { id: 'lavender', name: 'Levanduľa', seed: 100, sell: 240, grow: 110, shape: 'spike', colors: { petal: '#b195f5', dark: '#7a5cc9', center: '#e2d6ff' } },
    { id: 'sunflower', name: 'Slnečnica', seed: 240, sell: 560, grow: 150, shape: 'big', colors: { petal: '#ffd23f', dark: '#e8a317', center: '#7a4a1e' } },
    { id: 'rose', name: 'Ruža', seed: 550, sell: 1250, grow: 190, shape: 'rose', colors: { petal: '#ee3e5a', dark: '#a8203a', center: '#ff8fa0' } },
    { id: 'orchid', name: 'Orchidea', seed: 1200, sell: 2700, grow: 240, shape: 'orchid', colors: { petal: '#f7d6ff', dark: '#c77ddb', center: '#9b2fae' } },
    { id: 'moon', name: 'Mesačný kvet', seed: 2800, sell: 6500, grow: 300, shape: 'star', colors: { petal: '#bfe9ff', dark: '#7fb8e6', center: '#fff6b0' } },
  ],

  animals: [
    { id: 'frog', name: 'Žabka', price: 150, ability: 'water', help: 'Polieva smädné rastlinky' },
    { id: 'bunny', name: 'Zajko', price: 450, ability: 'fertilize', help: 'Hnojí rastlinky (zadarmo!)' },
    { id: 'cat', name: 'Mačka', price: 1000, ability: 'aura', help: 'Pradie a všetko rastie o 30 % rýchlejšie' },
    { id: 'dog', name: 'Psík', price: 2000, ability: 'harvest', help: 'Zbiera a predáva dozreté kvety' },
  ],

  furniture: [
    { id: 'desk', kind: 'desk', x: 2, y: 0, w: 2, d: 1, h: 28, action: 'shop', name: 'Notebook', hint: 'Tu je obchod' },
    { id: 'counter', kind: 'counter', x: 6, y: 0, w: 3, d: 1, h: 20, name: 'Kuchynka', hint: 'Voňa čaju' },
    { id: 'shelf', kind: 'shelf', x: 0, y: 1, w: 1, d: 2, h: 46, name: 'Knižnica', hint: 'Plno kníh o kvetoch' },
    { id: 'bed', kind: 'bed', x: 0, y: 6, w: 3, d: 2, h: 14, name: 'Posteľ', hint: 'Mäkučká' },
  ],
  rug: { x: 3, y: 3, w: 3, d: 3 },

  start: {
    coins: 25,
    player: { x: 4.5, y: 6.5 },
    inventory: { pot: 1, fertilizer: 3, food: 0, seeds: { basil: 3 } },
    pots: [{ x: 4, y: 3 }],
  },
};
