# Kvetinkový byt

Útulná izometrická pixelová hra v prehliadači. Staráš sa o rastlinky a zvieratká v malom byte: ukladáš kvetináče, sadíš, polievaš a hnojíš kvety, predávaš ich a za mince si kupuješ drahšie semienka a zvieratká, ktoré ti pomáhajú s pestovaním.

Čisté HTML, CSS a JavaScript – bez knižníc a bez build kroku. Všetka grafika je kreslená kódom (pixel art z ASCII máp).

## Spustenie

Stačí lokálny server v priečinku projektu:

```bash
python3 -m http.server 8765
```

a otvoriť <http://localhost:8765>.

Otvorenie `index.html` priamo zo súboru väčšinou funguje tiež, no niektoré prehliadače (napr. Safari) si potom nepamätajú uloženú hru.

## Ako sa hrá

| Akcia | Myš / dotyk | Klávesnica |
| --- | --- | --- |
| Chôdza | klik na podlahu | WASD / šípky |
| Použiť nástroj | klik na kvetináč, zvieratko, nábytok | E / medzerník |
| Vybrať nástroj | klik na nástroj dole vpravo | 1–6 |
| Zmeniť druh semienka | znova klik na Semienko | Q |
| Obchod | tlačidlo Obchod alebo notebook na stole | O |

- **Rastlinky** potrebujú vodu (bez nej nerastú) a s hnojivom rastú 2,5× rýchlejšie.
- **Dozretý kvet** predáš kliknutím s hocijakým nástrojom.
- **Nové druhy** semienok sa odomknú, keď predáš prvý kvet predošlého druhu (8 druhov, od bazalky po mesačný kvet).
- **Zvieratká** pomáhajú, len keď majú krmivo aj vodu:
  - Žabka polieva smädné rastlinky
  - Zajko hnojí
  - Mačka zrýchľuje rast o 30 %
  - Psík zbiera a predáva dozreté kvety

Hra sa ukladá sama do `localStorage` každých 5 sekúnd a pri zatvorení tabu. Kým je zavretá, čas stojí.

## Štruktúra

```
index.html          kostra stránky a okná (obchod, úvod)
css/style.css       vzhľad rozhrania
js/config.js        herné dáta: ceny, časy rastu, rastliny, zvieratká, nábytok
js/main.js          spúšťač a herná slučka

js/plants.js        model rastlinky (rast, voda, živiny)
js/animals.js       model zvieratka (potreby, túlanie)
js/helpers.js       čím zvieratká pomáhajú
js/garden.js        spoločné akcie nad kvetináčmi (polievanie, zber…)
js/actions.js       čo robí nástroj na cieľ
js/shop.js          nákupy a odomykanie
js/player.js        pohyb postavičky
js/state.js         vytvorenie a serializácia stavu
js/save.js          ukladanie

js/room.js          mriežka bytu a hľadanie cesty
js/picking.js       na čo hráč klikol / ukazuje
js/input.js         klávesnica a myš

js/iso.js           izometrická projekcia
js/pixel.js         ostré kreslenie pixelov, malé písmo
js/sprites.js       pixel art postavičky, rastlín, zvieratiek a ikon
js/art.js           steny, okno, podlaha a nábytok
js/render.js        vykreslenie snímky
js/fx.js            plávajúce čísla a čiastočky
js/sound.js         8-bitové zvuky
js/hud.js           info panel, nástroje, hlášky
js/shop-view.js     okno obchodu
```

Vyváženie hry (ceny, rýchlosť rastu, smäd zvieratiek…) sa ladí v `js/config.js`.
