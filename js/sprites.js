// Pixel art: ASCII mapy + palety, zostavené do canvasov pri štarte.
Comfy.sprites = (() => {
  const { compile, flip } = Comfy.pixel;

  // ---------- Postavička ----------
  const PLAYER_PALETTE = {
    h: '#7a4330', H: '#a0603f', s: '#ffd9b8', S: '#f0b894', e: '#3b2630', b: '#ff9aa8', m: '#d96a7a',
    t: '#ff8fab', T: '#e86f90', p: '#6a7bd0', P: '#4f5fae', o: '#4a3030',
  };
  const HEAD_FRONT = [
    '....hhhh....', '...hHHhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.', '.hhsssssshh.',
    '.hssessessh.', '.hsbssssbsh.', '..hssmmssh..', '....SssS....',
  ];
  const HEAD_BACK = [
    '....hhhh....', '...hHHhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.', '.hhhHhhhhhh.',
    '.hhhhhhhHhh.', '.hhhhhhhhhh.', '..hhhhhhhh..', '....SSSS....',
  ];
  const BODY_FRONT = ['..tttttttt..', '.ttTttttTtt.', '.stTttttTts.', '.s.tttttt.s.'];
  const BODY_BACK = ['..tttttttt..', '.tttttttttt.', '.sttTttTtts.', '.s.tttttt.s.'];
  const LEGS = [
    ['...pppppp...', '...pPppPp...', '...pp..pp...', '...oo..oo...'],
    ['...pppppp...', '...pPppPp...', '..pp....pp..', '..oo....oo..'],
  ];

  function buildPlayer() {
    const frames = (head, body) => LEGS.map((legs) => compile([...head, ...body, ...legs], PLAYER_PALETTE));
    return { front: frames(HEAD_FRONT, BODY_FRONT), back: frames(HEAD_BACK, BODY_BACK) };
  }

  // ---------- Kvetináč a rastlinky ----------
  const POT = [
    '..llllllllll..', '.rddddddddddr.', '.rrddddddddrr.', '..rlrrrrrrRr..',
    '..rlrrrrrrRr..', '..rlrrrrrrRr..', '...rlrrrrRr...', '...RRRRRRRR...',
  ];
  const POT_PALETTE = { l: '#f0a070', r: '#d9774a', R: '#a9532f', d: '#5a3a2a' };

  const PLANT_BASE = { g: '#6cc66b', G: '#3f8f4e', n: '#4f9a4a', k: '#a0703a' };
  const SEED = ['......kk......'];
  const SPROUT = ['....gg..gg....', '.....gGGg.....', '......nn......'];
  const YOUNG = ['......gg......', '.....gGGg.....', '..ggg.nn.ggg..', '...gGGnnGGg...', '......nn......'];
  const LEAF_BASE = ['......nn......', '..ggg.nn.ggg..', '.gGGgnnnngGGg.', '..gg..nn..gg..', '......nn......'];
  const BUD = ['......ff......', '.....fFFf.....', ...LEAF_BASE];
  const HERB = [
    '.....CgC......', '...gCgggCg....', '..gggGgGggg...', '.gCgGgggGgCg..',
    '..ggGgngGgg...', '...gg.nn.gg...', '......nn......',
  ];
  const HEADS = {
    daisy: ['.....F..F.....', '...F.FFFF.F...', '....FFCCFF....', '...FFCCCCFF...', '....FFCCFF....', '...F.FFFF.F...', '.....F..F.....'],
    tulip: ['....F.FF.F....', '....FFFFFF....', '....FfFFfF....', '....FFFFFF....', '.....fFFf.....'],
    spike: ['......FF......', '..F..FfFF..F..', '.FfF.FFfF.FfF.', '.FFF.FfFF.FFF.', '.FfF.FFfF.FfF.', '..n...nn...n..', '...n..nn..n...'],
    big: ['....FFFFFF....', '..FFFFFFFFFF..', '.FFFfCCCCfFFF.', '.FFfCCCCCCfFF.', '.FFfCCCCCCfFF.', '.FFFfCCCCfFFF.', '..FFFFFFFFFF..', '....FFFFFF....'],
    rose: ['.....FFFF.....', '....FfFFfF....', '...FFfCCfFF...', '...FfCffCfF...', '....FFffFF....', '.....FFFF.....'],
    orchid: ['...FF....FF...', '..FFFF..FFFF..', '..FFfFCCFfFF..', '...FFCffCFF...', '....FffffF....', '.....F..F.....'],
    star: ['......FF......', '...F..FF..F...', '....FfCCfF....', '.FFFFCCCCFFFF.', '....FfCCfF....', '...F..FF..F...', '......FF......'],
  };

  function plantPalette(type) {
    return { ...PLANT_BASE, F: type.colors.petal, f: type.colors.dark, C: type.colors.center };
  }

  function buildPlantStages(type) {
    const bloom = type.shape === 'herb' ? HERB : [...HEADS[type.shape], ...LEAF_BASE];
    const palette = plantPalette(type);
    return [SEED, SPROUT, YOUNG, BUD, bloom].map((rows) => compile(rows, palette));
  }

  // ---------- Zvieratká (spredu) ----------
  const ANIMALS = {
    frog: {
      rows: ['..GG....GG..', '.GwwG..GwwG.', '.GwkGggGkwG.', 'gggggggggggg', 'ggmggggggmgg', '.ggmmmmmmgg.', '.ggbbbbbbgg.', 'gg.gggggg.gg', 'GG........GG'],
      palette: { g: '#7ed37a', G: '#4c9a52', w: '#ffffff', k: '#2b1d1d', m: '#3a7a40', b: '#e8f5b0' },
    },
    bunny: {
      rows: ['..ww....ww..', '..wp....pw..', '..wp....pw..', '..wp....pw..', '..ww....ww..', '..wwwwwwww..', '.wwwwwwwwww.', '.wwkwwwwkww.', '.wpwwnnwwpw.', '..wwwwwwww..', '.WwwwwwwwwW.', '.WwwwwwwwwW.', '..WW....WW..'],
      palette: { w: '#fff5f0', W: '#e3cfc8', p: '#ffb3c1', k: '#2b1d1d', n: '#ff7a95' },
    },
    cat: {
      rows: ['.O........O.', '.oO......Oo.', '.oooooooooo.', '.oOoooooOoo.', '.okgoooogko.', '.ooowppwooo.', '..owwwwwwo..', '..oooooooo..', '.oOoooooOoo.', '.ooowwwwooo.', '.oooooooooO.', '..ww....ww..'],
      palette: { o: '#f2a65a', O: '#c97b38', w: '#fff5ea', k: '#2b1d1d', g: '#6ec26a', p: '#ff8fa0' },
    },
    dog: {
      rows: ['BB.bbbbbb.BB', 'BBbbbbbbbbBB', 'BBbkbbbbkbBB', 'BB.bccccb.BB', '.B.ccnncc.B.', '...cctcc....', '..bbbbbbbb..', '.bbbccccbbb.', '.bbbccccbbb.', '.bbbbbbbbbb.', '..cc....cc..'],
      palette: { b: '#b9845a', B: '#7a4e2e', c: '#f3dcb8', k: '#2b1d1d', n: '#2b1d1d', t: '#ff7a95' },
    },
  };

  // ---------- Ikony 8×8 ----------
  const ICONS = {
    drop: { rows: ['...b....', '..bbb...', '..bbb...', '.bwbbb..', '.bwbbbB.', '.bbbbbB.', '..bBBB..'], palette: { b: '#5ab4f0', B: '#2f7fc4', w: '#d4f0ff' } },
    heart: { rows: ['.rr.rr..', 'rwrrrrr.', 'rrrrrrR.', 'rrrrrrR.', '.rrrrR..', '..rrR...', '...R....'], palette: { r: '#ff5a7a', R: '#d93a5a', w: '#ffd0da' } },
    coin: { rows: ['..YYYY..', '.YyyyyY.', 'YywyyyyY', 'YyyYYyyY', 'YyyYYyyY', 'YyyyyyyY', '.YyyyyY.', '..YYYY..'], palette: { y: '#ffd23f', Y: '#d99a1e', w: '#fff3b0' } },
    bag: { rows: ['..KKKK..', '..kkkk..', '.kkggkk.', '.kgGgkk.', '.kkgGkk.', '.kkkkkk.', '.KKKKKK.'], palette: { k: '#d9b47a', K: '#9c7a44', g: '#6cc66b', G: '#3f8f4e' } },
    food: { rows: ['........', '..f.ff..', '.ffffff.', 'bbbbbbbb', 'BbbbbbbB', '.BbbbbB.', '..BBBB..'], palette: { f: '#b07a4e', b: '#7fb8e6', B: '#4f86b8' } },
    hand: { rows: ['..s.s...', '..s.s.s.', 's.sssss.', 'sssssss.', '.ssssSs.', '.sssSs..', '..SSS...'], palette: { s: '#ffd9b8', S: '#e0a47c' } },
    can: { rows: ['..CC....', '.C..C...', '..cccc.c', '.Ccccccc', '.Cccccc.', '.Cccccc.', '..CCCC..'], palette: { c: '#7fb8e6', C: '#4f86b8' } },
    pot: { rows: ['........', 'llllllll', '.rddddr.', '.rlrrRr.', '.rlrrRr.', '..rrRr..', '..RRRR..'], palette: POT_PALETTE },
    sparkle: { rows: ['...y...', '...y...', '..yWy..', 'yyWWWyy', '..yWy..', '...y...', '...y...'], palette: { y: '#ffd23f', W: '#fffbe0' } },
  };
  const PACKET = ['.PPPPPP.', '.pppppp.', '.ppFFpp.', '.pFCCFp.', '.ppFFpp.', '.ppgppp.', '.pppppp.', '.PPPPPP.'];

  const built = {};
  const urlCache = new Map();

  function build() {
    const cfg = Comfy.config;
    built.player = buildPlayer();
    built.pot = compile(POT, POT_PALETTE);
    built.plants = Object.fromEntries(cfg.plants.map((t) => [t.id, buildPlantStages(t)]));
    built.packets = Object.fromEntries(cfg.plants.map((t) => [
      t.id, compile(PACKET, { P: '#e0c79a', p: '#fff1d6', g: '#6cc66b', F: t.colors.petal === '#fffaf2' ? '#f0c6d2' : t.colors.petal, C: t.colors.center }),
    ]));
    built.animals = Object.fromEntries(Object.entries(ANIMALS).map(([id, a]) => {
      const img = compile(a.rows, a.palette);
      return [id, { right: img, left: flip(img) }];
    }));
    built.icons = Object.fromEntries(Object.entries(ICONS).map(([id, i]) => [id, compile(i.rows, i.palette)]));
  }

  // Data URL pre HTML (hotbar, obchod) – cache, aby sa negeneroval stále dookola.
  function url(canvas) {
    if (!urlCache.has(canvas)) urlCache.set(canvas, canvas.toDataURL());
    return urlCache.get(canvas);
  }

  return Object.assign(built, { build, url });
})();
