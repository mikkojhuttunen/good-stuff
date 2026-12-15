// Words of the throws scene, English and Finnish. Clips read them from e.T.
export const TXT = {
  en: {
    titles: {
      up: ['Throw straight up', 'What is the acceleration at the very top?'],
      sideways: ['Dropped or thrown sideways', 'Which ball reaches the ground first?'],
      angle: ['Two launch angles, same range', 'Same speed, 30° and 60°. Where do they land?'],
      maxrange: ['The farthest throw', 'Same speed, 30°, 45° and 60°. Which goes farthest?'],
    },
    keys: {
      up: ['Thrown upward at 14 m/s. Gravity pulls down: 9.81 m/s².', 'Going up it slows down: 9.81 m/s less every second.', 'At the very top the speed is zero, but the acceleration is still 9.81 m/s² down.', 'Coming down it speeds up again, the same way.', 'Nearly back at the start: the speed is almost 14 m/s again, but downward.'],
      sideways: ['Two balls leave at the same moment: one dropped, one thrown sideways.', 'The same height, the same downward speed.', 'The sideways ball moves on at 10 m/s, and still falls exactly like the other.', 'Still level: the fall does not care about the sideways motion.', 'Both land together. Sideways speed does not change the fall time.'],
      angle: ['Same speed 20 m/s, two angles: 30° and 60°.', 'The steep throw climbs higher, the flat one flies straight on.', 'The flat throw lands first, after 2.04 s.', 'The steep throw is still up there.', 'It lands in the same place after 3.53 s: the same range 35.3 m.'],
      maxrange: ['Same speed 20 m/s, three angles: 30°, 45° and 60°.', 'The 45° throw has the best mix of height and forward speed.', 'The flat throw lands first, range 35.3 m.', 'The 45° throw lands farther: 40.8 m.', 'The steep throw lands where the flat one did. The farthest is 45°.'],
    },
    slow: f => 'Slow motion, ' + f + ' × real time', clock: s => 't = ' + s + ' s',
    vel: (v, up) => 'Velocity: ' + v + ' m/s' + (up === 0 ? '' : up > 0 ? ' up' : ' down'), acc: a => 'Acceleration: ' + a + ' m/s² down',
    velAxis: 'velocity v (m/s)', timeAxis: 't (s)', strobe: 'Positions every 0.25 s',
    red: 'Red', blue: 'Blue', side: v => ', sideways: ' + v + ' m/s', down: v => ': ' + v + ' m/s down', land: 'Both land after',
    speed: v => 'Launch speed ' + v + ' m/s', range: 'range', flight: 'time',
  },
  fi: {
    titles: {
      up: ['Heitto suoraan ylös', 'Mikä on kiihtyvyys aivan huipulla?'],
      sideways: ['Pudotus ja vaakaheitto', 'Kumpi pallo osuu ensin maahan?'],
      angle: ['Kaksi heittokulmaa, sama kantama', 'Sama nopeus, 30° ja 60°. Mihin ne osuvat?'],
      maxrange: ['Pisin heitto', 'Sama nopeus, 30°, 45° ja 60°. Mikä menee pisimmälle?'],
    },
    keys: {
      up: ['Heitetty ylös nopeudella 14 m/s. Painovoima vetää alas: 9,81 m/s².', 'Ylöspäin mennessä nopeus pienenee 9,81 m/s joka sekunti.', 'Aivan huipulla nopeus on nolla, mutta kiihtyvyys on yhä 9,81 m/s² alas.', 'Alas tullessa nopeus kasvaa taas samaan tahtiin.', 'Melkein takaisin lähtöpaikassa: nopeus on lähes 14 m/s, mutta alaspäin.'],
      sideways: ['Kaksi palloa lähtee yhtä aikaa: toinen pudotetaan, toinen heitetään sivuun.', 'Sama korkeus, sama nopeus alaspäin.', 'Sivuun heitetty pallo jatkaa 10 m/s ja putoaa silti aivan kuten toinen.', 'Yhä samalla tasolla: putoaminen ei välitä sivuttaisliikkeestä.', 'Molemmat osuvat maahan yhtä aikaa. Sivuttaisnopeus ei muuta putoamisaikaa.'],
      angle: ['Sama nopeus 20 m/s, kaksi kulmaa: 30° ja 60°.', 'Jyrkkä heitto nousee korkeammalle, loiva lentää suoraan eteenpäin.', 'Loiva heitto osuu ensin maahan, ajassa 2,04 s.', 'Jyrkkä heitto on vielä ilmassa.', 'Se osuu samaan paikkaan ajassa 3,53 s: sama kantama 35,3 m.'],
      maxrange: ['Sama nopeus 20 m/s, kolme kulmaa: 30°, 45° ja 60°.', '45° heitossa korkeus ja eteenpäin menevä nopeus ovat parhaassa suhteessa.', 'Loiva heitto osuu ensin maahan, kantama 35,3 m.', '45° heitto osuu kauemmas: 40,8 m.', 'Jyrkkä heitto osuu samaan paikkaan kuin loiva. Pisimmälle menee 45°.'],
    },
    slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', clock: s => 't = ' + s + ' s',
    vel: (v, up) => 'Nopeus: ' + v + ' m/s' + (up === 0 ? '' : up > 0 ? ' ylös' : ' alas'), acc: a => 'Kiihtyvyys: ' + a + ' m/s² alas',
    velAxis: 'nopeus v (m/s)', timeAxis: 't (s)', strobe: 'Paikat 0,25 s välein',
    red: 'Punainen', blue: 'Sininen', side: v => ', sivuttain: ' + v + ' m/s', down: v => ': ' + v + ' m/s alas', land: 'Molemmat osuvat maahan ajassa',
    speed: v => 'Lähtönopeus ' + v + ' m/s', range: 'kantama', flight: 'aika',
  },
};
