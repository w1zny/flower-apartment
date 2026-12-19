// Postavička poskladaná z vrstiev (telo, spodok, vršok, vlasy, doplnok) podľa vzhľadu v šatníku.
// Mriežka 12×19: riadky 0–1 doplnky nad hlavou, 2–10 hlava, 11–14 trup, 15–18 nohy.
Comfy.Avatar = (() => {
  const { compile, createCanvas } = Comfy.pixel;
  const { palettes } = Comfy.config.wardrobe;
  const WIDTH = 12;
  const HEIGHT = 19;
  const L = (at, rows) => ({ at, rows });

  // ---------- Telo ----------
  const FACE = L(2, ['....ssss....', '...ssssss...', '..ssssssss..', '.ssssssssss.', '.ssssssssss.', '.sssessesss.', '.ssbssssbss.', '..sssmmsss..', '....SssS....']);
  const NAPE = L(2, ['....ssss....', '...ssssss...', '..ssssssss..', '.ssssssssss.', '.ssssssssss.', '.ssssssssss.', '.ssssssssss.', '..ssssssss..', '....SSSS....']);
  const TORSO = L(11, ['..ssssssss..', '.ssssssssss.', '.ssssssssss.', '.s.ssssss.s.']);
  const LEGS = [
    L(15, ['...ssssss...', '...ss..ss...', '...ss..ss...', '...oo..oo...']),
    L(15, ['...ssssss...', '...ss..ss...', '..ss....ss..', '..oo....oo..']),
  ];

  // ---------- Oblečenie (back chýba = rovnaké ako spredu) ----------
  const TOPS = {
    tee: { front: [L(11, ['..tttttttt..', '.ttTttttTtt.', '.stTttttTts.', '.s.tttttt.s.'])], back: [L(11, ['..tttttttt..', '.tttttttttt.', '.sttTttTtts.', '.s.tttttt.s.'])] },
    striped: { front: [L(11, ['..tttttttt..', '.ttwwwwwwtt.', '.stttttttts.', '.s.wwwwww.s.'])] },
    sweater: { front: [L(11, ['..tttttttt..', '.tTttttttTt.', '.tTttttttTt.', '.s.TTTTTT.s.'])] },
    hoodie: { front: [L(10, ['...TTTTTT...', '.tTttttttTt.', '.tttwttwttt.', '.ttTTTTTTtt.', '.s.tttttt.s.'])], back: [L(10, ['..TTTTTTTT..', '.tTTTTTTTTt.', '.tttTTTTttt.', '.tttttttttt.', '.s.tttttt.s.'])] },
    dress: { front: [L(11, ['..tttttttt..', '.ttTttttTtt.', '.stttTTttts.', '.s.tttttt.s.', '..tttttttt..', '.tTtTttTtTt.'])] },
  };

  const BOTTOMS = {
    jeans: { frames: [[L(15, ['...pppppp...', '...pPppPp...', '...pp..pp...'])], [L(15, ['...pppppp...', '...pPppPp...', '..pp....pp..'])]] },
    shorts: { frames: [[L(15, ['...pppppp...', '...pP..Pp...'])]] },
    skirt: { frames: [[L(15, ['...pppppp...', '..pPpppPpp..'])]] },
    maxi: { frames: [[L(15, ['...pppppp...', '..pppPpppp..', '..pPpppPpp..'])]] },
  };

  const HAIR_CAP = L(2, ['....hhhh....', '...hHHhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.']);
  const BACK_OF_HEAD = L(6, ['.hhhHhhhhhh.', '.hhhhhhhHhh.', '.hhhhhhhhhh.', '..hhhhhhhh..']);
  const BOB_SIDES = L(6, ['.hh......hh.', '.h........h.', '.h........h.', '..h......h..']);
  const BUNS = L(0, ['.hh......hh.', '.hHh....hHh.']);
  const HAIR = {
    bob: { front: [HAIR_CAP, BOB_SIDES], back: [HAIR_CAP, BACK_OF_HEAD] },
    short: { front: [HAIR_CAP, L(6, ['.hh......hh.', '.h........h.'])], back: [HAIR_CAP, L(6, ['.hhhHhhhhhh.', '.hhhhhhhhhh.', '..hhhhhhhh..'])] },
    long: {
      front: [HAIR_CAP, L(6, ['hhh......hhh', 'hh........hh', 'hh........hh', 'hhh......hhh', 'hh........hh', 'hh........hh', '.h........h.'])],
      back: [HAIR_CAP, L(6, ['hhhhHhhhhhhh', 'hhhhhhhhHhhh', 'hhhhhhhhhhhh', 'hhhhhhhhhhhh', 'hhhHhhhhhhhh', '.hhhhhhhhhh.', '..hhhhhhhh..'])],
    },
    buns: { front: [BUNS, HAIR_CAP, BOB_SIDES], back: [BUNS, HAIR_CAP, BACK_OF_HEAD] },
    pigtails: {
      front: [HAIR_CAP, BOB_SIDES, L(9, ['h.h......h.h', 'h..........h', 'hH........Hh', '.h........h.'])],
      back: [HAIR_CAP, BACK_OF_HEAD, L(9, ['h.hhhhhhhh.h', 'h..........h', 'hH........Hh', '.h........h.'])],
    },
  };

  const ACCESSORIES = {
    none: { front: [] },
    bow: { front: [L(1, ['......aa.aa.', '.......aAa..', '......a...a.'])] },
    glasses: { front: [L(6, ['..aaaaaaaa..', '...a.aa.a...'])], back: [] },
    beanie: { front: [L(0, ['.....ww.....', '....aaaa....', '...aaaaaa...', '..aaaaaaaa..', '.AAAAAAAAAA.'])] },
    cap: { front: [L(2, ['....aaaa....', '...aawaaa...', '..aaaaaaaa..', 'AAAAAAAAAA..'])], back: [L(2, ['....aaaa....', '...aaaaaa...', '..aaaaaaaa..', '.aaaAAAAaaa.'])] },
    crown: { front: [L(3, ['..a...y..a..', '.gaggyggagg.'])] },
  };

  const FIXED_COLORS = { e: '#3b2630', b: '#ff9aa8', m: '#d96a7a', o: '#4a3030', w: '#fffaf4', y: '#ffd23f', g: '#6cc66b' };

  // ---------- Skladanie ----------
  const sideOf = (part, view) => part[view] || part.front;
  const legsOf = (part, step) => part.frames[step] || part.frames[0];

  function layersFor(look, view, step) {
    return [
      view === 'front' ? FACE : NAPE, TORSO, LEGS[step],
      ...legsOf(BOTTOMS[look.bottom.item], step),
      ...sideOf(TOPS[look.top.item], view),
      ...sideOf(HAIR[look.hair.item], view),
      ...sideOf(ACCESSORIES[look.accessory.item], view),
    ];
  }

  function stack(layers) {
    const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('.'));
    for (const { at, rows } of layers) {
      rows.forEach((row, dy) => [...row].forEach((ch, x) => { if (ch !== '.') grid[at + dy][x] = ch; }));
    }
    return grid.map((row) => row.join(''));
  }

  function paletteFor(look) {
    const pair = (name, i) => palettes[name][i];
    const [s, S] = pair('skin', look.skin);
    const [h, H] = pair('hair', look.hair.color);
    const [t, T] = pair('cloth', look.top.color);
    const [p, P] = pair('cloth', look.bottom.color);
    const [a, A] = pair('cloth', look.accessory.color);
    return { ...FIXED_COLORS, s, S, h, H, t, T, p, P, a, A };
  }

  // Každý vzhľad sa zostaví iba raz (rovnaký canvas → aj data URL sa dá cachovať).
  function memo(build) {
    const cache = new Map();
    return (look) => {
      const key = JSON.stringify(look);
      if (!cache.has(key)) cache.set(key, build(look));
      return cache.get(key);
    };
  }

  // { front: [krok0, krok1], back: [krok0, krok1] }
  const frames = memo((look) => {
    const palette = paletteFor(look);
    const build = (view) => [0, 1].map((step) => compile(stack(layersFor(look, view, step)), palette));
    return { front: build('front'), back: build('back') };
  });

  // Náhľad do šatníka: spredu a zozadu vedľa seba.
  const portrait = memo((look) => {
    const { front, back } = frames(look);
    const c = createCanvas(WIDTH * 2 + 4, HEIGHT);
    const g = c.getContext('2d');
    g.drawImage(front[0], 0, 0);
    g.drawImage(back[0], WIDTH + 4, 0);
    return c;
  });

  return { frames, portrait };
})();
