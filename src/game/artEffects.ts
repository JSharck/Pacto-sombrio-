import {ACO, ARC, DETAIL, H, HATCH, L, MK, O, OSSO, OURO, P, SH, sumiSlashBackdrop} from './artHelpers';
import {rng} from './engine';

interface AbilitySpec {
  seed: number;
  inkTint: string;
  accent: string;
  hi: string;
  dark: string;
  svg: string;
}

const ABILITY_SPECS: Record<string, AbilitySpec> = {
  provocar: {
    seed: 101,
    inkTint: '#163d7a',
    accent: '#fbbf24',
    hi: '#fef08a',
    dark: '#78350f',
    svg:
      ARC('M6 26q14-14 34-16M94 26q-14-14-34-16', 2) +
      P('M50 6l34 14v28c0 24-17 36-34 42C33 84 16 72 16 48V20z', '$B', 2) +
      SH('M50 6l34 14v28c0 24-17 36-34 42V6z', 0.36) +
      HATCH('M56 26l14 10M56 40l14 10M56 54l10 8', 1) +
      P('M50 17l22 9v21c0 15-11 24-22 29-11-5-22-14-22-29V26z', '$D', 1.6) +
      P('M50 28l11 13-5 15H44l-5-15z', '#fff', 1.4) +
      DETAIL('M32 28l18-7 18 7', 1.2) +
      H('M24 23l26-11', '#fff', 1.6),
  },
  impeto: {
    seed: 202,
    inkTint: '#0e346e',
    accent: '#38bdf8',
    hi: '#e0f2fe',
    dark: '#0c4a6e',
    svg:
      ARC('M4 32h34M2 50h28M10 74h42', 2.2) +
      P('M12 62L62 12l16 14-50 48-18 2z', '$B', 2) +
      SH('M26 74L78 26l-8-7-50 48z', 0.38) +
      HATCH('M42 54l10-10M52 44l10-10', 1) +
      P('M62 12l30-8-14 24z', '#fff', 1.6) +
      L('M10 24l20-8M8 66l24-8', '$A', 2) +
      H('M20 56L62 16', '#fff', 1.7),
  },
  voar: {
    seed: 303,
    inkTint: '#112f66',
    accent: '#38bdf8',
    hi: '#f0f9ff',
    dark: '#1e3a8a',
    svg:
      ARC('M12 78q38-18 76 0', 2) +
      P('M46 60C24 48 8 36 2 10c16 10 26 12 32 10C22 12 18 6 18 2c16 10 26 20 30 38z', '$B', 1.9) +
      P('M54 60C76 48 92 36 98 10c-16 10-26 12-32 10 12-8 16-14 16-18-16 10-26 20-30 38z', '$B', 1.9) +
      SH('M54 60C76 48 92 36 98 10c-10 20-24 34-44 50z', 0.34) +
      HATCH('M64 38l16-10M60 48l16-8', 1) +
      P('M50 34l8 22-8 18-8-18z', '#fff', 1.5) +
      H('M12 22l22 16M88 22L66 38', '#fff', 1.5),
  },
  escudo: {
    seed: 404,
    inkTint: '#122f66',
    accent: '#2563eb',
    hi: '#dbeafe',
    dark: '#1e3a8a',
    svg:
      ARC('M8 46q6-26 26-34M92 46q-6-26-26-34', 2) +
      P('M50 8l34 18v36L50 88 16 62V26z', '$D', 2) +
      SH('M50 8l34 18v36L50 88V8z', 0.36) +
      P('M50 17l25 14v27L50 78 25 58V31z', '$B', 1.8) +
      MK('M50 28l12 18-12 18-12-18z', '#eff6ff', 0.9) +
      H('M28 30l22-12 22 12', '#fff', 1.8) +
      O(50, 46, 5.5, '#fff'),
  },
  veneno: {
    seed: 505,
    inkTint: '#143b24',
    accent: '#65a30d',
    hi: '#ecfccb',
    dark: '#1a2e05',
    svg:
      ARC('M12 26q12-16 30-18M88 26q-12-16-30-18', 1.9) +
      P('M50 8c16 24 26 42 26 56a26 26 0 0 1-52 0c0-14 10-32 26-56z', '$B', 2) +
      SH('M50 8c16 24 26 42 26 56a26 26 0 0 1-26 26V8z', 0.36) +
      HATCH('M54 44l12 10M54 58l12 10', 1) +
      P('M34 14l8 26-10-14zM66 14l-8 26 10-14z', OSSO, 1.5) +
      O(41, 62, 4.4, '$H') +
      O(60, 72, 2.8, '$H') +
      H('M42 24q-8 18-10 34', '#fff', 1.5),
  },
  roubo: {
    seed: 606,
    inkTint: '#4d0e28',
    accent: '#e11d48',
    hi: '#ffe4e6',
    dark: '#881337',
    svg:
      ARC('M10 34q-6 24 14 40M90 34q6 24-14 40', 2) +
      P('M50 82C18 60 12 36 24 20c10-11 22-4 26 7 4-11 16-18 26-7 12 16 6 40-26 62z', '$B', 2) +
      SH('M50 27c4-11 16-18 26-7 12 16 6 40-26 62V27z', 0.38) +
      HATCH('M56 38l12 10M54 52l10 8', 1) +
      P('M32 34l7 18 5-11zM68 34l-7 18-5-11z', '#fff', 1.4) +
      O(50, 44, 3.6, '$H') +
      H('M24 28q8-8 16 0', '#fff', 1.5),
  },
  furia: {
    seed: 707,
    inkTint: '#4f1014',
    accent: '#dc2626',
    hi: '#fecaca',
    dark: '#7f1d1d',
    svg:
      ARC('M8 22l18 14M92 22L74 36M14 78l16-14M86 78L70 64', 2.1) +
      P('M50 4l13 24 28-11-13 25 20 17-28-2-20 29-20-29-28 2 20-17-13-25 28 11z', '$B', 2) +
      SH('M50 4l13 24 28-11-13 25 20 17-28-2-20 29V4z', 0.36) +
      P('M50 24l11 20-11 24-11-24z', '#fde047', 1.6) +
      MK('M50 34l5 10-5 12-5-12z', '#fff', 0.9),
  },
  atropelar: {
    seed: 808,
    inkTint: '#4f1e0a',
    accent: '#ea580c',
    hi: '#ffedd5',
    dark: '#7c2d12',
    svg:
      ARC('M10 22q40-14 80 0', 2) +
      P('M16 14h68l-9 34-25 16-25-16z', '$B', 2) +
      SH('M50 14h34l-9 34-25 16V14z', 0.38) +
      HATCH('M58 24l14 10M56 36l12 8', 1) +
      P('M8 70l24-16 18 9 18-9 24 16-14 18H22z', '#334155', 1.9) +
      L('M32 62l-18 16M68 62l18 16M50 64v20', '#fde047', 2.8) +
      H('M24 20h52', '#fff', 1.6),
  },
  duplo: {
    seed: 909,
    inkTint: '#112f66',
    accent: '#3b82f6',
    hi: '#ffffff',
    dark: '#1e3a8a',
    svg:
      ARC('M6 38q44-32 88 0', 2.2) +
      P('M12 10l14-4 60 68-8 8z', ACO, 2) +
      SH('M18 8l8-2 60 68-4 4z', 0.36) +
      P('M88 10l-14-4-60 68 8 8z', ACO, 2) +
      SH('M82 8l-8-2-60 68 4 4z', 0.36) +
      L('M8 66l20 20M92 66L72 86', OURO, 5) +
      H('M18 12l54 60M82 12L28 72', '#fff', 1.7) +
      O(50, 44, 4.5, '$A'),
  },
  regen: {
    seed: 1010,
    inkTint: '#0d3d2c',
    accent: '#10b981',
    hi: '#d1fae5',
    dark: '#064e3b',
    svg:
      ARC('M12 24q38-16 76 0', 1.9) +
      P('M50 8c20 20 22 48 0 74-22-26-20-54 0-74z', '$B', 2) +
      SH('M50 8c20 20 22 48 0 74V8z', 0.34) +
      P('M14 42c20 0 30 16 36 40-24-4-36-18-36-40z', '$B', 1.8) +
      P('M86 42c-20 0-30 16-36 40 24-4 36-18 36-40z', '$B', 1.8) +
      MK('M50 24c8 12 8 28 0 42-8-14-8-30 0-42z', '#ecfdf5', 0.85) +
      O(50, 44, 4.6, '#fff'),
  },
};

