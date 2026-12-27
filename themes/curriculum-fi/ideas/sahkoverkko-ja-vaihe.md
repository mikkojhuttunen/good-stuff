# Voimalaitos ja kantaverkko: miksi vaihe ratkaisee

Mikon idea 23.12.2026 · tila: drafted ([`power-grid`](../../../animations/scenes/power-grid/)) · moduulit FY7 (generaattori, vaihtovirta, energian siirto), FY5 (jaksollinen liike), MAA5 (sini)

## Ydin

Generaattorin jännite ja verkon jännite ovat kaksi siniaaltoa. Niiden vaihe-ero määrää, kuinka paljon tehoa siirtyy ja kumpaan suuntaan. Voimala voi siksi tukea verkkoa tai horjuttaa sitä.

## Kohtaukset

1. **Tahdistus.** Kaksi pyörivää osoitinta piirtää kaksi siniaaltoa. Milloin kytkimen saa sulkea?
2. **Teho ja vaihekulma.** Generaattori on verkossa ikään kuin jousella. Kun turbiini työntää enemmän, kulma ja teho kasvavat: P = (U₁U₂/X) sin δ.
3. **Raja.** Kulma ohittaa 90 astetta, teho alkaa pienentyä ja generaattori putoaa tahdista.
4. **Pyörivä massa.** Yksi voimala irtoaa verkosta. Taajuus laskee hitaasti, kun pyörivää massaa on paljon, ja nopeasti, kun sitä on vähän.
5. **Aurinko ja tuuli.** Ne liittyvät verkkoon useimmiten tehoelektroniikalla. Osa laitteista vain seuraa verkkoa, osa pystyy myös tukemaan sitä.

## Verkko RLC-piirinä

Verkkoa voi ajatella piirinä, jossa kulutus on vastus (R), johdot, muuntajat ja moottorit ovat käämejä (L) ja kaapelit ja kompensointi kondensaattoreita (C).

- Käämissä virta jää jännitteestä jälkeen, kondensaattorissa se kulkee edellä. Vastuksessa ne ovat samassa vaiheessa.
- Vain samassa vaiheessa oleva osa siirtää tehoa yhteen suuntaan: P = UI cos φ. Loput heiluu edestakaisin ja kuormittaa johtoja (loisteho).
- Kondensaattori kumoaa käämin vaihesiirron. Osoitinkuvassa kaksi nuolta kumoaa toisensa.
- Verkko itse on ohjattu värähtelijä. Kun tuotanto ja kulutus eivät täsmää, taajuus poikkeaa 50 hertsistä.

Tahtigeneraattorin taajuuden on oltava sama kuin verkon. Voimala voi vaikuttaa vaiheeseen, ei valita omaa taajuuttaan. Vaihtosähköpiirit menevät lukion keskeisten sisältöjen yli, joten tämä on syventävä osa.

## Mitä yksinkertaistetaan

Yksi vaihe kolmen sijasta, häviötön johto, yksi generaattori ja vahva verkko. Kaava ja 90 asteen raja menevät lukion keskeisten sisältöjen yli, mutta kuva toimii ilman kaavaakin.

## Työkalut

Käämit ja vuo (4, valmis), ympyräliike ja osoittimet (5), virtapiirit (1). Uusi fysiikkamoduuli: heiluriyhtälö generaattorille ja taajuudelle.

## Suomen luvut

Mikon toive 25.12.2026: julkisia lukuja Suomen verkosta ja uusien tuulivoimaloiden teholuokista (Piiparinmäki). Luvut ja lähteet ovat animaation README-tiedostossa.

## Lähteet

- Fingrid, sähköjärjestelmän matalan inertian hallinta (2018), <https://www.fingrid.fi/globalassets/dokumentit/fi/yhtio/toimikunnat/180612-sahkojarjestelman-matalan-inertian-hallinta.pdf>
- Fingrid, pohjoismaisen järjestelmän inertia, <https://fingrid.fi/en/electricity-market-information/InertiaofNordicpowersystem>
