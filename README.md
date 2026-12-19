# Kvetinkový byt

Útulná izometrická pixelová hra v prehliadači. Staráš sa o rastlinky a zvieratká v malom, spočiatku schátranom byte: ukladáš kvetináče, sadíš, polievaš a hnojíš kvety, predávaš ich a za mince si kupuješ drahšie semienka, zvieratká, ktoré ti pomáhajú s pestovaním, nové oblečenie a postupne opravuješ celý byt.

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
| Skriňa (prezliekanie) | klik na skriňu alebo tlačidlo Šatník | – |

- **Rastlinky** potrebujú vodu (bez nej nerastú) a s hnojivom rastú 2,5× rýchlejšie.
- **Dozretý kvet** predáš kliknutím s hocijakým nástrojom.
- **Nové druhy** semienok sa odomknú, keď predáš prvý kvet predošlého druhu (8 druhov, od bazalky po mesačný kvet).
- **Zvieratká** potrebujú krmivo, vodu a lásku – pohladkáš ich rukou (nástroj 1). Keď im niečo z toho úplne dôjde, prestanú pomáhať. Každého druhu ich môžeš mať viac (každé ďalšie je o polovicu drahšie, v byte najviac 10):
  - Žabka polieva smädné rastlinky
  - Zajko hnojí
  - Mačka zrýchľuje rast o 30 %
  - Psík zbiera a predáva dozreté kvety
- **Automatické kŕmidlo** (1 500) a **napájadlo** (3 000) kúpiš v obchode v záložke Zvieratká. Postavia sa k stene pod obrázok a hladné či smädné zvieratká si k nim chodia samy. Kŕmidlo má 10 porcií a dopĺňa sa kliknutím naň (krmivo sa vezme z batôžka). Napájadlo netreba dopĺňať.
- **Opravy**: byt začína schátraný (popraskané steny, diery v podlahe, matrac na zemi…). V obchode v záložke Opravy postupne opravíš 8 častí bytu – od okna za 80 mincí po steny za 14 000. Každá oprava zvýši predajnú cenu kvetov o 4 %.
- **Skriňa a oblečenie**: najprv si v obchode (záložka Oblečenie) kúp skriňu za 600 – postaví sa do zadného rohu. Potom môžeš v obchode kupovať účesy, vršky, spodky a doplnky. Prezliekaš sa kliknutím na skriňu; tam si aj zadarmo prefarbíš každý kúsok, vlasy či pleť.

Hra sa ukladá sama do `localStorage` každých 5 sekúnd a pri zatvorení tabu. Kým je zavretá, čas stojí.

## Štruktúra

```
index.html          kostra stránky a okná (obchod, úvod)
css/style.css       vzhľad rozhrania
js/config.js        herné dáta: ceny, rastliny, zvieratká, nábytok, opravy, oblečenie
js/main.js          spúšťač a herná slučka

js/plants.js        model rastlinky (rast, voda, živiny)
js/animals.js       model zvieratka (potreby, túlanie)
js/helpers.js       čím zvieratká pomáhajú
js/garden.js        spoločné akcie nad kvetináčmi (polievanie, zber…)
js/actions.js       čo robí nástroj na cieľ
js/shop.js          nákupy a odomykanie
js/renovation.js    opravy bytu a bonus k predajnej cene
js/stations.js      automatické kŕmidlo a napájadlo
js/wardrobe.js      šatník: kúpené oblečenie a vzhľad
js/furnishing.js    kupovaný nábytok (skriňa)
js/wallet.js        platenie mincami
js/result.js        výsledok akcie (podarilo sa / hláška)
js/player.js        pohyb postavičky
js/state.js         vytvorenie a serializácia stavu
js/save.js          ukladanie

js/room.js          mriežka bytu a hľadanie cesty
js/picking.js       na čo hráč klikol / ukazuje
js/input.js         klávesnica a myš

js/iso.js           izometrická projekcia
js/pixel.js         ostré kreslenie pixelov, malé písmo
js/sprites.js       pixel art rastlín, zvieratiek a ikon
js/avatar.js        postavička poskladaná z vrstiev oblečenia
js/art-kit.js       spoločné pomôcky pre grafiku bytu
js/art-room.js      steny, okno, podlaha, koberec (schátrané aj opravené)
js/art-furniture.js nábytok (schátraný aj opravený)
js/art-stations.js  kŕmidlo a napájadlo
js/render.js        vykreslenie snímky
js/fx.js            plávajúce čísla a čiastočky
js/care-fx.js       efekty pri kŕmení, napájaní a hladkaní
js/sound.js         8-bitové zvuky
js/hud.js           info panel, nástroje, hlášky
js/shop-view.js     okno obchodu
js/shop-ui.js       spoločné HTML kúsky obchodu
js/wardrobe-view.js oblečenie v obchode a obsah skrine
js/closet-view.js   okno skrine (prezliekanie)
```

Vyváženie hry (ceny, rýchlosť rastu, smäd zvieratiek…) sa ladí v `js/config.js`.
