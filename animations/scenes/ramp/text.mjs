// Words of the ramp scene, English and Finnish. Clips read them from e.T.
export const TXT = {
  en: {
    titles: { blocks: ['Energy on a ramp', 'Same drop, three paths. Which is fastest at the bottom?'], liquid: ['A rolling can with a liquid inside', 'Same slope, same can. Does the liquid matter?'] },
    slow: f => 'Slow motion, ' + f + ' × real time', clock: s => 't = ' + s + ' s',
    names: ['Straight', 'Steep first', 'Flat first'], speed: (n, v) => n + ': ' + v + ' m/s', arrived: t => ', at the bottom after ' + t + ' s',
    pot: 'Potential', kin: 'Kinetic', total: 'Total',
    thin: 'Thin liquid (like water)', thick: 'Thick liquid (like syrup)', thinShort: 'Thin', thickShort: 'Thick', arrivesAfter: t => ': bottom after ' + t + ' s',
    vAxis: 'speed v (m/s)', tAxis: 't (s)', where: 'Energy given up by gravity', wall: 'Can wall moving', liq: 'Liquid moving', heat: 'Heat',
  },
  fi: {
    titles: { blocks: ['Energia rinteessä', 'Sama pudotus, kolme rataa. Mikä on nopein alhaalla?'], liquid: ['Vierivä purkki, sisällä nestettä', 'Sama kaltevuus, sama purkki. Onko nesteellä väliä?'] },
    slow: f => 'Hidastettu, ' + f + ' × oikea nopeus', clock: s => 't = ' + s + ' s',
    names: ['Suora', 'Jyrkkä ensin', 'Loiva ensin'], speed: (n, v) => n + ': ' + v + ' m/s', arrived: t => ', alhaalla ajassa ' + t + ' s',
    pot: 'Potentiaali', kin: 'Liike', total: 'Yhteensä',
    thin: 'Ohut neste (kuin vesi)', thick: 'Paksu neste (kuin siirappi)', thinShort: 'Ohut', thickShort: 'Paksu', arrivesAfter: t => ': alhaalla ajassa ' + t + ' s',
    vAxis: 'nopeus v (m/s)', tAxis: 't (s)', where: 'Painovoiman luovuttama energia', wall: 'Purkin seinä liikkuu', liq: 'Neste liikkuu', heat: 'Lämpö',
  },
};
