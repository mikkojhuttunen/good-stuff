// Words of the scene, English and Finnish. Clips read them from e.T. titles[clip] = [title, subtitle], each under about 55 characters.
export const TXT = {
  en: { titles: { demo: ['Title: say the one idea', 'Subtitle: say what to watch'] }, slow: f => 'Slow motion, ' + f + ' × real time', clock: s => 't = ' + s + ' s' },
  fi: { titles: { demo: ['Otsikko: yksi ajatus', 'Alaotsikko: mitä katsotaan'] }, slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', clock: s => 't = ' + s + ' s' },
};
