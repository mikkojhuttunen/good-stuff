// Words of the throws scene, English and Finnish. Clips read them from e.T.
export const TXT = {
  en: {
    titles: {
      up: ['Throw straight up', 'What is the acceleration at the very top?'],
      sideways: ['Dropped or thrown sideways', 'Which ball reaches the ground first?'],
      angle: ['Two launch angles, same range', 'Same speed, 30° and 60°. Where do they land?'],
      maxrange: ['The farthest throw', 'Same speed, 30°, 45° and 60°. Which goes farthest?'],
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
    slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', clock: s => 't = ' + s + ' s',
    vel: (v, up) => 'Nopeus: ' + v + ' m/s' + (up === 0 ? '' : up > 0 ? ' ylös' : ' alas'), acc: a => 'Kiihtyvyys: ' + a + ' m/s² alas',
    velAxis: 'nopeus v (m/s)', timeAxis: 't (s)', strobe: 'Paikat 0,25 s välein',
    red: 'Punainen', blue: 'Sininen', side: v => ', sivuttain: ' + v + ' m/s', down: v => ': ' + v + ' m/s alas', land: 'Molemmat osuvat maahan ajassa',
    speed: v => 'Lähtönopeus ' + v + ' m/s', range: 'kantama', flight: 'aika',
  },
};
