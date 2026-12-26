import {CHARACTER_ART_BY_ID, personagemArte} from './artCharacters';
import {CREATURE_ART_BY_ID} from './artCreatures';
export {abilityArt, effectArt, type EffectVisualKind} from './artEffects';
export {personagemArte} from './artCharacters';
import {ARC, sumiSlashBackdrop} from './artHelpers';
import {abilityOverlaySvg, FIELD_ART_BY_ID, SPELL_TRAP_ART_BY_ID} from './artSpells';
import {CARTAS, ELEM, type CardDef, type ElementKey} from './cards';
import {rng} from './engine';

export const ASSETS = {
  arenaBoard: '/src/assets/images/arena_obsidian_board_1797216502986.jpg',
  boosterRelic: '/src/assets/images/booster_pack_relic_1797216502453.jpg',
  cardBack: '/src/assets/images/card_back_obsidian_1797217660573.jpg',
} as const;

export const CARD_ILLUSTRATIONS: Record<string, string> = {
  'gargula-vigia': '/src/assets/images/gargula_vigia_art_1797258098832.jpg',
  diabrete: '/src/assets/images/diabrete_art_1797258099407.jpg',
  'lobo-umbral': '/src/assets/images/lobo_umbral_art_1797258099940.jpg',
  'fagulha-viva': '/src/assets/images/fagulha_viva_art_1797258101189.jpg',
  'sentinela-arcana': '/src/assets/images/sentinela_arcana_art_1797258101519.jpg',
  'rei-cinzento': '/src/assets/images/rei_cinzento_art_1797258101995.jpg',
  'lua-de-sangue': '/src/assets/images/lua_sangue_art_1797258485227.jpg',
  'floresta-sussurrante': '/src/assets/images/floresta_sussurrante_art_1797258482966.jpg',
  'lanca-negra': '/src/assets/images/lanca_negra_art_1797258484374.jpg',
  'corvo-arauto': '/src/assets/images/corvo_arauto_art_1797258484825.jpg',
  'golem-de-musgo': '/src/assets/images/golem_musgo_art_1798260039673.jpg',
  'harpia-rubra': '/src/assets/images/harpia_rubra_art_1798260040345.jpg',
  'esqueleto-espadachim': '/src/assets/images/esqueleto_espadachim_art_1798260040490.jpg',
  'ogro-pantanoso': '/src/assets/images/ogro_pantanoso_art_1798260040248.jpg',
  'sacerdotisa-lunar': '/src/assets/images/sacerdotisa_lunar_art_1798260042788.jpg',
  'bola-de-fogo': '/src/assets/images/bola_fogo_art_1798260041982.jpg',
};

const HEX = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) =>
  '#' +
  HEX(a)
    .map((v, i) => Math.round(v + (HEX(b)[i] - v) * t).toString(16).padStart(2, '0'))
    .join('');

// Gritty dark-fantasy cel palettes matching the Gargula Vigia standard:
// slate/obsidian/stone/charcoal bodies with sharp elemental highlights in eyes, runes & energy.
const PALETTES: Record<ElementKey, string[]> = {
  S: ['#4b445c', '#3c3852', '#5b394d', '#3e3d59', '#4f405c'],
  F: ['#693b37', '#734232', '#5e2e36', '#694435', '#73353e'],
  N: ['#425245', '#4b5940', '#3d4f49', '#525740', '#414f44'],
  A: ['#4d5a6b', '#444e69', '#3f5866', '#4a4e6b', '#525f70'],
  M: ['#4c5c58', '#485261', '#544659', '#425259', '#4b505e'],
};

const INK_WASH: Record<ElementKey, [string, string, string]> = {
  // [plateTop, plateBot, sumiInkTint] — unified stark cool-white + cobalt/black sumi-e standard
  S: ['#f9fafc', '#e5eaf1', '#0e2852'],
  F: ['#f9fafc', '#e5eaf1', '#142f5c'],
  N: ['#f9fafc', '#e5eaf1', '#0f3059'],
  A: ['#f9fafc', '#e5eaf1', '#12386e'],
  M: ['#f9fafc', '#e5eaf1', '#0f3157'],
};

