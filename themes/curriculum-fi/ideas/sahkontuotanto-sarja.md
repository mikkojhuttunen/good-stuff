# Mistä sähkö tulee? Videosarja voimalaitoksista ja verkosta

Mikon idea 23.12.2026 · tila: kaikki osat 1–7 drafted ([`generator`](../../../animations/scenes/generator/), [`water-wind`](../../../animations/scenes/water-wind/), [`heat-plant`](../../../animations/scenes/heat-plant/), [`nuclear-plant`](../../../animations/scenes/nuclear-plant/), [`solar-cell`](../../../animations/scenes/solar-cell/), [`power-grid`](../../../animations/scenes/power-grid/)) · moduulit FY7 (generaattori, energian siirto), FY8 (ydinvoima), FY5 (jaksollinen liike), yläkoulun S3 (energian tuotanto)

## Punainen lanka

Melkein jokaisessa voimalassa on sama loppupää: jokin pyörittää generaattoria. Jokainen video alkaa samasta kuvasta ja kysyy: mikä pyörittää? Aurinkokenno on poikkeus, koska siinä mikään ei pyöri.

| # | Video | Mikä pyörittää? | Laskettavaa |
|---|---|---|---|
| 1 | Generaattori | käsi tai mikä tahansa | jännite on vuon muutosnopeus |
| 2 | Vesivoimala | putoava vesi | P = ηρgQh |
| 3 | Tuulivoimala | tuuli | teho kasvaa tuulen nopeuden kuutiona, yläraja 59 % (Betz) |
| 4 | Lämpövoimala | höyry | hyötysuhteen yläraja 1 − T₂/T₁, kaukolämpö |
| 5 | Ydinvoimala | höyry, lämpö fissiosta | energia yhdestä fissiosta, ketjureaktio |
| 6 | Aurinkokenno | ei mikään | fotoni ja energia-aukko, vaihtosuuntaaja |
| 7 | Verkko | – | [vaihe, taajuus ja vakaus](sahkoverkko-ja-vaihe.md) |

Kaikista piirretään sama energiapylväskuva, jotta voimaloita voi verrata.

## Esimerkit

Vesivoima: Imatra (192 MW) ja Tainionkoski (62 MW), sama joki. Tuulivoima: Piiparinmäki (211 MW). Lämpövarasto: Pornaisten hiekka-akku (1 MW, 100 MWh), kalliovarasto Vantaalla (90 GWh) ja sähkökattilat. Ydinvoima: Olkiluoto 3 (4300 MW lämpöä, 1600 MW sähköä). Luvut ja lähteet ovat animaatioiden README-tiedostoissa.

## Työkalut

Käämit ja pyörivä silmukka (`magnets.mjs`, valmis), energiapylväät `bars.mjs`. Uusi: voimaloiden osat (turbiini, pato, potkuri, kattila, reaktori, muuntaja, johto).
