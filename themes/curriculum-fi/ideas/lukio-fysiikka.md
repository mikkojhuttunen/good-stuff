# Lukion fysiikka: moduulit FY5–FY8

Lukion opetussuunnitelman perusteet 2019 (käytössä 1.8.2021 alkaen). Aiheet on tiivistetty omin sanoin. Tarkistettu 23.12.2026.

Moduulien aiheet: FY5 jaksollinen liike ja aallot, FY6 sähkö, FY7 sähkömagnetismi ja valo, FY8 aine, säteily ja kvantittuminen. Jokainen on 2 opintopistettä. Moderni fysiikka on siis FY8:ssa.

Merkinnät: **on** = animaatio on tässä repossa, **osin** = aihetta sivuava animaatio on, **puuttuu** = ei animaatiota. **sovellus** = selaimessa toimiva sovellus repossa [physics-applets](https://github.com/mikkojhuttunen/physics-applets).

## FY5 Jaksollinen liike ja aallot

| Aihe | Tila | Nykyinen tai ehdotettu animaatio |
|---|---|---|
| Momentti ja tasapaino | on | `levers` |
| Ympyräliike, normaalikiihtyvyys | on | `orbits` (naru katkeaa) |
| Gravitaatio ja planeettojen liike | on | `orbits` (heitto vuorelta, satelliitit; syventävänä Keplerin lait ja numeerinen ratkaisu) |
| Galaksien pyöriminen ja pimeä aine (syventävä) | on | `dark-matter` |
| Harmoninen värähtely ja sen energia | on | `spring-energy` (syventävänä vaimeneminen ja suuri heiluri) |
| Aaltojen eteneminen ja heijastuminen | on | `water-waves`, `superposition` |
| Interferenssi ja diffraktio, mekaaniset aallot | osin | `superposition` (kaksi lähdettä). Puuttuu: aalto kapeassa aukossa |
| Seisovat aallot | on | `string-modes`, `pipes` |
| Ääni: korkeus, yläsävelet | on | `timbre`, `beats`, `pipes` |
| Äänen intensiteettitaso | on | `decibels` (matematiikka: `logarithm`) |

Rajaus: kulmasuureet, Keplerin lait ja gravitaatiokentän energia eivät ole keskeisiä sisältöjä.

## FY6 Sähkö

| Aihe | Tila | Nykyinen tai ehdotettu animaatio |
|---|---|---|
| Virta ja jännite tasavirtapiirissä | on | `lamp-circuits` (kuluuko virta lampussa?) |
| Resistanssi, Ohmin laki, teho | osin | `lamp-circuits` (resistanssi suoran jyrkkyytenä). Puuttuu: Jännite kasvaa: virta ja teho samassa kuvassa |
| Vastusten kytkennät, Kirchhoffin lait | on | `lamp-circuits` (sarjaan ja rinnan, jännite korkeutena) |
| Akku ja sen lataaminen | valmis | `battery` (ionit ja elektronit, sisäinen resistanssi, lataus, sarjaan ja rinnan) |
| Coulombin laki, homogeeninen kenttä | valmis | `electric-field` (etäisyys, kentän nollakohta, levyt). Puuttuu: kenttävektorien yhteenlasku liikkuvassa pisteessä |
| Potentiaali ja potentiaalienergia | valmis | `electric-field` (varaus ja pallo mäessä, varausparin maisema) |
| Kondensaattori ja sen energia | on | `capacitor` (lataus ja purku), `capacitor-energy` (energia pinta-alana) |
| Diodi ja LED piirissä | on | `home-circuits` |
| Sähköturvallisuus | on | `home-circuits` |

Rajaus: kondensaattorien kytkennät ja puolijohdemateriaalien ominaisuudet eivät ole keskeisiä sisältöjä.

## FY7 Sähkömagnetismi ja valo

| Aihe | Tila | Nykyinen tai ehdotettu animaatio |
|---|---|---|
| Magneettikenttä, dipoli, ferromagnetismi | on | `magnetism` |
| Varattu hiukkanen sähkö- ja magneettikentässä | valmis | `charged-particle` (ympyrä, nopeusvalitsin, kierre, syklotroni), `aurora-particles` |
| Johtimen kenttä, kahden johtimen voima | on | `magnetism` |
| Induktio, Lenzin laki, pyörrevirrat | on | `induction`, `two-hobs`, `copper-pipe` |
| Generaattori, vaihtovirta, muuntaja, sähkönsiirto | on | `generator`, `transformer`, `power-grid` |
| Sähkömagneettinen spektri | sovellus | em-spectrum-explorer |
| Mustan kappaleen säteily | on | `hot-light` |
| Heijastuminen, taittuminen, kokonaisheijastuminen | on | `fibre-optics`, `optical-table` (heijastuminen), `lens-focusing`, `rainbow` |
| Interferenssi ja diffraktio | on | `diffraction`, `grating`, `interference`, `airy` |
| Polarisaatio | on | `bow-polarisation`, `sky-polarisation` |

Rajaus: itseinduktio sekä para- ja diamagnetismi eivät ole keskeisiä sisältöjä.

## FY8 Aine, säteily ja kvantittuminen

| Aihe | Tila | Nykyinen tai ehdotettu animaatio |
|---|---|---|
| Fotoni, energian kvantittuminen | on | `photoelectric`. Puuttuu: Comptonin sironta |
| Atomin energiatilat ja spektrit | on | `hydrogen`, `aurora-atoms` |
| Aaltomekaaninen atomimalli | sovellus | `quantum-dot` (orbitaali kertyy havainnoista, 2s ja 2p), sovellus orbitals-hybrids-bonds |
| Laser | on | `laser-threshold`, `laser-modes`, `gaussian-beam` |
| Kvanttirakenteet, esimerkiksi aurinkokenno | on | `solar-cell`, `quantum-dot` (kvanttipiste, elektroni laatikossa) |
| Radioaktiivinen hajoaminen, hajoamislaki | on | `decay`, `radon-chain`, `decay-chance` |
| Sidosenergia, fissio ja fuusio | on | `nuclear-plant` (fissio, ketjureaktio, ydinvoimala), `fusion` (Aurinko, fuusiovoimala, tunneloituminen), sovellus binding-energy-curve |
| Säteilyn lajit ja vaikutukset | on | `alpha-beta-gamma` |
| Hiukkasfysiikan standardimalli | on | `quarks` (kvarkit, beetahajoaminen, antineutriino, standardimalli) |
| Maailmankaikkeuden kehitys | on | `expanding-space` |

Rajaus: de Broglien aaltoja ei tarvitse käsitellä.

## Laajemmat aiheet

- [Voimalaitos ja kantaverkko: miksi vaihe ratkaisee](sahkoverkko-ja-vaihe.md) (FY7, FY5)
- [Loisteho, vaihesiirto ja 50 hertsiä](loisteho-ja-taajuus.md) (FY7, syventävä)
- [Valosähköinen ilmiö](valosahkoinen-ilmio.md) (FY8)
- [Laajeneva avaruus ja venyvä valo](laajeneva-avaruus.md) (FY8)
- [Aurinkokenno: sähköä ilman pyörimistä](aurinkokenno.md) (FY8, FY6, FY7)
- [Lämpövoimala, kaukolämpö ja lämpövarastot](lampovoimala-ja-kaukolampo.md) (FY2, FY3)
- [Alfa, beeta ja gamma: mikä pysäyttää säteilyn?](alfa-beeta-ja-gamma.md) (FY8)
- [Kuulalauta ja hajoamisten satunnaisuus](sattuma-ja-hajoaminen.md) (FY8, MAA8)
- [Kuumenevan kappaleen väri: mustan kappaleen säteily](kuuman-kappaleen-vari.md) (FY7, FY8)
- [Taittuminen, kokonaisheijastuminen ja valokuitu](taittuminen-ja-valokuitu.md) (FY7)
- [Muuntaja ja sähkönsiirto](muuntaja-ja-sahkonsiirto.md) (FY7)
- [Pistetulo, työ ja magneettivuo](pistetulo-tyo-ja-vuo.md) (FY4, FY7, MAA4)
- [Logaritmi ja desibelit](logaritmi-ja-desibelit.md) (FY5, MAA5)
- [Harmoninen värähtely ja energia](varahtely-ja-energia.md) (FY5)
- [Virta ei kulu lampussa](lamput-sarjaan-ja-rinnan.md) (FY6, yläkoulu)
- [Mistä sähkö tulee? Videosarja voimalaitoksista ja verkosta](sahkontuotanto-sarja.md) (FY7, FY8, FY5)
- [Miksi Maa ei ole jääpallo? Kasvihuoneilmiö ja ilmastonmuutos](kasvihuoneilmio.md) (FY2, FY3, FY7, FY8)
- [Karannut kasvihuoneilmiö: Venus ja keikahduspisteet](venus-ja-keikahduspisteet.md) (FY3, FY8, syventävä)
- [Kaksi liettä: vastus ja induktio](liedet-vastus-ja-induktio.md) (FY6, FY7)
- [Akut ja sähköautot: kuinka pitkälle ja kuinka nopeasti?](akut-ja-sahkoautot.md) (FY6)

## Ehdotettu järjestys

Suurin aukko on FY6:ssa ja FY7:n magnetismissa.

1. FY7: induktio ja Lenzin laki
2. FY6: virta piirissä, sarjaan ja rinnan
3. FY7: pyörivä silmukka ja vaihtovirta
4. FY7: varattu hiukkanen homogeenisessa kentässä
5. FY8: valosähköinen ilmiö
6. FY8: vedyn tasot ja spektri (tehty: `hydrogen`)
7. FY5: harmoninen värähtely ja energia (tehty: `spring-energy`)
8. FY6: potentiaali ja kondensaattori

## Lähteet

- Opetushallitus ja MAOL ry: fysiikan moduulien sisältöjen tarkastelua, <https://www.oph.fi/sites/default/files/documents/lops2019_fy_0.pdf>
- ePerusteet, Lukion opetussuunnitelman perusteet 2019, <https://eperusteet.opintopolku.fi>