export type EffectVisualKind =
  | 'slash'
  | 'dano'
  | 'cura'
  | 'buff'
  | 'gelo'
  | 'escudo'
  | 'veneno'
  | 'roubo'
  | 'area'
  | 'armadilha'
  | 'invoca'
  | 'campo';

const sumiImpactStreaks =
  `<g opacity=".92">` +
  `<path d="M6 82L92 10" stroke="#040208" stroke-width="6.5" stroke-linecap="round"/>` +
  `<path d="M12 86L96 20" stroke="#163f75" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M4 70L76 6" stroke="#040208" stroke-width="2.4" stroke-linecap="round"/>` +
  `<circle cx="18" cy="22" r="3.4" fill="#040208"/>` +
  `<circle cx="82" cy="76" r="3.2" fill="#040208"/>` +
  `<circle cx="28" cy="78" r="2.2" fill="#163f75"/>` +
  `<circle cx="78" cy="18" r="2.4" fill="#163f75"/>` +
  `</g>`;

const EFFECT_SVG_BODY: Record<EffectVisualKind, string> = {
  slash:
    ARC('M6 72C26 20 62 6 96 18', 2.4) +
    P('M6 76C26 22 64 8 96 20c-22 6-48 24-70 64z', '$C', 2.1) +
    SH('M22 64C40 30 68 18 96 20c-22 6-48 24-70 64z', 0.34) +
    H('M14 68C34 28 60 16 88 20', '#fff', 2.5),
  dano:
    ARC('M12 18l16 14M88 18L72 32M12 82l16-14M88 82L72 68', 2.2) +
    P('M50 4l12 24 26-14-12 26 22 14-26 8 10 26-24-14-8 20-8-20-24 14 10-26-26-8 22-14-12-26 26 14z', '$C', 2.1) +
    SH('M50 4l12 24 26-14-12 26 22 14-26 8 10 26-24-14-8 20V4z', 0.32) +
    O(50, 48, 8.5, '#fff'),
  cura:
    ARC('M12 36q38-26 76 0', 1.9) +
    P('M39 10h22v26h26v22H61v26H39V58H13V36h26z', '$C', 2.1) +
    SH('M50 10h11v26h26v22H61v26H50z', 0.3) +
    O(22, 20, 4.2, '#fff') +
    O(80, 74, 3.8, '#fff'),
  buff:
    ARC('M14 26l12-14M86 26L74 12', 2.4) +
    P('M50 6l30 34H63v46H37V40H20z', '$C', 2.1) +
    SH('M50 6l30 34H63v46H50z', 0.32) +
    H('M34 34l16-18', '#fff', 1.8),
  gelo:
    ARC('M10 48q40-26 80 0', 1.9) +
    P('M50 4l12 24 22-10-12 24 22 8-22 8 12 24-22-10-12 24-12-24-22 10 12-24-22-8 22-8-12-24 22 10z', '$C', 2) +
    SH('M50 4l12 24 22-10-12 24 22 8-22 8 12 24-22-10-12 24V4z', 0.3) +
    O(50, 48, 6.5, '#fff'),
  escudo:
    ARC('M10 46q6-26 26-34M90 46q-6-26-26-34', 2) +
    P('M50 8l34 14v28c0 24-16 36-34 42C32 86 16 74 16 50V22z', '$C', 2.1) +
    SH('M50 8l34 14v28c0 24-16 36-34 42V8z', 0.34) +
    H('M28 28l22-9 22 9', '#fff', 2.4),
  veneno:
    P('M50 6c16 24 26 42 26 56a26 26 0 0 1-52 0c0-14 10-32 26-56z', '$C', 2.1) +
    SH('M50 6c16 24 26 42 26 56a26 26 0 0 1-26 26V6z', 0.34) +
    O(42, 62, 5.2, '#fff'),
  roubo:
    P('M50 84C18 62 10 38 22 22c10-12 22-4 28 8 6-12 18-20 28-8 12 16 4 40-28 62z', '$C', 2.1) +
    SH('M50 30c6-12 18-20 28-8 12 16 4 40-28 62V30z', 0.34) +
    O(40, 38, 4.8, '#fff'),
  area:
    ARC('M8 20l18 14M92 20L74 34M8 76l18-14M92 76L74 62', 2.2) +
    P('M50 6l10 22 24-6-12 22 22 10-24 8 8 24-22-12-6 22-6-22-22 12 8-24-24-8 22-10-12-22 24 6z', '$C', 2.1) +
    O(50, 48, 10, '#fff'),
  armadilha:
    P('M50 8l36 22v34L50 88 14 64V30z', '$C', 2.1) +
    SH('M50 8l36 22v34L50 88V8z', 0.34) +
    L('M24 24l52 48M76 24L24 72', '#fff', 3.6),
  invoca:
    ARC('M10 48q40-36 80 0M10 48q40 36 80 0', 2) +
    P('M50 4l12 34 34 12-34 12-12 34-12-34L4 50l34-12z', '$C', 2.1) +
    O(50, 50, 8.5, '#fff'),
  campo:
    ARC('M6 48q44-42 88 0M6 48q44 42 88 0', 2.3) +
    P('M50 8a42 42 0 1 1-.1 0z', '$C', 2.1) +
    SH('M50 8a42 42 0 0 1 0 84V8z', 0.34) +
    P('M50 20l20 28-20 28-20-28z', '#fff', 1.8) +
    O(50, 48, 5, '$C'),
};

