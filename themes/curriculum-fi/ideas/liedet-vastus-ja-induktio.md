# Kaksi liettä: vastus ja induktio

Mikon idea 23.12.2026 · tila: drafted ([`two-hobs`](../../../animations/scenes/two-hobs/)) · moduulit FY6 (teho, Joulen laki), FY7 (induktio, pyörrevirrat), lisäksi lämpöoppi

## Ydin

Vastusliedessä virta kuumentaa ensin levyn, ja lämpö johtuu levystä kattilaan. Induktioliedessä muuttuva magneettikenttä synnyttää pyörrevirrat suoraan kattilan pohjaan, joten kattila on itse vastus.

## Kohtaukset

1. **Arvaa ensin.** Kaksi samanlaista kattilaa, sama teho. Kumpi kiehuu ensin?
2. **Mihin energia menee?** Energiapylväät: vesi, kattila, levy, ympäristö.
3. **Kattilan pohja läheltä.** Käämi, muuttuva kenttä ja pyörrevirrat.
4. **Lämpötilakäyrät.** Levy, kattila ja vesi samassa kuvaajassa. Kun virta katkaistaan, vastuslevy lämmittää vielä.
5. **Laske itse.** Puolitoista litraa vettä 20 asteesta 100 asteeseen tarvitsee noin 0,50 MJ eli 0,14 kWh. Jos 2 kW:n teholla 80 % päätyy veteen, aikaa kuluu noin 5 min 15 s.

## Varo tätä väitettä

"Uudempi laite on nopeampi ja energiatehokkaampi" pitää usein paikkansa mutta ei aina. Yhdysvaltalaisessa ACEEE-tutkimuksessa (2014) induktio ei ollut kaikissa kokeissa tehokkaampi kuin vastusliesi, ja etu oli suurin pienillä astioilla. Nopeus johtuu osin siitä, että induktioliedessä on usein enemmän tehoa. Verrataan siksi sekä samalla teholla että kummankin täydellä teholla.

## Työkalut

Virtapiirit (1) ja käämit ja pyörrevirrat (4) ovat valmiina. Lisäksi energiapylväät `bars.mjs`, kuvaajat `plot.mjs`. Uusi: keittiöesineet ja lämmön siirtyminen (fysiikkamoduuli `heat.mjs`, muutama lämpökapasiteetti ja niiden väliset vastukset).

## Lähteet

- ACEEE Summer Study 2014, induktio- ja vastuskeittämisen hyötysuhde, <https://www.aceee.org/files/proceedings/2014/data/papers/9-702.pdf>
- Frontier Energy 2019, Residential Cooktop Performance and Energy Comparison Study, <https://sanjoseca.gov/home/showpublisheddocument/39054/637038749934400000>
