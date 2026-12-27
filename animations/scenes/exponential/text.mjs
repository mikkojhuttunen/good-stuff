// Words of the scene, English and Finnish.
export const TXT = {
  en: {
    titles: { factor: ['Equal steps, equal factor', 'The exponential function halves again and again'], natural: ['Where does the number e come from?', 'Going further: compare the height and the slope'], approach: ['Closer and closer to the limit', 'The gap shrinks by the same factor in every step'], caffeine: ['Coffee at four in the afternoon', 'The same mathematics elsewhere: how much is left at bedtime?'] },
    slow: () => '', match: [['step', 'four hours'], ['left', 'caffeine']], clock: 'time of day', mg: 'caffeine in the body (mg)', cups: 'two cups of coffee', halves: 'time to halve', bed: 'bedtime 23', atBed: 'left at 23', people: 'other people', half: '× ½', times: '×', steps: 'steps', left: 'left', height: 'height', slope: 'slope of the tangent', ratio: 'slope / height', now: 'done', gap: 'gap to the limit', step: 'each step leaves 37 % of the gap',
    keys: {
      factor: ['There are eight at the start. Half disappears in every step. When is it empty?', 'After one step there are four left.', 'Two steps leave two. The factor stays the same, the drop does not.', 'After five steps a quarter is left. It never gets to zero.', 'The curve also works between the steps: that is the exponential function.'],
      natural: ['Is the curve as steep as it is high? For the base 2 only 0.69 times.', 'With the base 3 the slope is 1.10 times the height.', 'In between is a base for which the slope equals the height: e = 2.718…', 'For e this holds at every point. At x = 1 both are 2.72.', 'The larger the value, the faster it grows.'],
      approach: ['The start is steep. Would the straight line reach the limit at x = 1?', 'At x = 1 the curve has covered 63 % of the way.', 'At x = 2 it has covered 86 %. Each step leaves 37 % of the gap.', 'At x = 3 it is at 95 %.', 'The limit is never reached, but soon nobody can tell the difference.'],
      caffeine: ['Two cups of coffee at 16. How much caffeine is left when you go to bed at 23?', 'In about four hours half of it is gone.', 'Equal times, equal factor: this is the exponential function.', 'Seven hours are 1.75 steps: 54 mg left, more than in half a cup.', 'The time to halve varies from two to eight hours. The calculation does not.'],
    },
  },
  fi: {
    titles: { factor: ['Tasavälein sama kerroin', 'Eksponenttifunktio puolittaa yhä uudelleen'], natural: ['Mistä luku e tulee?', 'Syventävä: vertaa korkeutta ja jyrkkyyttä'], approach: ['Yhä lähemmäs raja-arvoa', 'Ero pienenee joka askeleella samalla kertoimella'], caffeine: ['Kahvia kello neljä iltapäivällä', 'Sama matematiikka muualla: paljonko on jäljellä nukkumaan mennessä?'] },
    slow: () => '', match: [['askel', 'neljä tuntia'], ['jäljellä', 'kofeiini']], clock: 'kellonaika', mg: 'kofeiinia elimistössä (mg)', cups: 'kaksi kupillista kahvia', halves: 'puolittumisaika', bed: 'nukkumaan 23', atBed: 'jäljellä kello 23', people: 'muilla ihmisillä', half: '× ½', times: '×', steps: 'askelia', left: 'jäljellä', height: 'korkeus', slope: 'tangentin jyrkkyys', ratio: 'jyrkkyys / korkeus', now: 'kuljettu', gap: 'ero raja-arvoon', step: 'joka askel jättää erosta 37 %',
    keys: {
      factor: ['Alussa on kahdeksan. Joka askeleella puolet katoaa. Milloin se loppuu?', 'Yhden askeleen jälkeen on jäljellä neljä.', 'Kahden jälkeen kaksi. Kerroin pysyy samana, vähennys ei.', 'Viiden askeleen jälkeen on jäljellä neljäsosa. Nollaan ei päästä koskaan.', 'Käyrä toimii myös askelten välissä: se on eksponenttifunktio.'],
      natural: ['Onko käyrä yhtä jyrkkä kuin korkea? Kantaluvulla 2 vain 0,69-kertaisesti.', 'Kantaluvulla 3 jyrkkyys on 1,10 kertaa korkeus.', 'Välissä on kantaluku, jolla jyrkkyys on yhtä suuri kuin korkeus: e = 2,718…', 'Luvulla e näin on joka pisteessä. Kun x = 1, kumpikin on 2,72.', 'Mitä suurempi arvo, sitä nopeammin se kasvaa.'],
      approach: ['Alku on jyrkkä. Ehtisikö suora raja-arvoon kohdassa x = 1?', 'Kohdassa x = 1 käyrä on kulkenut matkasta 63 %.', 'Kohdassa x = 2 on kuljettu 86 %. Joka askel jättää erosta 37 %.', 'Kohdassa x = 3 ollaan 95 prosentissa.', 'Raja-arvoa ei saavuteta koskaan, mutta pian eroa ei enää huomaa.'],
      caffeine: ['Kaksi kuppia kahvia kello 16. Paljonko kofeiinia on jäljellä kello 23?', 'Noin neljässä tunnissa siitä häviää puolet.', 'Tasavälein sama kerroin: tämä on eksponenttifunktio.', 'Seitsemän tuntia on 1,75 askelta: 54 mg, enemmän kuin puolessa kupissa.', 'Puolittumisaika vaihtelee kahdesta kahdeksaan tuntiin. Lasku ei vaihtele.'],
    },
  },
};
