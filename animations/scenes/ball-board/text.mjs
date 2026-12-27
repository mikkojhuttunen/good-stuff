// Words of the scene, English and Finnish.
export const TXT = {
  en: {
    titles: { paths: ['Where does the ball end?', 'Four rows of pegs, left or right at each'], many: ['One surprises, ten thousand do not', 'Balls on a board with ten rows'], spread: ['Four times the rows, twice the spread', 'Going further: towards the bell curve'], poll: ['How exact is a poll?', 'The same mathematics elsewhere: a thousand people'] },
    slow: () => '', right: 'steps to the right', chance: 'chance (%)', bin: 'bin', balls: 'balls (%)', one: 'ball', more: 'balls', expected: 'dots: calculated', rows: 'rows', from: 'distance from the middle (steps)', inUnits: 'distance / spread', scaled: 'chance × spread', rule: 'spread = √n / 2', define: 'spread: the typical distance from the middle', pollRule: '95 times in 100: ± 1/√n', ask: 'Do you like salty liquorice?', yes: 'yes', result: 'result of the poll (%)', truth: 'true 55 %',
    keys: {
      paths: ['At each peg the ball goes left or right by chance. Where will it end?', 'This time: right, left, right, left. The next ball takes another way.', 'The numbers count the ways to each peg: each is the sum of the two above.', 'Six ways of sixteen lead to the middle, only one to each edge.', 'Every way is equally likely. The middle wins as it has the most ways.'],
      many: ['Where does one ball land? Nobody can tell.', 'One ball says little. All of it is in a single bin.', 'A hundred balls: the hill begins to show.', 'A thousand balls: the bars are close to the calculated dots.', 'Ten thousand: each ball is still a surprise, but the hill is not.'],
      spread: ['A ball falls through four rows. How far from the middle does it get?', 'Four rows: the spread is one step.', 'Four times the rows: the spread only doubles.', 'Four times again: 64 rows, and the spread is four steps.', 'Measured in units of the spread, all of them follow the same bell curve.'],
      poll: ['55 % of a people like it. Does a poll of a thousand find that out?', 'One poll of a thousand people chosen by chance: not quite 55, but close.', 'Forty polls: nearly all are within three points of the truth.', 'With a hundred people the error can be ten points.', 'Ten times as exact takes a hundred times the people, all chosen by chance.'],
    },
  },
  fi: {
    titles: { paths: ['Mihin kuula päätyy?', 'Neljä nastariviä, joka rivillä vasen tai oikea'], many: ['Yksi yllättää, kymmenentuhatta ei', 'Kuulia laudalla, jossa on kymmenen riviä'], spread: ['Neljä kertaa rivejä, kaksi kertaa hajontaa', 'Syventävä: kohti kellokäyrää'], poll: ['Kuinka tarkka kysely on?', 'Sama matematiikka muualla: tuhat ihmistä'] },
    slow: () => '', right: 'askelia oikealle', chance: 'todennäköisyys (%)', bin: 'lokero', balls: 'kuulia (%)', one: 'kuula', more: 'kuulaa', expected: 'pisteet: laskettu', rows: 'riviä', from: 'etäisyys keskeltä (askelia)', inUnits: 'etäisyys / hajonta', scaled: 'todennäköisyys × hajonta', rule: 'hajonta = √n / 2', define: 'hajonta: tyypillinen etäisyys keskeltä', pollRule: '95 kertaa sadasta: ± 1/√n', ask: 'Pidätkö salmiakista?', yes: 'kyllä', result: 'kyselyn tulos (%)', truth: 'oikea 55 %',
    keys: {
      paths: ['Joka nastalla kuula menee sattumalta vasemmalle tai oikealle. Mihin se päätyy?', 'Tällä kertaa: oikea, vasen, oikea, vasen. Seuraava kuula menee toisin.', 'Luku kertoo reittien määrän nastalle: se on kahden yllä olevan summa.', 'Kuusi reittiä kuudestatoista vie keskelle, reunoille vain yksi.', 'Jokainen reitti on yhtä todennäköinen. Keskelle vie vain useampi reitti.'],
      many: ['Mihin yksi kuula putoaa? Kukaan ei voi tietää.', 'Yksi kuula kertoo vähän: se on kokonaan yhdessä lokerossa.', 'Sata kuulaa: kukkula alkaa näkyä.', 'Tuhat kuulaa: pylväät ovat lähellä laskettuja pisteitä.', 'Kymmenentuhatta: jokainen kuula on yhä yllätys, mutta kukkula ei ole.'],
      spread: ['Kuula putoaa neljän rivin läpi. Kuinka kauas keskeltä se päätyy?', 'Neljä riviä: hajonta on yksi askel.', 'Neljä kertaa enemmän rivejä: hajonta vain kaksinkertaistuu.', 'Vielä neljä kertaa: 64 riviä, ja hajonta on neljä askelta.', 'Kun yksikkönä on hajonta, kaikki noudattavat samaa kellokäyrää.'],
      poll: ['Kansasta 55 % pitää siitä. Selviääkö se tuhannen hengen kyselyllä?', 'Yksi kysely, tuhat arvottua ihmistä: ei aivan 55, mutta lähellä.', 'Neljäkymmentä kyselyä: lähes kaikki osuvat kolmen prosenttiyksikön päähän.', 'Sadalla ihmisellä virhe voi olla kymmenen prosenttiyksikköä.', 'Kymmenkertainen tarkkuus vaatii satakertaisen joukon, ja se on arvottava.'],
    },
  },
};
