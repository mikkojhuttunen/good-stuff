# Akut ja sähköautot: kuinka pitkälle ja kuinka nopeasti?

Mikon idea 23.12.2026 · tila: video A drafted ([`battery`](../../../animations/scenes/battery/)), video B drafted ([`electric-car`](../../../animations/scenes/electric-car/)) · moduuli FY6 (akut ja akun latauspiiri, teho, energian varastointi), MAY1 (verrannollisuus, yksiköt)

Kaksi lyhyttä videota, jotka toimivat myös erikseen.

## Video A: miten litiumioniakku toimii?

1. **Kaksi hyllyä.** Litiumionit asuvat kahdessa kerroksellisessa aineessa. Kun akku purkautuu, ionit siirtyvät akun sisällä grafiitista toiseen elektrodiin ja elektronit kulkevat saman matkan ulkoisen piirin kautta. Lamppu palaa.
2. **Lataus.** Laturi pakottaa molemmat takaisin. Virtapiirissä laturin jännitteen pitää olla akun lähdejännitettä suurempi: I = (U − E)/r.
3. **Miksi loppu latautuu hitaasti?** Ensin virta pidetään vakiona. Kun jännite saavuttaa ylärajan, jännite pidetään vakiona ja virta pienenee.
4. **Kennosta autoon.** Kennoja sarjaan: jännite kasvaa. Kennoja rinnan: kapasiteetti kasvaa.

## Video B: kuinka pitkälle ja kuinka nopeasti?

Kaksi jakolaskua riittää: matka = energia / kulutus ja aika = energia / teho.

| Auto | Käytettävä energia | Kulutus | Matka | Talvella (+20 %) | 10–80 %, pistorasia 2,3 kW | 11 kW | 50 kW | 100 kW |
|---|---|---|---|---|---|---|---|---|
| Pieni | 40 kWh | 15 kWh/100 km | 270 km | 220 km | 12 h | 2,5 h | 34 min | 17 min |
| Keskikokoinen | 65 kWh | 18 kWh/100 km | 360 km | 300 km | 20 h | 4,1 h | 55 min | 27 min |
| Suuri | 90 kWh | 21 kWh/100 km | 430 km | 360 km | 27 h | 5,7 h | 76 min | 38 min |

Autot ovat keksittyjä kokoluokkia, eivät tiettyjä malleja. Teho tarkoittaa keskitehoa latauksen aikana, eikä lataushäviöitä ole laskettu mukaan. Kaikki pienet autot eivät pysty ottamaan vastaan 100 kW:n tehoa.

**Suuruusluokkia:**
- 11 kW:n kotilaturi: 3 × 230 V × 16 A = 11 040 W.
- 100 kW vastaa noin viittäkymmentä 2 kW:n liesilevyä yhtä aikaa.
- 65 kWh on 234 MJ.

## Tehtävä katsojalle

Hiihtolomalle ajetaan Etelä-Suomesta Lappiin, 800 km pakkasessa, ja matkan varrella on 50 kW:n latureita. Montako kertaa kukin auto pysähtyy, ja säästääkö suuri akku latausaikaa? (Pysähdyksiä 4, 3 ja 2, mutta jokainen lataa reilut kaksi tuntia.)

## Mitä yksinkertaistetaan

Kulutus riippuu nopeudesta, lämmityksestä ja kelistä. Latausteho pienenee akun täyttyessä ja kylmässä. Akun kemiasta näytetään vain ionien ja elektronien reitit.

## Työkalut

Virtapiirit (1), kuvaajat `plot.mjs`, energiapylväät `bars.mjs`. Uudet: akun kuvat ja kaaviot (1b) ja yksinkertaistettu auto (10). Uusi fysiikkamoduuli `battery.mjs`: lähdejännite varaustilan mukaan, sisäinen resistanssi, vakiovirta- ja vakiojännitelataus.

## Lähteet

- EV Database, käytettävät kapasiteetit ja kulutukset, <https://ev-database.org/cheatsheet/useable-battery-capacity-electric-car> ja <https://ev-database.org/cheatsheet/energy-consumption-electric-car>
- Moottori, kulutus kesällä ja talvella, <https://moottori.fi/ajoneuvot/jutut/kysy-autoista-paljonko-sahkoautolla-ajaminen-maksaa/>
- Moottori, kotilatauksen perusteet, <https://moottori.fi/ajoneuvot/jutut/sahkoautoilun-abc-kotilatauksen-perusteet/>
- University of Washington, Lithium-Ion Battery, <https://www.cei.washington.edu/?p=4279>
