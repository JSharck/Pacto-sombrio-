import {ACO, ARC, DETAIL, EYE, H, HATCH, L, MK, O, OSSO, OURO, P, PELE, SH, sumiSlashBackdrop} from './artHelpers';
import {rng} from './engine';

export interface CharacterArtSpec {
  seed: number;
  plate1: string;
  plate2: string;
  inkTint: string;
  accent: string;
  hi: string;
  dark: string;
  svg: string;
}

/**
 * Dynamic, high-energy shonen anime key-visual poses for the Player Hero and all 8 Guild Bosses.
 * Each character features asymmetric 3/4 martial/battle foreshortening reaching toward the camera,
 * expressive brush-weight ink contours, cel-shaded shadows, ink hatching, and fierce battle expressions.
 */
export const CHARACTER_ART_BY_ID: Record<string, CharacterArtSpec> = {
  // Protagonista / Invocador — investida frontal lançando selo arcano com a palma aberta para a câmera
  'hero-invocador': {
    seed: 101,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#152e5c',
    accent: '#28b4ff',
    hi: '#d9f4ff',
    dark: '#14234a',
    svg:
      ARC('M8 44q14-24 38-28M92 34q-8-18-24-22', 2) +
      // Flowing cloak flaring back in dynamic diagonal perspective
      P('M8 88l16-38 28-10 34 14 4 34z', '#221c42', 1.8) +
      SH('M48 40l38 14 4 34H44z', 0.44) +
      HATCH('M62 56l14 14M66 66l12 12', 1) +
      P('M12 52l18-16 12 16-16 14z', '#3e3070') +
      P('M20 50l10-8 4 10-8 6z', OURO) +
      // Tilted torso leaning forward
      P('M32 30c4-14 30-14 34 0l6 24-22 10-20-10z', '#171226', 1.8) +
      // Head in fierce 3/4 turn
      P('M35 28c2-11 22-12 24-1v14q-12 11-24 0z', PELE, 1.7) +
      SH('M49 24h10v17q-5 6-12 5z', 0.34) +
      MK('M36 38l4-2 2 4zM57 38l-4-2-2 4z', '$A', 0.92) +
      P('M27 33c-2-22 42-24 40 0l-6-10-8 7-6-11-8 9-6-8z', '#e2eaf8', 1.7) +
      SH('M48 17l14 5 5 11-9-8z', 0.32) +
      EYE(41, 34, 4.3, '$A', 1) +
      EYE(55, 34, 4.1, '$A', -1) +
      L('M44 45l7-1', '#3b1c24', 1.7) +
      // Foreshortened palm thrusting toward the camera
      ARC('M62 42q22 4 24 24', 2.1) +
      P('M58 58l14-12 14 4 8 10-4 8-12 6-14-4z', PELE, 2) +
      DETAIL('M70 54l10 6M74 60l8 5M68 62l10 6', 1.1) +
      O(77, 59, 4.5, '$A') +
      O(20, 22, 3, '$A') +
      H('M36 17q12-6 24 0', '#fff', 1.5),
  },

  // Boss 0 (Rank F): Pip, o Ladrão — salto baixo avançando com adaga enorme em primeiro plano
  'boss-pip': {
    seed: 202,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#59161b',
    accent: '#ff5d2e',
    hi: '#ffd5b3',
    dark: '#381016',
    svg:
      ARC('M6 60l24-30M94 42L72 18', 2.1) +
      P('M14 90l12-34 26-10 26 12 10 32z', '#3b1c26', 1.8) +
      SH('M50 46l28 12 10 32H48z', 0.44) +
      P('M24 24c4-18 44-18 46 0l8 24-28 12-28-10z', '#9e1c3a', 1.8) +
      SH('M52 14l18 10 8 24-26 10z', 0.36) +
      P('M36 25c2-10 22-10 24 0v13H36z', PELE, 1.65) +
      P('M35 36h26l-2 15-11 5-11-5z', '#1d1220', 1.65) +
      MK('M39 42h18l-2 4H41z', '$A', 0.9) +
      P('M34 27l6-10 8 7 8-9 6 11-14-4z', '#f59e0b') +
      EYE(41, 31, 4.2, '$A', 1) +
      EYE(55, 31, 4, '$A', -1) +
      // Huge foreshortened dagger lunging right at camera
      P('M8 78L52 44l10 10L24 88z', ACO, 2.2) +
      SH('M16 83l40-34 6 5-38 34z', 0.35) +
      P('M50 42l16 14-5 6-16-14z', OURO, 1.7) +
      P('M76 48l16-24 4 8-14 22z', ACO, 1.6) +
      H('M12 76L48 48', '#fff', 1.6),
  },

  // Boss 1 (Rank E): Grak, o Saqueador — punho tatuado avançando na câmera com machado brutal
  'boss-grak': {
    seed: 303,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#1b3d1c',
    accent: '#76cc24',
    hi: '#e2ffc2',
    dark: '#183316',
    svg:
      ARC('M6 34q18-22 40-22M92 22q10 18 2 42', 2) +
      P('M10 90l12-34 30-10 28 10 10 34z', '#4a3121', 1.8) +
      SH('M52 46l28 10 10 34H50z', 0.44) +
      P('M12 52l18-14 10 14-14 14z', OSSO, 1.7) +
      P('M18 38l-8-14 14 8z', OSSO, 1.6) +
      P('M34 30L10 18l18 22zM64 30l24-12-18 22z', '#5d934c') +
      P('M34 22c4-13 28-13 32 0l4 19-20 14-20-14z', '#68a354', 1.75) +
      SH('M52 14c8 1 12 4 14 8l4 19-18 12z', 0.34) +
      MK('M36 27l6 3-4 4zM62 27l-6 3 4 4z', '#173018', 0.92) +
      P('M46 4l4-4 4 4 3 16H43z', '#dc2626') +
      EYE(42, 31, 4.2, '#ffeb3b', 1) +
      EYE(57, 31, 4, '#ffeb3b', -1) +
      P('M40 46l3-7 4 7zM53 46l4-7 3 7z', OSSO) +
      L('M42 47h16', '#050309', 2.4) +
      // Massive foreshortened war-axe blade in foreground
      P('M64 34l28-18 6 28-22 14-10-12z', ACO, 2.2) +
      SH('M76 26l22-10-4 28-18 14z', 0.35) +
      P('M18 60l18-10 12 12-10 16-18-4z', '#68a354', 2) +
      MK('M24 60l8 4-6 6z', '#173018', 0.9) +
      DETAIL('M22 66h12M24 72h10', 1.1),
  },

  // Boss 2 (Rank D): Irmã Salgueiro — conjurando raízes e espirais da mata em escorço
  'boss-salgueiro': {
    seed: 404,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#0e3c2b',
    accent: '#2fd16c',
    hi: '#d2ffe2',
    dark: '#0f3622',
    svg:
      ARC('M10 34q-6 22 10 38M90 32q6 22-10 38', 1.8) +
      P('M14 90l12-36 24-8 26 10 12 34z', '#1f4d3b', 1.8) +
      SH('M52 46l24 10 12 34H50z', 0.42) +
      L('M36 22L20 4M26 11l-12 2M62 22L78 4M72 11l12 2', '#704926', 3.6) +
      O(20, 4, 3.4, '#86efac') +
      O(78, 4, 3.4, '#86efac') +
      P('M30 34c-2-22 40-22 38 0l6 28-12-8-14 6-14-6-12 8z', '#349168', 1.7) +
      P('M38 27c2-10 20-10 22 0v14q-11 11-22 0z', PELE, 1.65) +
      MK('M40 39l2-3 2 3zM58 39l-2-3-2 3z', '$A', 0.9) +
      EYE(43, 34, 4, '$A', 1) +
      EYE(55, 34, 4, '$A', -1) +
      L('M46 44q4 2.5 8 0', '#234a39', 1.5) +
      // Forward reaching root-gauntlet hand casting nature seal
      P('M58 58l14-12 16 6 6 10-8 10-18-2z', PELE, 1.9) +
      L('M66 56l14 6M70 64l14 4', '$A', 1.8) +
      O(80, 56, 4.5, '$A') +
      O(18, 52, 3.2, '$A'),
  },

  // Boss 3 (Rank C): Capitã Ossada — estocada diagonal com sabre apontado para a câmera
  'boss-ossada': {
    seed: 505,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#11303b',
    accent: '#42d9b8',
    hi: '#d4fff5',
    dark: '#102930',
    svg:
      ARC('M68 20q22 14 18 40M10 56q-6-20 10-32', 1.9) +
      P('M14 90l12-34 26-10 24 10 10 34z', '#29304a', 1.8) +
      SH('M52 46l24 10 10 34H50z', 0.44) +
      P('M42 52h16l-8 18z', OSSO) +
      P('M30 32c0-20 36-20 36 0l8 26-14-6h-24l-14 6z', '#d8e2ee', 1.7) +
      P('M37 28c2-10 20-10 22 0v14q-11 11-22 0z', '#f2edf6', 1.65) +
      P('M14 26l18-16 16 5 16-5 18 16-18 6H32z', '#1d1a2e', 1.8) +
      SH('M48 15l16-5 18 16-18 6H48z', 0.36) +
      P('M43 14l5-6 5 6-5 6z', OURO) +
      EYE(42, 34, 4.1, '$A', 1) +
      P('M50 30h10v7l-5 2-5-2z', '#08050c') +
      L('M37 28l22 5', '#050309', 1.9) +
      // Massive foreshortened cutlass thrusting toward bottom-right foreground
      P('M62 56L94 26l4 10-28 30z', ACO, 2.1) +
      P('M56 54l16 10-5 6-16-10z', OURO, 1.7) +
      H('M68 56l24-24', '#fff', 1.6),
  },

  // Boss 4 (Rank B): Morwen, a Bruxa Rubra — garra carmesim em escorço envolta em chamas arcanas
  'boss-morwen': {
    seed: 606,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#590c2b',
    accent: '#ff2b6e',
    hi: '#ffd1e1',
    dark: '#36091c',
    svg:
      ARC('M8 40q12-24 30-26M92 38q-10-20-26-22', 2) +
      P('M12 90l14-36 24-8 26 10 12 34z', '#611338', 1.8) +
      SH('M50 46l26 10 12 34H50z', 0.44) +
      P('M26 52l-10-20 18 10zM74 52l10-20-18 10z', '#be123c', 1.7) +
      P('M28 34c-2-22 42-22 40 0l10 28-14-6-16 8-16-8-14 6z', '#f43f5e', 1.75) +
      P('M37 27c2-10 20-10 22 0v14q-11 11-22 0z', PELE, 1.65) +
      MK('M38 39l3-2 1 4zM58 39l-3-2-1 4z', '$A', 0.9) +
      P('M36 18q12-10 24 0q-12-4-24 0z', OURO) +
      EYE(42, 34, 4.1, '#ff3377', 1) +
      EYE(54, 34, 4, '#ff3377', -1) +
      L('M44 45q4 3 8 0', '#881337', 1.6) +
      // Crimson flame claw reaching into foreground
      P('M12 58l18-10 12 10-8 14-18-2z', PELE, 1.9) +
      P('M14 54l-8-10 12 6zM26 48l-4-12 10 10z', '#be123c') +
      O(22, 42, 5, '$A') +
      O(82, 44, 4.2, '$A'),
  },

  // Boss 5 (Rank A): Ignar, o Ferreiro — descendo martelo colosal em diagonal sobre a câmera
  'boss-ignar': {
    seed: 707,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#591e0b',
    accent: '#ff6624',
    hi: '#ffe3b3',
    dark: '#381207',
    svg:
      ARC('M8 22q24-18 52-10M86 30q12 20 2 44', 2.1) +
      P('M8 90l12-36 30-10 30 10 12 36z', '#472a23', 1.8) +
      SH('M52 44l28 10 12 36H50z', 0.44) +
      P('M22 50h56l-6 18H28z', '#694035', 1.7) +
      P('M36 22c2-11 24-11 26 0v16H36z', '#e3ac91', 1.7) +
      MK('M37 28h5v3h-5zM56 28h5v3h-5z', '#9a3412', 0.85) +
      P('M33 18h32l-4 10-12-4-12 4z', ACO, 1.7) +
      P('M33 38l16 26 16-26-8 10-8-4-8 4z', '#fb923c', 1.7) +
      EYE(42, 31, 4, '#ffeb59', 1) +
      EYE(56, 31, 3.9, '#ffeb59', -1) +
      // Foreshortened massive forge hammer slamming forward
      P('M64 12l28 8-6 26-28-8z', '#64748b', 2.2) +
      SH('M78 16l14 4-6 26-14-4z', 0.38) +
      L('M72 42l-18 42', '#704928', 5) +
      O(50, 74, 4.5, '#ff9838') +
      H('M66 15l22 6', '#fff', 1.5),
  },

  // Boss 6 (Rank S): Sileno, o Arquimago — arcanista girando selo em escorço diante do rosto vendado
  'boss-sileno': {
    seed: 808,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#112c5c',
    accent: '#28c4ff',
    hi: '#d4f5ff',
    dark: '#0e224a',
    svg:
      L('M50 4a40 40 0 1 1-.1 0', '$A', 2.2) +
      ARC('M8 30q16-22 42-24M92 30q-16-22-42-24', 1.9) +
      P('M12 90l14-36 24-8 24 8 14 36z', '#1e326e', 1.8) +
      SH('M50 46l24 8 14 36H50z', 0.44) +
      P('M26 52l24 14 24-14-24-8z', OURO, 1.7) +
      P('M30 34c-2-24 42-24 40 0l8 30-14-8-14 6-14-6-14 8z', '#f1f5f9', 1.7) +
      P('M39 27c2-10 20-10 22 0v15q-11 10-22 0z', PELE, 1.65) +
      P('M37 30h26v7H37z', '#1e293b') +
      L('M40 33.5h20', '$A', 2) +
      O(50, 22, 3.8, '$A') +
      // Twin spell-casting hands pushing forward
      P('M14 58l16-10 10 10-8 14-16-2z', PELE, 1.9) +
      P('M86 58L70 48 60 58l8 14 16-2z', PELE, 1.9) +
      O(24, 48, 3.8, '$A') +
      O(76, 48, 3.8, '$A'),
  },

  // Boss 7 (Rank SS): Vharok, o Rei Cinzento — soberano investindo com garra e espada do vazio
  'boss-vharok': {
    seed: 909,
    plate1: '#fdfcf8',
    plate2: '#eee9dc',
    inkTint: '#2b0e52',
    accent: '#9c66ff',
    hi: '#ebd9ff',
    dark: '#210c40',
    svg:
      ARC('M6 48q12-28 32-36M94 48q-12-28-32-36', 2.2) +
      P('M8 90l14-40 28-10 28 10 14 40z', '#261a3b', 1.9) +
      SH('M50 40l28 10 14 40H50z', 0.45) +
      P('M18 46L4 18l24 16zM82 46L96 18 72 34z', '#4c267a', 1.8) +
      P('M28 34c-2-22 42-22 40 0l6 24-12-6-14 6-14-6-12 6z', '#d8e0eb', 1.75) +
      P('M36 26c2-11 22-11 24 0v15q-12 11-24 0z', '#efe7f2', 1.65) +
      MK('M38 38l4 3-3 4zM58 38l-4 3 3 4z', '$A', 0.92) +
      P('M31 20l5-14 7 9 5-13 5 13 7-9 5 14z', OURO, 1.6) +
      EYE(41, 33, 4.3, '$A', 1) +
      EYE(55, 33, 4.1, '$A', -1) +
      // Foreshortened void gauntlet thrusting forward + jagged shadow blade
      P('M64 56l20-10 12 10-8 18-18-2z', '#171026', 2.1) +
      P('M12 64L42 46l8 8-28 24z', ACO, 2) +
      O(78, 56, 4.6, '$A') +
      O(18, 16, 3.4, '$A') +
      H('M26 50l22 10 22-10', '#fff', 1.5),
  },
};

