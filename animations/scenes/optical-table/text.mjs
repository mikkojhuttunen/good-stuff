// Words of the scene, English and Finnish.
export const TXT = {
  en: {
    titles: { view: ['From the drawing to the lab', 'A Michelson interferometer on an optical table'], tilt: ['Tilt a mirror, steer the beam', 'The beam turns twice as much as the mirror'] },
    slow: () => 'The motion is slowed down to follow it by eye',
    laser: 'laser', bs: 'beamsplitter', mirror: 'mirror', detector: 'detector', mirrorTurns: 'mirror turns', beamTurns: 'beam turns',
    keys: {
      view: ['The plan view shows where the parts stand and where the light goes.', 'The same set-up seen from the side: every part stands on a post.', 'The beamsplitter sends half of the light to each mirror.', 'The mirrors send both halves back to the beamsplitter.', 'Part of the light goes to the detector, the rest returns to the laser.'],
      tilt: ['The mirror stands at 45° and sends the beam to the middle of the screen.', 'The mirror turns a little. Which way does the spot move, and how far?', 'The mirror has turned 8° and the beam 16°.', 'Back at 45°, the beam returns to the middle.', 'Turned the other way, the beam again moves by twice the angle.'],
    },
  },
  fi: {
    titles: { view: ['Piirroksesta laboratorioon', 'Michelsonin interferometri optisella pöydällä'], tilt: ['Käännä peiliä, ohjaa sädettä', 'Säde kääntyy kaksi kertaa niin paljon kuin peili'] },
    slow: () => 'Liike on hidastettu silmin seurattavaksi',
    laser: 'laser', bs: 'säteenjakaja', mirror: 'peili', detector: 'ilmaisin', mirrorTurns: 'peili kääntyy', beamTurns: 'säde kääntyy',
    keys: {
      view: ['Ylhäältä näkyy, missä osat ovat ja mihin valo kulkee.', 'Sama asetelma sivulta: jokainen osa seisoo tolpan päällä.', 'Säteenjakaja lähettää puolet valosta kummallekin peilille.', 'Peilit palauttavat molemmat puolikkaat säteenjakajaan.', 'Osa valosta menee ilmaisimeen, loput palaa laseriin.'],
      tilt: ['Peili on 45 asteen kulmassa ja ohjaa säteen varjostimen keskelle.', 'Peili kääntyy hieman. Mihin suuntaan ja kuinka paljon täplä siirtyy?', 'Peili on kääntynyt 8° ja säde 16°.', 'Kun peili palaa 45 asteeseen, säde palaa keskelle.', 'Toiseen suuntaankin säde kääntyy kaksinkertaisen kulman.'],
    },
  },
};