function defs(c: CardDef, R: () => number) {
  const baseColor = ELEM[c.el].c;
  const pool = PALETTES[c.el];
  const pick = pool[c.num % pool.length];
  const b = mix(pick, baseColor, 0.12 + R() * 0.12);
  const accent = mix(baseColor, ['#75e8ff', '#ffd166', '#b78cff', '#7bf0b8'][c.num % 4], 0.22);
  const hi = mix(b, '#dfe6f2', 0.42);
  const dark = mix(b, '#0c0d14', 0.54);

  return {
    A: accent,
    D: dark,
    H: hi,
    B: 'url(#b)',
    def: `<linearGradient id="b" x1="0" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".42" stop-color="${b}"/><stop offset=".46" stop-color="${mix(b, '#12131c', 0.46)}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
<filter id="t" x="-18%" y="-18%" width="136%" height="136%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="2.35" result="edge"/>
  <feComponentTransfer in="edge" result="solidEdge"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
  <feFlood flood-color="#05060a" result="ink"/>
  <feComposite in="ink" in2="solidEdge" operator="in" result="border"/>
  <feMerge>
    <feMergeNode in="border"/>
    <feMergeNode in="SourceGraphic"/>
  </feMerge>
</filter>`,
  };
}

const pinta = (s: string, k: {A: string; D: string; H: string; B: string}) =>
  s.replace(/\$B/g, k.B).replace(/\$D/g, k.D).replace(/\$H/g, k.H).replace(/\$A/g, k.A);

function adornos(c: CardDef, R: () => number) {
  let s = '';
  // Clean sharp anime speed arcs only — matches Gargula Vigia's restrained sumi-e framing
  if (c.tipo === 'criatura') {
    s += ARC(`M4 ${22 + (c.num % 8)}q18-16 36-11`, 1.75, '#06070c');
    s += ARC(`M96 ${68 - (c.num % 8)}q-16 16-32 10`, 1.75, '#06070c');
  }
  for (let i = 0; i < 3 + Math.min(2, c.r); i++) {
    const x = 6 + R() * 88;
    const y = 8 + R() * 72;
    const col = i % 2 === 0 ? '#06070c' : '#143d73';
    s += ARC(`M${x.toFixed(1)} ${y.toFixed(1)}l${(6 + R() * 10).toFixed(1)} -${(5 + R() * 8).toFixed(1)}`, 1.25, col);
  }
  return s;
}

function cenario(tipo: string, cDef: CardDef, R: () => number) {
  const accent = ELEM[cDef.el].c;
  const [plateTop, plateBot, inkTint] = INK_WASH[cDef.el];
  const angle = -34 - (cDef.num % 5) * 3;
  let s = sumiSlashBackdrop(plateTop, plateBot, inkTint, accent, R, angle);

  // For Field cards (campo), add subtle sumi-e ink silhouette behind the centerpiece
  if (cDef.tipo === 'campo') {
    if (tipo === 'lua') {
      s += `<circle cx="72" cy="24" r="14" fill="#e11d48" stroke="#050309" stroke-width="1.5" opacity=".78"/>`;
    } else if (tipo === 'mata') {
      s += `<path d="M0 90L14 58l10 12 14-18 14 20 14-16 14 14 20 20z" fill="#0d2618" opacity=".26"/>`;
    } else if (tipo === 'vulcao') {
      s += `<path d="M-4 90L32 48l16 8 18-10 38 44z" fill="#1b1426" opacity=".28"/>`;
    } else if (tipo === 'templo') {
      s += `<path d="M10 90V44h8v46zM82 90V44h8v46z" fill="#132544" opacity=".28"/>`;
    } else if (tipo === 'cripta') {
      s += `<path d="M12 90V64a6 6 0 0 1 12 0v26zM76 90V64a6 6 0 0 1 12 0v26z" fill="#10252a" opacity=".28"/>`;
    } else if (tipo === 'raios') {
      s += `<path d="M24 0l-6 20 6 2-8 22M78 0l5 18-6 2 8 20" fill="none" stroke="${accent}" stroke-width="1.8" opacity=".68"/>`;
    } else if (tipo === 'abismo') {
      s += `<ellipse cx="50" cy="46" rx="42" ry="26" fill="none" stroke="#1a1238" stroke-width="2" opacity=".3"/>`;
    } else if (tipo === 'forja') {
      s += `<path d="M0 90V40h18v50zM82 90V36h18v54z" fill="#1c1424" opacity=".28"/>`;
    }
  }

  // Subtle dark outer ink vignette around card window edge
  s += `<radialGradient id="v"><stop offset=".72" stop-opacity="0"/><stop offset="1" stop-opacity=".22"/></radialGradient><rect width="100" height="90" fill="url(#v)"/>`;
  return s;
}

