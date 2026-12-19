// Words of the scene timbre, English and Finnish. titles[clip] = [title, subtitle].
export const TXT = {
  en: {
    keys: {
      shapes: [
        "Which waves contain even harmonics?",
        "Compare the third harmonic in the two lower rows.",
        "Half a cycle later, which waves have reversed sign?",
        "The waveforms shift. Why do the bar heights stay fixed?",
      ],
      build: [
        "The fundamental alone gives a sine wave.",
        "What has the second harmonic changed?",
        "Four harmonics make the edge steeper.",
        "Eight harmonics still leave ripples near the jump.",
      ],
    },
    titles: { build: ['A note is a sum of harmonics', 'Add one harmonic at a time: the shape of the wave changes, the pitch does not'], shapes: ['Same pitch, different tone colour', 'The harmonics decide how the note sounds'] },
    slow: f => 'Slow motion, ' + f + ' × real time', spectrum: 'strength of each harmonic', wave: 'sum of the harmonics', harmonic: n => n === 1 ? 'harmonic 1: the pitch' : 'harmonic ' + n + ' = ' + n + ' × the pitch',
    count: n => n === 1 ? '1 harmonic' : n + ' harmonics', harmAxis: 'harmonic number', timeAxis: 'one period', ampAxis: 'amplitude', sawtooth: 'sawtooth: all harmonics, 1/n', square: 'square: odd harmonics, 1/n', triangle: 'triangle: odd harmonics, 1/n²', note: 'Pitch = the first harmonic', target: 'full sum', clock: s => 't = ' + s + ' s',
  },
  fi: {
    keys: {
      shapes: [
        "Missä aalloissa on parillisia harmonisia osaääniä?",
        "Vertaa kahden alimman rivin kolmatta osaääntä.",
        "Minkä aaltojen merkki vaihtui puolessa jaksossa?",
        "Aallot siirtyvät. Miksi pylväiden korkeudet eivät muutu?",
      ],
      build: [
        "Pelkkä perustaajuus tuottaa siniaallon.",
        "Mitä toinen harmoninen osaääni muutti?",
        "Neljä osaääntä jyrkentää reunaa.",
        "Kahdeksallakin osaäänellä hyppykohdan lähellä näkyy värähtelyä.",
      ],
    },
    titles: { build: ['Sävel on yläsävelten summa', 'Lisää yläsävel kerrallaan: aallon muoto muuttuu, korkeus ei'], shapes: ['Sama korkeus, eri äänenväri', 'Yläsävelet ratkaisevat miltä sävel kuulostaa'] },
    slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', spectrum: 'yläsävelten voimakkuus', wave: 'yläsävelten summa', harmonic: n => n === 1 ? 'yläsävel 1: sävelkorkeus' : 'yläsävel ' + n + ' = ' + n + ' × sävelkorkeus',
    count: n => n === 1 ? '1 yläsävel' : n + ' yläsäveltä', harmAxis: 'yläsävelen numero', timeAxis: 'yksi jakso', ampAxis: 'amplitudi', sawtooth: 'saha: kaikki yläsävelet, 1/n', square: 'neliö: parittomat, 1/n', triangle: 'kolmio: parittomat, 1/n²', note: 'Sävelkorkeus = ensimmäinen yläsävel', target: 'täysi summa', clock: s => 't = ' + s + ' s',
  },
};
