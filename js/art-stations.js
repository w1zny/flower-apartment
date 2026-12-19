// Kŕmidlo a napájadlo – kreslené každú snímku, lebo ukazujú, koľko je v nich krmiva a vody.
Comfy.StationArt = (() => {
  const { fillPoly } = Comfy.pixel;
  const { P, box } = Comfy.ArtKit;

  const BODY = { top: '#fff3e4', left: '#f3dcc8', right: '#e0c4ad' };
  const PINK = { top: '#ffb3c6', left: '#f59ab2', right: '#e07f99' };
  const GLASS = { top: '#e8f6ff', left: '#cfe9f8', right: '#b5d9ee' };
  const KIBBLE = { top: '#c08a5e', left: '#a26c48', right: '#835535' };

  function drawFeeder(g, { x, y }, fill) {
    box(g, { x: x + 0.15, y: y + 0.45, w: 0.7, d: 0.45, h: 3 }, PINK);
    if (fill > 0) box(g, { x: x + 0.25, y: y + 0.55, w: 0.5, d: 0.25, h: 0.5, z: 3 }, KIBBLE);
    box(g, { x: x + 0.25, y: y + 0.1, w: 0.5, d: 0.35, h: 4 }, BODY);
    box(g, { x: x + 0.28, y: y + 0.12, w: 0.44, d: 0.3, h: 9, z: 4 }, GLASS);
    if (fill > 0) box(g, { x: x + 0.3, y: y + 0.14, w: 0.4, d: 0.26, h: Math.max(1, 8 * fill), z: 4 }, KIBBLE);
    box(g, { x: x + 0.25, y: y + 0.1, w: 0.5, d: 0.35, h: 1.5, z: 13 }, PINK);
  }

  function drawFountain(g, { x, y }, time) {
    box(g, { x: x + 0.1, y: y + 0.2, w: 0.8, d: 0.7, h: 4 }, BODY);
    fillPoly(g, [P(x + 0.2, y + 0.3, 4), P(x + 0.8, y + 0.3, 4), P(x + 0.8, y + 0.8, 4), P(x + 0.2, y + 0.8, 4)], '#7fc8f8');
    box(g, { x: x + 0.42, y: y + 0.45, w: 0.16, d: 0.16, h: 5, z: 4 }, PINK);
    const drop = P(x + 0.5, y + 0.53, 9 + ((time * 6) % 3));
    g.fillStyle = '#d4f0ff';
    g.fillRect(Math.round(drop.x), Math.round(drop.y), 1, 2);
  }

  // fill: 0–1 (len kŕmidlo), time: na animáciu kvapky
  function draw(g, station, fill, time) {
    if (station.id === 'feeder') drawFeeder(g, station, fill);
    else drawFountain(g, station, time);
  }

  return { draw };
})();
