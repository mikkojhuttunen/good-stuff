// Words of the scene, English and Finnish.
export const TXT = {
  en: {
    titles: { shadow: ['Length times shadow', 'What does the dot product of two arrows measure?'], components: ['The same number from the components', 'And from the number, the angle'], many: ['Who has the same taste?', 'The same mathematics elsewhere: a survey of four people'] },
    slow: () => '', lengths: 'lengths: a is 5, b is 4', shadow: 'shadow (projection) of b on a:', angle: 'angle', formula: 'a • b = |a| |b| cos θ', x: 'x parts:', y: 'y parts:', right: 'zero: the arrows are at right angles', who: ['Aino', 'Eero', 'Oona', 'Veeti'], films: ['science fiction', 'comedy', 'horror', 'action', 'romance'], product: 'product', sum: 'sum', rule: 'cos θ = sum/(length × length)', use: ['Recommendations and text search can compare', 'lists of hundreds of numbers in the same way'],
    keys: {
      shadow: ['At 60 degrees the shadow of b is half of its length: 5 times 2 is 10.', 'In the same direction the product is greatest: 20.', 'At right angles there is no shadow, and the product is zero.', 'At more than 90 degrees the shadow points backwards: the product is negative.', 'The product follows the cosine of the angle.'],
      components: ['Two arrows as pairs of numbers. How does one calculate without measuring?', 'Multiply the x parts: 4 times 2 is 8.', 'Multiply the y parts and add: the dot product is 11.', 'Divide by the lengths: the angle is 42 degrees.', 'If the sum is zero, the angle is a right angle. No protractor needed.'],
      many: ['Four people rate five kinds of film from −2 to +2. Which two are most alike?', 'Aino and Eero: multiply line by line and add. The sum is −3: not alike.', 'The same for all six pairs. The angle tells how alike the two lists are.', 'Aino and Veeti: 36 degrees. Clearly the smallest angle, a similar taste.', 'The same calculation as for two arrows, in quite another matter.'],
    },
  },
  fi: {
    titles: { shadow: ['Pituus kertaa varjo', 'Mitä kahden vektorin pistetulo mittaa?'], components: ['Sama luku komponenteista', 'Ja luvusta saadaan kulma'], many: ['Kenellä on sama maku?', 'Sama matematiikka muualla: neljän hengen kysely'] },
    slow: () => '', lengths: 'pituudet: a on 5, b on 4', shadow: 'b:n varjo eli projektio a:lla:', angle: 'kulma', formula: 'a • b = |a| |b| cos θ', x: 'x-osat:', y: 'y-osat:', right: 'nolla: vektorit ovat kohtisuorassa', who: ['Aino', 'Eero', 'Oona', 'Veeti'], films: ['tieteiselokuvat', 'komediat', 'kauhu', 'toiminta', 'romantiikka'], product: 'tulo', sum: 'summa', rule: 'cos θ = summa/(pituus × pituus)', use: ['Suosittelu ja tekstihaku voivat verrata', 'satojen lukujen listoja samalla tavalla'],
    keys: {
      shadow: ['60 asteen kulmassa b:n varjo on puolet sen pituudesta: 5 kertaa 2 on 10.', 'Samaan suuntaan tulo on suurin: 20.', 'Kohtisuorassa varjoa ei ole, ja tulo on nolla.', 'Yli 90 asteen kulmassa varjo osoittaa taaksepäin: tulo on negatiivinen.', 'Tulo seuraa kulman kosinia.'],
      components: ['Kaksi vektoria lukupareina. Miten lasketaan mittaamatta?', 'Kerrotaan x-osat: 4 kertaa 2 on 8.', 'Kerrotaan y-osat ja lasketaan yhteen: pistetulo on 11.', 'Jaetaan pituuksilla: kulma on 42 astetta.', 'Jos summa on nolla, kulma on suora. Astelevyä ei tarvita.'],
      many: ['Neljä vastaajaa arvioi viisi elokuvalajia: −2…+2. Keillä on samanlaisin maku?', 'Aino ja Eero: kerrotaan riveittäin ja lasketaan yhteen. −3: ei samaa makua.', 'Sama kaikille kuudelle parille. Kulma kertoo, kuinka samanlaiset listat ovat.', 'Aino ja Veeti: 36 astetta. Selvästi pienin kulma, siis samanlainen maku.', 'Sama lasku kuin kahdelle nuolelle, mutta aivan toisessa asiassa.'],
    },
  },
};
