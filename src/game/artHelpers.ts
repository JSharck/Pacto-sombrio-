export const OSSO = '#efe7d6';
export const PELE = '#f4ccb8';
export const ACO = '#cfdbe8';
export const OURO = '#f2c144';

/** Bold outer anime ink contour shape */
export const P = (d: string, f = '$B', sw = 1.65) =>
  `<path d="${d}" fill="${f}" stroke="#050309" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;

/** Fine inner anatomy / muscle / armor ridge ink line (expressive brush weight contrast) */
export const DETAIL = (d: string, w = 0.95, c = '#050309') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".88"/>`;

/** Hard-edged high-contrast anime cel shadow */
export const SH = (d: string, op = 0.42) =>
  `<path d="${d}" fill="#080414" opacity="${op}" stroke="none"/>`;

/** Ink cross-hatch / calligraphy shadow flicks inside deep cel shadows */
export const HATCH = (d: string, w = 0.9) =>
  `<path d="${d}" fill="none" stroke="#050309" stroke-width="${w}" stroke-linecap="round" opacity=".62"/>`;

/** Stylized anime tribal / rune tattoo / armor crest marking */
export const MK = (d: string, f = '$D', op = 0.88) =>
  `<path d="${d}" fill="${f}" opacity="${op}" stroke="none"/>`;

/** Vibrant anime rim highlight */
export const H = (d: string, c = '#ffffff', w = 1.45) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".94"/>`;

/** Crisp black or glowing energy stroke */
export const L = (d: string, c = '$A', w = 1.85) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Aggressive tapered black motion / speed arc around foreshortened limbs & strikes */
export const ARC = (d: string, w = 1.65, c = '#050309') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity=".92"/>`;

/** High-contrast anime spark / energy flare with ink outline */
export const O = (x: number, y: number, r = 2.4, f = '$A') =>
  `<circle cx="${x}" cy="${y}" r="${r * 2.15}" fill="${f}" opacity=".34"/><circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="#050309" stroke-width="1"/><circle cx="${x - r * 0.26}" cy="${y - r * 0.26}" r="${r * 0.38}" fill="#fff"/>`;

/** Fierce dynamic shonen anime eye with calligraphy tapered brow, intense iris, and piercing catchlight */
export const EYE = (x: number, y: number, w = 5, f = '$A', dir: 1 | -1 = 1) => {
  const slope = dir * 1.45;
  return (
    `<path d="M${x - w * 0.72} ${y - 0.8 - slope * 0.45}q${w * 0.72} -2.5 ${w * 1.45} ${slope * 0.55}l${-w * 0.18} 2.5q${-w * 0.58} 1.45 ${-w * 1.15} -0.25z" fill="#fffdf9" stroke="#050309" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<circle cx="${x + dir * 0.3}" cy="${y + 0.25}" r="${w * 0.37}" fill="${f}" stroke="#050309" stroke-width=".65"/>` +
    `<circle cx="${x + dir * 0.3}" cy="${y + 0.25}" r="${w * 0.16}" fill="#050309"/>` +
    `<circle cx="${x - 0.55}" cy="${y - 0.35}" r="${w * 0.16}" fill="#fff"/>` +
    `<path d="M${x - w * 0.96} ${y - 1.2 - slope * 0.68}q${w * 0.9} -2.9 ${w * 1.85} ${slope * 0.85}l${-w * 0.15} 0.7q${-w * 0.85} -2.1 ${-w * 1.6} -0.5z" fill="#050309"/>`
  );
};

/**
 * Generates a stark textured pale/white promotional key-art canvas with aggressive diagonal
 * black + deep-blue sumi-e ink-wash brush strokes, ragged dry-brush bristle tails,
 * organic ink splatters, vertical paint drips, and dynamic action motion lines.
 */
