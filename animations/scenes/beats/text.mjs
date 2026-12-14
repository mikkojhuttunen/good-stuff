// Words of the scene beats, English and Finnish. titles[clip] = [title, subtitle].
export const TXT = {
  en: {
    titles: { beat: ['Two close tones make beats', 'The loudness rises and falls |f2 − f1| times a second'], intervals: ['Just against equal temperament', 'How far each piano interval is from the pure ratio'] },
    slow: f => 'Slow motion, ' + f + ' × real time', tone1: f => 'tone 1: ' + f + ' Hz', tone2: f => 'tone 2: ' + f + ' Hz', sum: 'both together: the loudness swells', beatRate: f => 'beats: ' + f + ' per second', formula: 'beat frequency = |f2 − f1|', slowed: 'Drawn slowed down: real tones are about 400 Hz', timeAxis: 'time (s)',
    centsAxis: 'equal − just (cents)', pick: (name, num, den, just, equal, beat) => name + ' ' + num + ':' + den + '   just ' + just + ' cents, piano ' + equal + ' cents, beats ' + beat + ' per second at 220 Hz', hint: 'Zero means the piano interval is pure', clock: s => 't = ' + s + ' s',
  },
  fi: {
    titles: { beat: ['Kaksi lähellä toisiaan olevaa ääntä lyö', 'Voimakkuus kasvaa ja vaimenee |f2 − f1| kertaa sekunnissa'], intervals: ['Puhdas viritys ja tasavireinen', 'Kuinka kaukana pianon intervallit ovat puhtaasta suhteesta'] },
    slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', tone1: f => 'ääni 1: ' + f + ' Hz', tone2: f => 'ääni 2: ' + f + ' Hz', sum: 'yhdessä: voimakkuus aaltoilee', beatRate: f => 'huojuntaa: ' + f + ' kertaa sekunnissa', formula: 'huojuntataajuus = |f2 − f1|', slowed: 'Piirretty hidastettuna: oikeat äänet ovat noin 400 Hz', timeAxis: 'aika (s)',
    centsAxis: 'tasavireinen − puhdas (senttiä)', pick: (name, num, den, just, equal, beat) => name + ' ' + num + ':' + den + '   puhdas ' + just + ' senttiä, piano ' + equal + ' senttiä, huojuntaa ' + beat + ' kertaa sekunnissa (220 Hz)', hint: 'Nolla tarkoittaa, että pianon intervalli on puhdas', clock: s => 't = ' + s + ' s',
  },
};
