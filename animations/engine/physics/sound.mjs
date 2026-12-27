// physics/sound: intensity and level, several sources, distance, two equal tones with a phase difference, safe listening time. SI units, levels in dB.
export const I0 = 1e-12, lg = Math.log10, level = I => 10 * lg(I / I0), intensity = L => I0 * 10 ** (L / 10);
export const together = levels => level(levels.reduce((s, L) => s + intensity(L), 0));                       // independent sources: the intensities add
export const atDistance = (L1, r) => level((intensity(L1) * 1) / (r * r));                                   // small source in the open, L1 at one metre: the same power on a sphere of area 4 pi r^2
export const tones = phi => 10 * lg(Math.max(1e-12, 2 + 2 * Math.cos(phi)));                                // two equal tones: change of level against one of them
export const safeHours = L => 40 * 2 ** (-(L - 80) / 3);                                                    // hours in a week, WHO and ITU: 80 dB for 40 h, half the time for every 3 dB
export const SOUNDS = [['whisper', 30], ['talk', 60], ['vacuum', 70], ['concert', 100]].map(([name, L]) => ({ name, L, I: intensity(L) }));
