// Words of the scene pipes, English and Finnish. titles[clip] = [title, subtitle].
export const TXT = {
  en: {
    keys: {
      pressure: [
        "Find the displacement nodes in the two pipes.",
        "Where is the pressure change largest?",
        "The displacement has reversed direction.",
        "Compression has become rarefaction. What stayed fixed?",
      ],
      closed: [
        "Air at the closed end stays put.",
        "How much of a wavelength fits in the top pipe?",
        "All three odd harmonics cross equilibrium together.",
        "Why is the second harmonic missing?",
      ],
      open: [
        "The air can move at both open ends.",
        "Where is the displacement node of the lowest mode?",
        "The lowest mode crosses equilibrium. What about the second?",
        "Count the half wavelengths in each pipe.",
      ],
    },
    titles: { open: ['Air in a pipe open at both ends', 'Standing waves: 1, 2, 3 × the lowest pitch'], closed: ['Air in a pipe closed at one end', 'Only the odd harmonics fit: 1, 3, 5 × the lowest pitch'], pressure: ['Pressure and motion in a pipe', 'Where the air moves most, the pressure hardly changes'] },
    slow: f => 'Slow motion, ' + f + ' × real time', openEnd: 'open end', closedEnd: 'closed end', antinode: 'swings most', node: 'stays still',
    mode: (n, f) => n === 1 ? 'lowest: ' + f + ' Hz' : n + ' × lowest: ' + f + ' Hz', openPipe: 'open pipe, lowest note', closedPipe: 'closed pipe, lowest note', compress: 'compressed', rarefy: 'thinned out', dispCurve: 'how far the air moves (largest value)', presCurve: 'how much the pressure changes (largest value)', swap: 'Pressure is largest where the air moves least, and the other way round', note: 'Pipe length 0.5 m, speed of sound 343 m/s', dots: 'Dots are air: they slosh back and forth', clock: s => 't = ' + s + ' s',
  },
  fi: {
    keys: {
      pressure: [
        "Etsi kummankin putken siirtymän solmut.",
        "Missä paineen muutos on suurin?",
        "Siirtymän suunta on vaihtunut.",
        "Tihentymä vaihtui harventumaksi. Mikä pysyi paikallaan?",
      ],
      closed: [
        "Suljetun pään ilma pysyy paikallaan.",
        "Kuinka suuri osa aallonpituudesta mahtuu yläputkeen?",
        "Kaikki kolme paritonta osaääntä ohittavat tasapainon yhtä aikaa.",
        "Miksi toinen harmoninen osaääni puuttuu?",
      ],
      open: [
        "Ilma pääsee liikkumaan molemmissa avoimissa päissä.",
        "Missä on perusmuodon siirtymän solmu?",
        "Perusmuoto ohittaa tasapainon. Entä toinen värähtelymuoto?",
        "Laske kunkin putken puolikkaat aallonpituudet.",
      ],
    },
    titles: { open: ['Ilma molemmista päistä avoimessa putkessa', 'Seisovat aallot: 1, 2, 3 × matalin sävel'], closed: ['Ilma toisesta päästä suljetussa putkessa', 'Vain parittomat yläsävelet sopivat: 1, 3, 5 × matalin sävel'], pressure: ['Paine ja liike putkessa', 'Missä ilma liikkuu eniten, siellä paine muuttuu vähiten'] },
    slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', openEnd: 'avoin pää', closedEnd: 'suljettu pää', antinode: 'liikkuu eniten', node: 'pysyy paikallaan',
    mode: (n, f) => n === 1 ? 'matalin: ' + f + ' Hz' : n + ' × matalin: ' + f + ' Hz', openPipe: 'avoin putki, matalin sävel', closedPipe: 'suljettu putki, matalin sävel', compress: 'puristunut', rarefy: 'harventunut', dispCurve: 'kuinka pitkälle ilma liikkuu (suurin arvo)', presCurve: 'kuinka paljon paine muuttuu (suurin arvo)', swap: 'Paine muuttuu eniten siellä, missä ilma liikkuu vähiten, ja päinvastoin', note: 'Putken pituus 0,5 m, äänen nopeus 343 m/s', dots: 'Pisteet ovat ilmaa: se heilahtelee edestakaisin', clock: s => 't = ' + s + ' s',
  },
};
