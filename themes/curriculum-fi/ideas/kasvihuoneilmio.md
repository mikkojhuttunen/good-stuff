# Miksi Maa ei ole jääpallo? Kasvihuoneilmiö ja ilmastonmuutos

Mikon idea 23.12.2026 · tila: drafted ([`greenhouse`](../../../animations/scenes/greenhouse/)) · moduulit FY2, FY3 (lämmön siirtyminen), FY7 (mustan kappaleen säteily), FY8 (kvantittuminen, molekyylit)

## Mitä oppikirjoissa jo on?

Turun yliopiston gradun (Ojamo 2026) mukaan lukion fysiikan kirjat käsittelevät ilmastonmuutosta kaikissa tutkituissa sarjoissa, enemmän FY2:ssa kuin FY3:ssa. Mekanismi selitetään säteilytasapainon ja infrapuna-absorption avulla. Käsittelyn laajuus vaihtelee sarjoittain. Tutkimuksessa olivat mukana vain moduulit 2 ja 3.

Opetussuunnitelmassa energiantuotannon vaikutus ilmastonmuutokseen on FY2:n keskeinen sisältö ja lämmön siirtymisen merkitys ilmastonmuutoksessa FY3:n tavoite. FY8:ssa kasvihuoneilmiö on vain teemaehdotus.

**Videon paikka:** aihe on kirjoissa, mutta sen osat ovat eri moduuleissa. Video voi yhdistää ne: lämpö (FY3), säteilyn spektri (FY7) ja molekyylin energiatilat (FY8).

## Kohtaukset

1. **Laske itse.** Aurinko lämmittää, Maa säteilee. Ilman kasvihuoneilmiötä tasapaino olisi noin −18 °C (S = 1361 W/m², heijastuskyky 0,30). Todellinen keskiarvo on noin +15 °C.
2. **Kaksi spektriä.** Aurinko säteilee eniten noin 0,5 µm:n kohdalla, Maa noin 10 µm:n kohdalla. Ne tuskin menevät päällekkäin, joten ilmakehä voi päästää toisen läpi ja pysäyttää toisen.
3. **Miksi juuri hiilidioksidi?** Kun CO₂-molekyyli taipuu, sen varausjakauma muuttuu, ja se imee noin 15 µm:n säteilyä. Typen ja hapen kaksiatomiset molekyylit värähtelevät symmetrisesti, eivätkä ne juuri ime infrapunaa.
4. **Yksi lasikerros.** Ilmakehä mallinnetaan kerroksena, joka imee osan Maan säteilystä ja säteilee sitä sekä ylös että alas. Jos kerros imee kaiken, malli antaa noin +30 °C. Jos se imee noin 78 %, saadaan +15 °C.
5. **Lisää kaasua.** Säteily pääsee avaruuteen korkeammalta, missä on kylmempää. Maa säteilee vähemmän kuin saa ja lämpenee, kunnes tasapaino palaa.
6. **Mittaukset.** Hiilidioksidia oli vuonna 2025 keskimäärin 426,8 ppm, 53 % enemmän kuin ennen teollistumista (WMO). Vuosi 2025 oli noin 1,43 °C lämpimämpi kuin vuosien 1850–1900 keskiarvo.

## Matematiikka

Säteilyteho kasvaa lämpötilan neljännessä potenssissa. Hiilidioksidin lisäys vaikuttaa logaritmisesti: ΔF ≈ 5,35 W/m² · ln(C/C₀), nykyisellä pitoisuudella noin 2,3 W/m². Pari matematiikan videolle logaritmista (MAA5).

## Yleisiä väärinkäsityksiä

- Oikea kasvihuone toimii eri tavalla: se estää lämmintä ilmaa karkaamasta.
- Vesihöyry on voimakkain kasvihuonekaasu, mutta sen määrä seuraa lämpötilaa. Se vahvistaa muutosta, ei käynnistä sitä.
- Otsonikato on eri ilmiö.
- Luonnollinen kasvihuoneilmiö on elämälle välttämätön. Ilmastonmuutoksessa se voimistuu ihmisen päästöjen vuoksi.

## Mitä yksinkertaistetaan

Yksi kerros, yksi lämpötila koko Maalle, ei pilviä, tuulia eikä meriä. Malli selittää ilmiön suunnan ja suuruusluokan, ei ennusta ilmastoa.

## Työkalut

Energiatasot, fotonit ja spektrit (6), energiapylväät `bars.mjs`, `skycolour.mjs` (auringon spektri). Uudet: `heat.mjs` (johtuminen, kuljetus, säteily; yhteinen liesivideon kanssa), kerrosmalli ilmakehälle, värähtelevä molekyyli.

## Lähteet

- Ojamo 2026, Ilmastonmuutos lukion kemian ja fysiikan oppikirjoissa, Turun yliopisto, <https://www.utupub.fi/bitstreams/9bc3b1a8-0e84-44af-9574-06be188f4d82/download>
- Opetushallitus ja MAOL ry, fysiikan moduulien tarkastelu, <https://www.oph.fi/sites/default/files/documents/lops2019_fy_0.pdf>
- WMO Greenhouse Gas Bulletin 22 (2026), <https://wmo.int/resources/publication-series/greenhouse-gas-bulletin/no-22>
- WMO State of the Global Climate 2025, <https://wmo.int/sites/default/files/2026-03/State%20of%20the%20Climate%202025_1%20pager_final.pdf>
