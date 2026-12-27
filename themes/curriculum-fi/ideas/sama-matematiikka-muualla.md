# Sama matematiikka muualla: näin lisäät esimerkin pakkaan

27.12.2026 · tila: drafted

Matematiikan pakat alkavat tutusta kuvasta: varjosta, pinta-alasta tai jyrkkyydestä. Pakan lopussa sama lasku ratkaisee aivan toisen kysymyksen. Tämä ohje kertoo, miten uuden esimerkin voi lisätä suoraan pakkaan.

## Valmiit esimerkit

| Klippi | Moduuli | Tuttu tilanne | Sama lasku muualla |
|---|---|---|---|
| [`dot-product/many`](../../../animations/scenes/dot-product/) | MAA4 | varjo ja kulma | kenellä kahdella on samanlainen elokuvamaku |
| [`exponential/caffeine`](../../../animations/scenes/exponential/) | MAA5 | tasavälein sama kerroin | kahvi kello 16, kofeiini kello 23 |
| [`logarithm/guess`](../../../animations/scenes/logarithm/) | MAA5 | kertominen on askel | montako kysymystä sanan arvaamiseen tarvitaan |
| [`calculus/price`](../../../animations/scenes/calculus/) | MAA6 | tangentin jyrkkyys | mikä lipun hinta tuo eniten tuloja |
| [`calculus/rain`](../../../animations/scenes/calculus/) | MAA7 | pinta-ala käyrän alla | paljonko satoi |
| [`calculus/daylight`](../../../animations/scenes/calculus/) | MAA5, MAA6 | ympyrä piirtää sinin | milloin päivä pitenee nopeimmin |
| [`ball-board/poll`](../../../animations/scenes/ball-board/) | MAA8 | kuulalauta | kuinka tarkka tuhannen hengen kysely on |
| [`cross-product/field`](../../../animations/scenes/cross-product/) | MAA10 | suunnikkaan ala | pellon ala kulmien koordinaateista |
| [`fibre-optics/fastest`](../../../animations/scenes/fibre-optics/) | FY7, MAA6 | valon taittuminen | suunnistajan nopein reitti |

**Ideoita odottamassa** (lisää rivi, kun keksit uuden):

- huhun leviäminen: kasvu, joka hidastuu (pari `tipping`)
- keiton jäähtyminen isossa ja pienessä astiassa: mittakaava k, k², k³
- kahden tuotteen arvostelut: keskiarvo ja hajonta (pari `ball-board`)

## 1. Valitse esimerkki

Hyvä esimerkki täyttää neljä ehtoa:

1. **Lasku on sama**, ei vain samannäköinen kuva. Kirjoita rinnakkain, mikä vastaa mitäkin.
2. **Tilanne on eri maailmasta:** ihmiset, raha, sää, urheilu tai kieli.
3. **Kysymykseen haluaa vastauksen**, ja vastaus löytyy vasta laskemalla.
4. **Aineisto mahtuu yhteen kuvaan:** noin viisi lukua tai yksi käyrä.

## 2. Täytä kortti

Pelkkä täytetty kortti riittää pyynnöksi: siitä voi tehdä klipin.

| Kohta | Täytä | Esimerkki `calculus/rain` |
|---|---|---|
| Pakka ja moduuli | | `calculus`, MAA7 |
| Tuttu tilanne | | pinta-ala käyrän x² alla |
| Uusi tilanne | | neljä tuntia sadetta |
| Kysymys | | paljonko vettä tuli? |
| Mikä vastaa mitä | | korkeus = voimakkuus, leveys = aika, ala = millimetrit |
| Luvut ja lähde | | keksityt mittaukset puolen tunnin välein |
| Vastaus | | 18,5 mm |
| Yleistys tai raja | | litroina katolta: 1850 l |

## 3. Viisi diaa

1. **Kysymys** uudesta tilanteesta, ei vielä matematiikkaa
2. **Aineisto** kuvana
3. **Käännös:** mikä tässä vastaa pakan tuttua käsitettä. Samat värit kuin pakan alussa. Kirjoita vastaavuus kuvaan käännöslaatikkoon.
4. **Vastaus** laskemalla
5. **Yleistys:** mitä muuta sama lasku kertoo, tai missä se lakkaa pätemästä

Alaotsikko alkaa sanoilla "Sama matematiikka muualla:".

**Käännöslaatikko** on esimerkin tärkein kohta: vasemmalla pakan tuttu sana, oikealla uuden tilanteen sana. Kaksi tai kolme riviä riittää.

| Klippi | Laatikko |
|---|---|
| `calculus/rain` | leveys → aika · korkeus → voimakkuus · pinta-ala → sademäärä |
| `calculus/price` | korkeus → tulot · jyrkkyys → hyöty eurosta |
| `logarithm/guess` | askel → yksi kysymys · matka → sanat |

Koodissa: `match(e, { x: 1180, y: 260, rows: T.match }, seg(s, 5, 5.5))`, ja sanat ovat tiedostossa `text.mjs`: `match: [['leveys', 'aika'], ['korkeus', 'voimakkuus']]`.

## 4. Tiedostot

Esimerkissä pakka on `calculus` ja uusi klippi `rain`.

1. **Klippi:** kopioi [`_template-modular/clips/elsewhere.mjs`](../../../animations/scenes/_template-modular/clips/elsewhere.mjs) nimelle `animations/scenes/calculus/clips/rain.mjs`.
2. **Luettelo:** lisää tiedostoon `calculus.mjs` rivi `import * as rain from './clips/rain.mjs';` ja nimi luettelon `clips` loppuun. Diat tulevat luettelon järjestyksessä.
3. **Tekstit:** lisää tiedostoon `text.mjs` molemmille kielille otsikko (`titles`), kuvan sanat ja viisi kuvatekstiä (`keys`). Kuvateksti mahtuu yhdelle riville, kun siinä on enintään 75 merkkiä.
4. **Laskut:** tee ne tiedostoon `animations/engine/physics/elsewhere.mjs`, älä klippiin.
5. **Testi:** vertaa kuvatekstin lukuja laskettuihin tiedostossa `calculus.test.mjs`.
6. **README:** rivi pakan taulukkoon, lähde ja yksinkertaistukset. Kerro, jos aineisto on keksitty.
7. **Tämä ohje:** rivi esimerkkien taulukkoon.

## 5. Tarkista ja vie

```bash
node --test animations/scenes/calculus/calculus.test.mjs
node animations/engine/export-frames.mjs animations/scenes/calculus/calculus.mjs --clips rain --steps 1 --lang fi --palette bench --style plain --out OUT
animations/engine/render.sh OUT/rain-steps-plain-bench png deck
node tools/check-public.mjs --strict
```

Katso jokainen dia kuvana molemmilla kielillä: menevätkö tekstit päällekkäin, ja ymmärtääkö kysymyksen ilman selitystä? Aja lopuksi `npm test`.