const cacheAbility: Record<string, string> = {};
const cacheEffect: Record<string, string> = {};

/**
 * Generates a unique shonen sumi-e anime emblem on stark white paper with diagonal black & cobalt-blue
 * dry-brush strokes, ink splatters, and bold #040208 black anime ink contours for each ability.
 */
export function abilityArt(key: string): string {
  if (cacheAbility[key]) return cacheAbility[key];
  const spec = ABILITY_SPECS[key] || ABILITY_SPECS.furia;
  const R = rng(spec.seed * 7919 + 43);
  const backdrop = sumiSlashBackdrop('#ffffff', '#eaedf2', spec.inkTint, spec.accent, R, -36);
  const painted = spec.svg
    .replace(/\$A/g, spec.accent)
    .replace(/\$H/g, spec.hi)
    .replace(/\$D/g, spec.dark)
    .replace(/\$B/g, 'url(#ab)');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" width="180" height="162" preserveAspectRatio="xMidYMid slice">
${backdrop}
<defs>
  <linearGradient id="ab" x1="0" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${spec.hi}"/><stop offset=".45" stop-color="${spec.accent}"/><stop offset="1" stop-color="${spec.dark}"/></linearGradient>
  <filter id="at" x="-18%" y="-18%" width="136%" height="136%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2.35" result="edge"/>
    <feComponentTransfer in="edge" result="solidEdge"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
    <feFlood flood-color="#05060a" result="ink"/>
    <feComposite in="ink" in2="solidEdge" operator="in" result="border"/>
    <feMerge><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
<g transform="translate(8 6) scale(.84)" filter="url(#at)">${painted}</g>
</svg>`;

  return (cacheAbility[key] = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27'));
}

/**
 * Generates an individual shonen sumi-e anime combat/field effect sprite SVG data URI.
 */
export function effectArt(kind: EffectVisualKind, color = '#a87bff'): string {
  const cacheKey = `${kind}:${color}`;
  if (cacheEffect[cacheKey]) return cacheEffect[cacheKey];
  const body = (EFFECT_SVG_BODY[kind] || EFFECT_SVG_BODY.dano).replace(/\$C/g, color);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 96" width="180" height="172">
<defs>
  <filter id="ef" x="-26%" y="-26%" width="152%" height="152%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="edge"/>
    <feComponentTransfer in="edge" result="solidEdge"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
    <feFlood flood-color="#040208" result="ink"/>
    <feComposite in="ink" in2="solidEdge" operator="in" result="border"/>
    <feGaussianBlur in="solidEdge" stdDeviation="2.6" result="glowBlur"/>
    <feFlood flood-color="${color}" flood-opacity=".76" result="glowCol"/>
    <feComposite in="glowCol" in2="glowBlur" operator="in" result="glow"/>
    <feMerge><feMergeNode in="glow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
${sumiImpactStreaks}
<g filter="url(#ef)">${body}</g>
</svg>`;
  return (cacheEffect[cacheKey] = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27'));
}
