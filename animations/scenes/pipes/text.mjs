// Words of the scene pipes, English and Finnish. titles[clip] = [title, subtitle].
export const TXT = {
  en: {
    titles: { open: ['Air in a pipe open at both ends', 'Standing waves: 1, 2, 3 × the lowest pitch'], closed: ['Air in a pipe closed at one end', 'Only the odd harmonics fit: 1, 3, 5 × the lowest pitch'] },
    slow: f => 'Slow motion, ' + f + ' × real time', openEnd: 'open end', closedEnd: 'closed end', antinode: 'swings most', node: 'stays still',
    mode: (n, f) => n === 1 ? 'lowest: ' + f + ' Hz' : n + ' × lowest: ' + f + ' Hz', note: 'Pipe length 0.5 m, speed of sound 343 m/s', dots: 'Dots are air: they slosh back and forth', clock: s => 't = ' + s + ' s',
  },
  fi: {
    titles: { open: ['Ilma molemmista päistä avoimessa putkessa', 'Seisovat aallot: 1, 2, 3 × matalin sävel'], closed: ['Ilma toisesta päästä suljetussa putkessa', 'Vain parittomat yläsävelet sopivat: 1, 3, 5 × matalin sävel'] },
    slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', openEnd: 'avoin pää', closedEnd: 'suljettu pää', antinode: 'liikkuu eniten', node: 'pysyy paikallaan',
    mode: (n, f) => n === 1 ? 'matalin: ' + f + ' Hz' : n + ' × matalin: ' + f + ' Hz', note: 'Putken pituus 0,5 m, äänen nopeus 343 m/s', dots: 'Pisteet ovat ilmaa: se heilahtelee edestakaisin', clock: s => 't = ' + s + ' s',
  },
};