export const CHARACTER_ILLUSTRATIONS: Record<string, string> = {
  'hero-invocador': '/src/assets/images/hero_invocador_art_1797258482682.jpg',
  'boss-pip': '/src/assets/images/boss_pip_art_1797258483159.jpg',
  'boss-grak': '/src/assets/images/boss_grak_art_1798260657808.jpg',
  'boss-salgueiro': '/src/assets/images/boss_salgueiro_art_1798260658701.jpg',
  'boss-ossada': '/src/assets/images/boss_ossada_art_1798260658886.jpg',
  'boss-morwen': '/src/assets/images/boss_morwen_art_1798260660351.jpg',
  'boss-ignar': '/src/assets/images/boss_ignar_art_1798260661200.jpg',
  'boss-sileno': '/src/assets/images/boss_sileno_art_1798260661041.jpg',
  'boss-vharok': '/src/assets/images/rei_cinzento_art_1797258101995.jpg',
};

const cacheChar: Record<string, string> = {};

/**
 * Generates an individual shonen sumi-e anime character key visual with bold #040208 black ink contours.
 */
export function personagemArte(id: string): string {
  if (CHARACTER_ILLUSTRATIONS[id]) return CHARACTER_ILLUSTRATIONS[id];
  if (cacheChar[id]) return cacheChar[id];
  const spec = CHARACTER_ART_BY_ID[id] || CHARACTER_ART_BY_ID['hero-invocador'];
  const R = rng(spec.seed * 7919 + 31);
  const backdrop = sumiSlashBackdrop(spec.plate1, spec.plate2, spec.inkTint, spec.accent, R, -34);
  const painted = spec.svg
    .replace(/\$A/g, spec.accent)
    .replace(/\$H/g, spec.hi)
    .replace(/\$D/g, spec.dark)
    .replace(/\$B/g, 'url(#cb)');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" width="600" height="540" preserveAspectRatio="xMidYMid slice">
${backdrop}
<defs>
  <linearGradient id="cb" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${spec.hi}"/><stop offset=".45" stop-color="${spec.accent}"/><stop offset="1" stop-color="${spec.dark}"/></linearGradient>
  <filter id="ct" x="-18%" y="-18%" width="136%" height="136%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2.35" result="edge"/>
    <feComponentTransfer in="edge" result="solidEdge"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
    <feFlood flood-color="#05060a" result="ink"/>
    <feComposite in="ink" in2="solidEdge" operator="in" result="border"/>
    <feMerge><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
<g transform="translate(1 3) scale(.98)" filter="url(#ct)">${painted}</g>
</svg>`;

  return (cacheChar[id] = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27'));
}
