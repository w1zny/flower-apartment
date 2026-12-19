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
    loveDecay: 100 / 260, // bez hladkania zvieratko smutnie a prestane pomáhať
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

  // Každé ďalšie zvieratko rovnakého druhu je o animalPriceStep drahšie; v byte ich môže byť najviac maxAnimals.
  animalPriceStep: 0.5,
  maxAnimals: 10,
  animals: [
    { id: 'frog', name: 'Žabka', price: 150, ability: 'water', help: 'Polieva smädné rastlinky' },
    { id: 'bunny', name: 'Zajko', price: 450, ability: 'fertilize', help: 'Hnojí rastlinky (zadarmo!)' },
    { id: 'cat', name: 'Mačka', price: 1000, ability: 'aura', help: 'Pradie a všetko rastie o 30 % rýchlejšie' },
    { id: 'dog', name: 'Psík', price: 2000, ability: 'harvest', help: 'Zbiera a predáva dozreté kvety' },
  ],

  // Automatické pomôcky pre zvieratká. Stoja pri stene pod obrázkom a zvieratká si k nim chodia sami.
  stations: [
    { id: 'feeder', name: 'Automatické kŕmidlo', price: 1500, x: 4, y: 0, w: 1, d: 1, h: 14, serves: 'hunger', capacity: 10,
      desc: 'Hladné zvieratká sa najedia samy. Treba ho dopĺňať krmivom.' },
    { id: 'fountain', name: 'Automatické napájadlo', price: 3000, x: 5, y: 0, w: 1, d: 1, h: 10, serves: 'thirst',
      desc: 'Fontánka s vodou, ktorá nikdy nedôjde.' },
  ],

  // Byt začína schátraný. Každá oprava ho skrášli a kvety sa potom predávajú o repairBonus drahšie.
  repairBonus: 0.04,
  repairs: [
    { id: 'window', name: 'Okno a záclony', price: 80, desc: 'Nové sklo a ružové záclony' },
    { id: 'bed', name: 'Posteľ', price: 200, desc: 'Drevená posteľ s mäkkou perinou' },
    { id: 'rug', name: 'Koberec', price: 400, desc: 'Huňatý ružový koberec' },
    { id: 'kitchen', name: 'Kuchynka', price: 900, desc: 'Nová linka, skrinky a bylinky' },
    { id: 'shelf', name: 'Knižnica', price: 1800, desc: 'Pevné police plné kníh o kvetoch' },
    { id: 'desk', name: 'Pracovný stôl', price: 3500, desc: 'Drevený stôl a nový notebook' },
    { id: 'floor', name: 'Podlaha', price: 7000, desc: 'Lesklé drevené parkety' },
    { id: 'walls', name: 'Steny', price: 14000, desc: 'Pásikavá tapeta a obrázok so srdiečkom' },
  ],

  // `repair` určuje, ktorá oprava kus nábytku vymení; `shabby` je jeho popis pred opravou.
  // Nábytok s `price` v byte nie je, kým si ho hráčka nekúpi.
  furniture: [
    { id: 'desk', kind: 'desk', repair: 'desk', x: 2, y: 0, w: 2, d: 1, h: 28, action: 'shop', name: 'Notebook', hint: 'Tu je obchod',
      shabby: { name: 'Notebook na krabici', hint: 'Starý, ale obchod na ňom funguje' } },
    { id: 'counter', kind: 'counter', repair: 'kitchen', x: 6, y: 0, w: 3, d: 1, h: 20, name: 'Kuchynka', hint: 'Voňa čaju',
      shabby: { name: 'Hrdzavá linka', hint: 'Kvapká z nej voda' } },
    { id: 'shelf', kind: 'shelf', repair: 'shelf', x: 0, y: 1, w: 1, d: 2, h: 46, name: 'Knižnica', hint: 'Plno kníh o kvetoch',
      shabby: { name: 'Krivá polica', hint: 'Drží len silou vôle' } },
    { id: 'bed', kind: 'bed', repair: 'bed', x: 0, y: 6, w: 3, d: 2, h: 14, name: 'Posteľ', hint: 'Mäkučká',
      shabby: { name: 'Matrac na zemi', hint: 'Vŕzga aj bez pružín' } },
    { id: 'closet', kind: 'closet', x: 0, y: 0, w: 2, d: 1, h: 50, price: 600, action: 'closet', name: 'Skriňa', hint: 'Klikni a prezleč sa',
      desc: 'Šatník na oblečenie. Bez neho sa nedá kupovať ani prezliekať.' },
  ],
  rug: { x: 3, y: 3, w: 3, d: 3 },

  start: {
    coins: 25,
    player: { x: 4.5, y: 6.5 },
    inventory: { pot: 1, fertilizer: 3, food: 0, seeds: { basil: 3 } },
    pots: [{ x: 4, y: 3 }],
    look: {
      skin: 0,
      hair: { item: 'bob', color: 0 },
      top: { item: 'tee', color: 0 },
      bottom: { item: 'jeans', color: 5 },
      accessory: { item: 'none', color: 0 },
    },
  },

  // Šatník: kúpené kúsky sa dajú ľubovoľne prefarbiť, farby sú zadarmo.
  wardrobe: {
    slots: [
      { id: 'hair', name: 'Účes', palette: 'hair' },
      { id: 'top', name: 'Vršok', palette: 'cloth' },
      { id: 'bottom', name: 'Spodok', palette: 'cloth' },
      { id: 'accessory', name: 'Doplnok', palette: 'cloth' },
    ],
    items: [
      { id: 'bob', slot: 'hair', name: 'Mikádo', price: 0 },
      { id: 'short', slot: 'hair', name: 'Krátke', price: 60 },
      { id: 'long', slot: 'hair', name: 'Dlhé vlasy', price: 120 },
      { id: 'buns', slot: 'hair', name: 'Dva drdoly', price: 250 },
      { id: 'pigtails', slot: 'hair', name: 'Vrkôčiky', price: 400 },
      { id: 'tee', slot: 'top', name: 'Tričko', price: 0 },
      { id: 'striped', slot: 'top', name: 'Pásikavé tričko', price: 90 },
      { id: 'sweater', slot: 'top', name: 'Sveter', price: 220 },
      { id: 'hoodie', slot: 'top', name: 'Mikina', price: 450 },
      { id: 'dress', slot: 'top', name: 'Šaty', price: 900 },
      { id: 'jeans', slot: 'bottom', name: 'Nohavice', price: 0 },
      { id: 'shorts', slot: 'bottom', name: 'Kraťasy', price: 70 },
      { id: 'skirt', slot: 'bottom', name: 'Sukňa', price: 180 },
      { id: 'maxi', slot: 'bottom', name: 'Dlhá sukňa', price: 600 },
      { id: 'none', slot: 'accessory', name: 'Nič', price: 0 },
      { id: 'bow', slot: 'accessory', name: 'Mašľa', price: 150 },
      { id: 'glasses', slot: 'accessory', name: 'Okuliare', price: 300 },
      { id: 'beanie', slot: 'accessory', name: 'Čiapka', price: 500 },
      { id: 'cap', slot: 'accessory', name: 'Šiltovka', price: 800 },
      { id: 'crown', slot: 'accessory', name: 'Kvetinový venček', price: 2500 },
    ],
    // [svetlá, tmavá] dvojica pre každý odtieň
    palettes: {
      skin: [['#ffd9b8', '#f0b894'], ['#f6c79e', '#e0a477'], ['#d9a070', '#b97f52'], ['#a86b45', '#875233']],
      hair: [['#7a4330', '#a0603f'], ['#3b2a2a', '#5a4040'], ['#e8c070', '#f6dc9a'], ['#c9602e', '#e88a50'], ['#f08cb0', '#ffb8cf'], ['#9a86e0', '#bfb0f5']],
      cloth: [
        ['#ff8fab', '#e86f90'], ['#ee4a5f', '#b8304a'], ['#ffb066', '#e08a3e'], ['#ffd85a', '#e0b030'],
        ['#8fd6a0', '#5fae78'], ['#6a7bd0', '#4f5fae'], ['#8fcff0', '#5ea8d6'], ['#b195f5', '#8a6ad6'],
        ['#fff3e4', '#e0cdb8'], ['#4a3f52', '#332a3a'],
      ],
    },
  },
};