export function sumiSlashBackdrop(
  _plateTop: string,
  _plateBot: string,
  inkTint: string,
  _accent: string,
  R: () => number,
  angleDeg = -37
): string {
  const sx = 50;
  const sy = 45;
  const rot = `rotate(${angleDeg} ${sx} ${sy})`;

  // Subtle cool paper texture specks over stark pale cool-white backdrop
  let paperGrain = '';
  for (let i = 0; i < 42; i++) {
    const gx = (R() * 100).toFixed(1);
    const gy = (R() * 90).toFixed(1);
    const gr = (0.28 + R() * 0.55).toFixed(2);
    paperGrain += `<circle cx="${gx}" cy="${gy}" r="${gr}" fill="#1a2233" opacity="${(0.05 + R() * 0.08).toFixed(2)}"/>`;
  }

  // Heavy sweeping diagonal dry-brush bands (jet black + deep cobalt blue #143d73) with crisp white bristle gaps
  let bands = '';
  const bandOffsets = [-21, -16, -10.5, -5, -1, 4.5, 10, 15.5, 20.5];
  for (let i = 0; i < bandOffsets.length; i++) {
    const y = 45 + bandOffsets[i] + (R() - 0.5) * 1.1;
    const thickness = i % 3 === 0 ? 5.6 : i % 2 === 0 ? 3.8 : 2.1;
    const len = 148 + R() * 24;
    const x1 = 50 - len / 2 + (R() - 0.5) * 10;
    const x2 = x1 + len;
    const isCobalt = i === 1 || i === 4 || i === 6;
    const col = isCobalt ? (i === 4 ? '#143d73' : '#0f2f5c') : i === 7 ? inkTint : '#06070c';
    // Main jagged bristle body + tapered edge splits for authentic dry-brush texture
    bands += `<path d="M${x1.toFixed(1)} ${(y - thickness * 0.42).toFixed(1)}Q50 ${(y - thickness * 0.62).toFixed(1)} ${x2.toFixed(1)} ${(y - thickness * 0.25).toFixed(1)}L${x2.toFixed(1)} ${(y + thickness * 0.34).toFixed(1)}Q50 ${(y + thickness * 0.62).toFixed(1)} ${x1.toFixed(1)} ${(y + thickness * 0.38).toFixed(1)}z" fill="${col}" opacity="${(0.86 + R() * 0.14).toFixed(2)}"/>`;
    // Crisp white dry-brush gap carving straight through thick bands
    if (thickness >= 3.8) {
      const gapY = y + (R() - 0.5) * 1.4;
      bands += `<path d="M${(x1 + 14).toFixed(1)} ${gapY.toFixed(1)}L${(x2 - 18).toFixed(1)} ${(gapY + (R() - 0.5) * 0.9).toFixed(1)}" stroke="#f6f8fb" stroke-width="${(0.55 + R() * 0.85).toFixed(2)}" stroke-linecap="round" opacity=".92"/>`;
    }
  }

  // Secondary razor-sharp parallel speed streaks along the diagonal slash
  for (let i = 0; i < 16; i++) {
    const offY = (R() - 0.5) * 58;
    const y = 45 + offY;
    const x1 = -16 + R() * 34;
    const len = 46 + R() * 88;
    const col = i % 4 === 0 ? '#143d73' : '#06070c';
    const w = (0.45 + R() * 1.15).toFixed(2);
    bands += `<line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x1 + len).toFixed(1)}" y2="${(y + (R() - 0.5) * 0.7).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${(0.75 + R() * 0.25).toFixed(2)}"/>`;
  }

  // Organic clustered sumi-e ink splatter bursts (matches authentic manga/promo brush splashes)
  let splatters = '';
  const clusters: [number, number][] = [
    [22 + (R() - 0.5) * 12, 22 + (R() - 0.5) * 10],
    [76 + (R() - 0.5) * 12, 66 + (R() - 0.5) * 10],
    [26 + (R() - 0.5) * 10, 68 + (R() - 0.5) * 10],
    [74 + (R() - 0.5) * 10, 26 + (R() - 0.5) * 10],
  ];
  for (const [cx, cy] of clusters) {
    // Primary splash blob
    splatters += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(2.1 + R() * 1.9).toFixed(2)}" fill="#06070c" opacity=".92"/>`;
    for (let j = 0; j < 11; j++) {
      const ang = R() * Math.PI * 2;
      const dist = 2.5 + R() * 15;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist;
      const rad = j < 3 ? 0.95 + R() * 1.15 : 0.35 + R() * 0.75;
      const col = j % 5 === 0 ? '#143d73' : '#06070c';
      splatters += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${rad.toFixed(2)}" fill="${col}" opacity="${(0.8 + R() * 0.2).toFixed(2)}"/>`;
    }
  }

  // Sharp diagonal impact flicks
  let flicks = '';
  for (let i = 0; i < 8; i++) {
    const fx = (6 + R() * 82).toFixed(1);
    const fy = (12 + R() * 64).toFixed(1);
    const flen = (10 + R() * 20).toFixed(1);
    const col = i % 3 === 0 ? '#143d73' : '#06070c';
    flicks += `<line x1="${fx}" y1="${fy}" x2="${(Number(fx) + Number(flen)).toFixed(1)}" y2="${(Number(fy) - Number(flen) * 0.75).toFixed(1)}" stroke="${col}" stroke-width="${(0.65 + R() * 0.85).toFixed(2)}" stroke-linecap="round" opacity=".88"/>`;
  }

  return (
    `<linearGradient id="plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9fafc"/><stop offset=".6" stop-color="#f2f5f9"/><stop offset="1" stop-color="#e5eaf1"/></linearGradient>` +
    `<rect width="100" height="90" fill="url(#plate)"/>` +
    paperGrain +
    `<g transform="${rot}">` +
    bands +
    `</g>` +
    splatters +
    flicks
  );
}
