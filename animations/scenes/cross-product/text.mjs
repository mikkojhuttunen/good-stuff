// Words of the scene, English and Finnish.
export const TXT = {
  en: {
    titles: { area: ['The cross product measures area', 'When is it largest?'], normal: ['The product is perpendicular to both', 'Which way does a × b point?'], volume: ['One step further: volume', 'What happens when c leans?'], field: ['How large is the field?', 'The same mathematics elsewhere: an area from the corners'] },
    slow: () => '', match: [['a and b', 'corner to corner'], ['half the area', 'triangle']], corners: 'corners from the map (m)', half: '½', sum: 'triangles together', sign: 'one triangle turns the other way: minus', angle: 'angle from a to b', product: '|a||b| sin α', check: 'perpendicular to both:', base: 'area of the base', height: 'height', volume: 'volume',
    keys: {
      area: ['Two vectors span a parallelogram. At what angle is its area largest?', 'At a right angle: 4 × 3 = 12.', 'At 150° the area is the same as at 30°: 6.', 'Side by side in opposite directions: no area, the product is zero.', 'Past 180° the sign changes: the product points into the page.'],
      normal: ['a and b lie in a plane. Which vector is perpendicular to both?', 'a × b stands straight up. Its length is the area, 10.4.', 'A narrower parallelogram gives a shorter arrow.', 'In the other order it points down: b × a = −(a × b).', 'Right hand: fingers from the first vector to the second, thumb shows the way.'],
      volume: ['The base has the area |a × b| = 12 and the height is 3: volume 36.', 'c leans, but the height stays the same. So does the volume.', 'Half the height, half the volume: 18.', 'c lies in the plane of a and b: no volume, (a × b) ∙ c = 0.', 'So the product also tells whether three vectors lie in one plane.'],
      field: ['A field with five corners. How large is it, when it is not a rectangle?', 'The map gives the coordinates of the corners in metres.', 'Half of a × b is the area of one triangle: 1100 square metres.', 'Three triangles fill the field: 3525 square metres.', 'A dent in the field: one product is negative and takes away the extra part.'],
    },
  },
  fi: {
    titles: { area: ['Ristitulo mittaa pinta-alaa', 'Milloin se on suurin?'], normal: ['Tulo on kohtisuorassa kumpaakin vastaan', 'Mihin a × b osoittaa?'], volume: ['Askel pidemmälle: tilavuus', 'Mitä tapahtuu, kun c kallistuu?'], field: ['Kuinka suuri pelto on?', 'Sama matematiikka muualla: pinta-ala kulmista'] },
    slow: () => '', match: [['a ja b', 'kulmasta kulmaan'], ['puolet alasta', 'kolmio']], corners: 'kulmat kartalta (m)', half: '½', sum: 'kolmiot yhteensä', sign: 'yksi kolmio kiertää toisin päin: miinus', angle: 'kulma a:sta b:hen', product: '|a||b| sin α', check: 'kohtisuorassa kumpaakin vastaan:', base: 'pohjan pinta-ala', height: 'korkeus', volume: 'tilavuus',
    keys: {
      area: ['Kaksi vektoria virittää suunnikkaan. Millä kulmalla sen ala on suurin?', 'Suorassa kulmassa: 4 × 3 = 12.', 'Kun kulma on 150°, ala on sama kuin 30 asteessa: 6.', 'Vastakkaisiin suuntiin samalla suoralla: ei alaa, tulo on nolla.', 'Yli 180 asteen merkki vaihtuu: tulo osoittaa kuvan sisään.'],
      normal: ['a ja b ovat tasossa. Mikä vektori on kohtisuorassa kumpaakin vastaan?', 'a × b nousee suoraan ylös. Sen pituus on suunnikkaan ala, 10,4.', 'Kapeampi suunnikas antaa lyhyemmän nuolen.', 'Toisessa järjestyksessä se osoittaa alas: b × a = −(a × b).', 'Oikea käsi: sormet ensimmäisestä vektorista toiseen, peukalo näyttää suunnan.'],
      volume: ['Pohjan ala on |a × b| = 12 ja korkeus 3: tilavuus 36.', 'c kallistuu, mutta korkeus pysyy samana. Niin myös tilavuus.', 'Puolet korkeudesta, puolet tilavuudesta: 18.', 'c on a:n ja b:n tasossa: ei tilavuutta, (a × b) ∙ c = 0.', 'Tulo kertoo siis myös, ovatko kolme vektoria samassa tasossa.'],
      field: ['Pellossa on viisi kulmaa. Kuinka suuri se on, kun se ei ole suorakulmio?', 'Kartta kertoo kulmien koordinaatit metreinä.', 'Puolet tulosta a × b on yhden kolmion ala: 1100 neliömetriä.', 'Kolme kolmiota täyttää pellon: 3525 neliömetriä.', 'Pellossa on lovi: yksi tulo on negatiivinen ja vähentää ylimääräisen osan.'],
    },
  },
};