const cacheArte: Record<string, string> = {};
const uri = (svg: string, vb = '0 0 100 90', par = 'xMidYMid slice') =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="600" height="540" preserveAspectRatio="${par}">${svg}</svg>`
  ).replace(/'/g, '%27');

function figura(c: CardDef, R: () => number) {
  const k = defs(c, R);
  const base =
    c.tipo === 'criatura'
      ? CREATURE_ART_BY_ID[c.id] || CREATURE_ART_BY_ID.servo
      : c.tipo === 'campo'
        ? FIELD_ART_BY_ID[c.id] || ''
        : SPELL_TRAP_ART_BY_ID[c.id] || '';
  const ability = abilityOverlaySvg(c);
  return {
    def: k.def,
    corpo: base
      ? `<g filter="url(#t)">${pinta(base + ability, k)}</g>`
      : '',
    ador: pinta(adornos(c, R), k),
  };
}

export function arte(id: string, inteira = true): string {
  if (CHARACTER_ART_BY_ID[id]) {
    return personagemArte(id);
  }
  if (inteira && CARD_ILLUSTRATIONS[id]) {
    return CARD_ILLUSTRATIONS[id];
  }
  const ch = id + String(inteira);
  if (cacheArte[ch]) return cacheArte[ch];
  const c = CARTAS[id];
  if (!c) return '';
  const R = rng(c.num * 7919 + 13);
  for (let i = 0; i < 4; i++) R();
  const f = figura(c, R);
  const cenas: Record<ElementKey, string[]> = {
    S: ['abismo', 'lua', 'monte'],
    F: ['vulcao', 'forja', 'monte'],
    N: ['mata', 'mata', 'monte'],
    A: ['templo', 'raios', 'monte'],
    M: ['cripta', 'cripta', 'monte'],
  };
  const cena = c.tipo === 'campo' ? c.corpo : cenas[c.el][c.num % 3];
  if (!inteira) {
    return (cacheArte[ch] = uri(f.def + f.corpo, '-6 -6 112 102', 'xMidYMax meet'));
  }
  const escala =
    c.tipo === 'criatura'
      ? `<g transform="translate(1 3) scale(.98)">`
      : c.tipo === 'campo'
        ? `<g transform="translate(8 6) scale(.84)">`
        : `<g transform="translate(9 6) scale(.82)">`;
  return (cacheArte[ch] = uri(cenario(cena, c, R) + f.def + escala + f.ador + f.corpo + '</g>'));
}

function textura(
  tam: number,
  base: string,
  desenha: (x: CanvasRenderingContext2D, R: () => number, t: number) => void,
  semente: number
) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = tam;
  const x = cv.getContext('2d')!;
  const R = rng(semente);
  x.fillStyle = base;
  x.fillRect(0, 0, tam, tam);
  desenha(x, R, tam);
  return `url(${cv.toDataURL('image/png')})`;
}

function graos(x: CanvasRenderingContext2D, R: () => number, t: number, n: number, a: number) {
  for (let i = 0; i < n; i++) {
    x.fillStyle =
      R() < 0.5 ? `rgba(255,255,255,${R() * a})` : `rgba(0,0,0,${R() * a * 2.5})`;
    const s = R() * 2.2 + 0.5;
    x.fillRect(R() * t, R() * t, s, s);
  }
}

function rachas(x: CanvasRenderingContext2D, R: () => number, t: number, n: number, goldHint = false) {
  for (let i = 0; i < n; i++) {
    let px = R() * t;
    let py = R() * t;
    x.beginPath();
    x.moveTo(px, py);
    for (let j = 0; j < 7; j++) {
      px += R() * 44 - 22;
      py += R() * 44 - 22;
      x.lineTo(px, py);
    }
    x.strokeStyle = goldHint && i % 5 === 0 ? 'rgba(212,175,90,0.12)' : 'rgba(0,0,0,0.52)';
    x.lineWidth = R() * 1.5 + 0.35;
    x.stroke();
  }
}

function manchas(x: CanvasRenderingContext2D, R: () => number, t: number, n: number, cor: string) {
  for (let i = 0; i < n; i++) {
    const px = R() * t;
    const py = R() * t;
    const r = 12 + R() * 52;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, cor + R() * 0.16 + ')');
    g.addColorStop(1, cor + '0)');
    x.fillStyle = g;
    x.fillRect(px - r, py - r, r * 2, r * 2);
  }
}

let texturesApplied = false;
export function aplicaTexturas() {
  if (texturesApplied || typeof document === 'undefined') return;
  texturesApplied = true;
  const s = document.documentElement.style;
  s.setProperty(
    '--pedra',
    textura(
      384,
      '#110d19',
      (x, R, t) => {
        manchas(x, R, t, 90, 'rgba(118,96,164,');
        manchas(x, R, t, 60, 'rgba(0,0,0,');
        graos(x, R, t, 11000, 0.085);
        rachas(x, R, t, 24, true);
      },
      11
    )
  );
  s.setProperty(
    '--metal',
    textura(
      256,
      '#2d2738',
      (x, R, t) => {
        for (let y = 0; y < t; y++) {
          x.fillStyle =
            R() < 0.5 ? `rgba(255,255,255,${R() * 0.11})` : `rgba(0,0,0,${R() * 0.24})`;
          x.fillRect(0, y, t, 1);
        }
        graos(x, R, t, 2400, 0.08);
      },
      23
    )
  );
  s.setProperty(
    '--couro',
    textura(
      256,
      '#1e111a',
      (x, R, t) => {
        for (let i = 0; i < 1600; i++) {
          x.beginPath();
          x.arc(R() * t, R() * t, R() * 4.5 + 1.2, 0, 7);
          x.strokeStyle = R() < 0.5 ? 'rgba(255,210,220,.055)' : 'rgba(0,0,0,.44)';
          x.stroke();
        }
        graos(x, R, t, 4500, 0.06);
      },
      37
    )
  );
  s.setProperty(
    '--papiro',
    textura(
      256,
      '#dfd1b0',
      (x, R, t) => {
        manchas(x, R, t, 48, 'rgba(120,76,28,');
        manchas(x, R, t, 32, 'rgba(255,250,225,');
        graos(x, R, t, 4200, 0.075);
      },
      53
    )
  );
  s.setProperty(
    '--poeira',
    textura(
      384,
      'rgba(0,0,0,0)',
      (x, R, t) => {
        manchas(x, R, t, 48, 'rgba(160,120,220,');
        for (let i = 0; i < 220; i++) {
          x.fillStyle = `rgba(255,255,255,${R() * 0.45})`;
          x.fillRect(R() * t, R() * t, 1.4, 1.4);
        }
      },
      41
    )
  );
}
