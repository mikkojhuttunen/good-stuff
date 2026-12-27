# Voimat ja liike: Beamer-kalvot

- **Aihe:** voimat ja liike, Newtonin lait, kitka, jarrutusmatka ja ilmanvastus
- **Taso:** lukio, FY4. Klippi `fall` on syventävä.
- **Kieli:** suomi. 38 sivua (9 kalvoa, joissa napsautus vie eteenpäin) ja 9-sivuinen moniste.

## Rakentaminen

```bash
bash build.sh
```

Tarvitaan `node`, `rsvg-convert` ja `xelatex`. Komento tekee kuvat kohtauksesta, hahmopaikat tiedostosta `characters.json`, tekstit tiedostosta `../text.mjs` sekä tiedostot `slides.pdf` ja `handout.pdf`. Niitä ja välitiedostoja (`slots.tex`, `clips.tex`, `build/`) ei tallenneta repoon.

`characters.json` tehdään kohtauksen elelistasta komennolla `node make-json.mjs --write`. Testi vertaa niitä.

## Oikeat hahmot yksityisessä versiossa

Vaihda `slides.tex`-tiedostossa `\usepackage{character-slot}` hahmo-ohjeen mukaan. `characters.json` ja `\SMScene` pysyvät ennallaan.

## Kesken

- Puhujan muistiinpanoja ei ole.
- Hahmo on paikkamerkki. Tarkista asettelu uudelleen, kun oikea hahmo on paikallaan.
