# Miksi magneetti putoaa hitaasti kupariputkessa?

27.12.2026 · tila: drafted ([`copper-pipe`](../../../animations/scenes/copper-pipe/)) · moduuli FY7

- **Oppimistavoite:** liikkuva magneetti synnyttää putkeen virtoja, jotka jarruttavat sitä (Lenzin laki).
- **Kysymys katsojalle:** kupari ei tartu magneettiin. Mikä magneettia pidättelee?
- **Ydin:** `race`, `rings`, `balance`, `heat`, `metals`. **Syventävä:** `sky`, `brake`.
- **Yleistys:** sama liikeyhtälö kuin laskuvarjolla, mutta jarrutus kasvaa eri tavalla. F = k v lakkaa pätemästä suurella nopeudella.
- **Yhteys:** Lenzin laki `induction`, pyörrevirrat `two-hobs`, eksponenttifunktio `exponential/approach`.
- **Luokassa:** kupariputki, neodyymimagneetti ja samankokoinen messinkitulppa. Aika kellotetaan puhelimella ja verrataan laskettuun.
- **Malli:** `physics/eddy.mjs`, tarkistettu mitattuihin putoamisaikoihin.
