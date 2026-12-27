# Lämpövoimala, kaukolämpö ja lämpövarastot

26.12.2026 · tila: drafted ([`heat-plant`](../../../animations/scenes/heat-plant/)) · moduulit FY2 ja FY3, syventävä osa yli lukion ja MAA6

- **Oppimistavoite:** lämmöstä vain osa voi muuttua työksi, ja lämpötilat määräävät rajan. Loppu lämpö ei ole pakosta hukkaa.
- **Kysymys katsojalle:** miksi kaikki lämpö ei muutu sähköksi?
- **Ydin:** `plant`, `district` (FY2, hyötysuhde) ja `store` (FY3). **Syventävä:** `disorder`, `carnot`, `pump` ja `hurry`; kiertoprosessit eivät ole FY3:n keskeistä sisältöä.
- **Yleistys:** suurin teho löytyy derivaatan nollakohdasta (MAA6). Sattuma ja suuret joukot: `ball-board` (MAA8). Koon laki: tilavuus kasvaa kuutiona, pinta neliönä.
- **Esimerkit (Mikon toive 25.12.):** lämpövarasto kalliossa (Vantaa), sähkökattilat ja kaukolämpö. Pornaisten hiekka-akku on jo animaatiossa `water-wind`.
- **Työkalu:** `boiler.mjs`. **Luvut:** Vantaan Energia, Energiateollisuus.
