import {CARTAS, FASES, ORDEM, type BoosterPack, type CardDef} from './cards';

export interface CreatureInstance {
  uid: number;
  id: string;
  a: number;
  v: number;
  max: number;
  kw: string[];
  escudo: boolean;
  ataques: number;
  gelo: number;
}

export interface PlayerState {
  vida: number;
  max: number;
  deck: string[];
  mao: string[];
  campo: (CreatureInstance | null)[];
  arm: string[];
  mortos: string[];
  mana: number;
  teto: number;
  cansaco: number;
}

export type GameEvent =
  | {t: 'dano'; alvo: number | string; n: number}
  | {t: 'cura'; alvo: number | string; n: number}
  | {t: 'escudo'; alvo: number}
  | {t: 'buff'; alvo: number}
  | {t: 'gelo'; alvo: number}
  | {t: 'invoca'; alvo: number; id: string}
  | {t: 'morre'; alvo: number; id: string}
  | {t: 'magia'; id: string; lado: number; alvo?: number}
  | {t: 'armadilha'; lado: number; id: string}
  | {t: 'arma'; lado: number}
  | {t: 'campo'; id: string; lado: number};

export interface MatchState {
  p: [PlayerState, PlayerState];
  terreno: string | null;
  fim: number | null;
  ev: GameEvent[];
}

export interface SaveData {
  col: Record<string, number>;
  deck: string[];
  ouro: number;
  fase: number;
  vitorias: number;
  derrotas: number;
  som: boolean;
  musica: boolean;
  rapido: boolean;
  vibrar: boolean;
  dicas: boolean;
  viu: boolean;
}

export function vibrar(enabled: boolean, pattern: number | number[] = 18): void {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore unsupported vibrate errors
  }
}

let uid = 1;

export const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

export const maxCopias = (id: string) => (CARTAS[id].r === 4 ? 1 : 2);
export const premio = (i: number) => 50 + i * 15;

const INICIAL = ORDEM.filter((id) => {
  const c = CARTAS[id];
  return c.r === 1 && c.c <= 5;
}).concat([
  'sentinela-arcana',
  'muralha-de-espinhos',
  'lapide-faminta',
  'floresta-sussurrante',
  'lua-de-sangue',
  'tormenta-de-almas',
]);

export function baralhoPadrao(col: Record<string, number>): string[] {
  const d: string[] = [];
  const cota = [0, 3, 8, 8, 6, 3, 2];
  const nivel = (id: string) => Math.min(6, Math.max(1, CARTAS[id].c));
  const lista = ORDEM.filter((id) => col[id]).sort(
    (a, b) =>
      CARTAS[b].r - CARTAS[a].r ||
      Number(CARTAS[b].tipo === 'criatura') - Number(CARTAS[a].tipo === 'criatura') ||
      CARTAS[b].c - CARTAS[a].c
  );
  const poe = (id: string, limite: boolean) => {
    for (
      let i = d.filter((x) => x === id).length;
      i < maxCopias(id) && i < (col[id] || 0) && d.length < 30;
      i++
    ) {
      const t = CARTAS[id].tipo;
      if (
        limite &&
        (d.filter((x) => nivel(x) === nivel(id)).length >= cota[nivel(id)] ||
          (t !== 'criatura' && d.filter((x) => CARTAS[x].tipo !== 'criatura').length >= 9))
      ) {
        return;
      }
      d.push(id);
    }
  };
  lista.forEach((id) => poe(id, true));
  lista.forEach((id) => poe(id, false));
  return d;
}

export function novoSave(): SaveData {
  const col: Record<string, number> = {};
  INICIAL.forEach((id) => (col[id] = (col[id] || 0) + 1));
  [
    'golem-de-musgo',
    'harpia-rubra',
    'esqueleto-espadachim',
    'ogro-pantanoso',
    'sacerdotisa-lunar',
    'ogro-de-pedra',
    'lanca-negra',
    'bola-de-fogo',
  ].forEach((id) => (col[id] = 2));
  return {
    col,
    deck: baralhoPadrao(col),
    ouro: 150,
    fase: 0,
    vitorias: 0,
    derrotas: 0,
    som: true,
    musica: true,
    rapido: false,
    vibrar: true,
    dicas: true,
    viu: false,
  };
}

const SAVE_KEY = 'pacto-sombrio-v4';

export function carregarSave(): SaveData {
  const base = novoSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.col && Array.isArray(s.deck)) {
        const cleanCol: Record<string, number> = {};
        Object.entries(s.col as Record<string, unknown>).forEach(([id, qty]) => {
          if (CARTAS[id] && typeof qty === 'number' && qty > 0) {
            cleanCol[id] = Math.floor(qty);
          }
        });
        const cleanDeck = (s.deck as unknown[]).filter(
          (id): id is string => typeof id === 'string' && Boolean(CARTAS[id])
        );
        const faseNum = typeof s.fase === 'number' && Number.isFinite(s.fase) ? Math.max(0, Math.floor(s.fase)) : 0;
        return {
          ...base,
          ...s,
          col: Object.keys(cleanCol).length ? cleanCol : base.col,
          deck: cleanDeck.length >= 20 ? cleanDeck : baralhoPadrao(Object.keys(cleanCol).length ? cleanCol : base.col),
          fase: faseNum,
        };
      }
    }
  } catch {
    // ignore storage read error
  }
  return base;
}

export function gravarSave(save: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage write error
  }
}

export function sortearPacote(pac: BoosterPack): string[] {
  const cartas: string[] = [];
  for (let i = 0; i < 5; i++) {
    let x = Math.random() * 100;
    let r = 1;
    for (r = 1; r < 4; r++) {
      x -= pac.chance[r];
      if (x < 0) break;
    }
    if (i === 4 && pac.min) r = Math.max(r, pac.min);
    const l = ORDEM.filter((id) => CARTAS[id].r === r);
    cartas.push(l[(Math.random() * l.length) | 0]);
  }
  return cartas;
}

export function baralhoInimigo(i: number): string[] {
  const f = FASES[i];
  const R = rng(1000 + i * 97);
  const d = [...f.fortes];
  const pool = ORDEM.filter((id) => {
    const c = CARTAS[id];
    return c.r <= f.rmax && c.c <= f.cmax && c.tipo !== 'campo' && f.els.includes(c.el);
  });
  const extra = ORDEM.filter((id) => {
    const c = CARTAS[id];
    return c.tipo === 'criatura' && c.r <= f.rmax && c.c <= Math.min(4, f.cmax);
  });
  let n = 0;
  while (d.length < 30 && n++ < 900) {
    const lista = R() < 0.82 && pool.length ? pool : extra;
    const id = lista[(R() * lista.length) | 0];
    if (
      d.filter((x) => x === id).length < maxCopias(id) &&
      (CARTAS[id].tipo === 'criatura' || d.filter((x) => CARTAS[x].tipo !== 'criatura').length < 2 + i * 2)
    ) {
      d.push(id);
    }
  }
  return d;
}

const embaralhar = (a: string[]) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const jogador = (deck: string[], vida: number): PlayerState => ({
  vida,
  max: vida,
  deck: embaralhar([...deck]),
  mao: [],
  campo: [null, null, null],
  arm: [],
  mortos: [],
  mana: 0,
  teto: 0,
  cansaco: 0,
});

export function novaPartida(d0: string[], d1: string[], vida1: number): MatchState {
  const M: MatchState = {
    p: [jogador(d0, 30), jogador(d1, vida1)],
    terreno: null,
    fim: null,
    ev: [],
  };
  for (let i = 0; i < 4; i++) {
    comprar(M, 0);
    comprar(M, 1);
  }
  inicioTurno(M, 0);
  M.ev = [];
  return M;
}

const ev = (M: MatchState, e: GameEvent) => M.ev.push(e);
export const tem = (u: CreatureInstance, k: string) => u.kw.includes(k);
export const vivos = (M: MatchState, s: number): CreatureInstance[] =>
  M.p[s].campo.filter((x): x is CreatureInstance => x !== null);
export const todasCriaturas = (M: MatchState) => [...vivos(M, 0), ...vivos(M, 1)];

export function custo(M: MatchState, id: string): number {
  const c = CARTAS[id];
  return Math.max(0, c.c - (c.tipo === 'magia' && M.terreno === 'tempestade-arcana' ? 1 : 0));
}

export function ataqueDe(M: MatchState, u: CreatureInstance): number {
  const c = CARTAS[u.id];
  const t = M.terreno;
  let a = u.a;
  if (t === 'lua-de-sangue') a++;
  if (t === 'floresta-sussurrante' && c.el === 'N') a += 2;
  if (t === 'abismo-sombrio' && (c.el === 'S' || c.el === 'M')) a += 2;
  if (t === 'forja-infernal' && c.el === 'F') a += 2;
  if (u.kw.includes('furia') && u.v < u.max) a += 2;
  return a;
}

function checar(M: MatchState) {
  if (M.fim !== null) return;
  if (M.p[1].vida <= 0) M.fim = 0;
  else if (M.p[0].vida <= 0) M.fim = 1;
}

function feridaHeroi(M: MatchState, s: number, n: number) {
  if (n <= 0) return;
  M.p[s].vida -= n;
  ev(M, {t: 'dano', alvo: 'h' + s, n});
  checar(M);
}

function curar(M: MatchState, s: number, n: number) {
  const p = M.p[s];
  const q = Math.min(n, p.max - p.vida);
  if (q > 0) {
    p.vida += q;
    ev(M, {t: 'cura', alvo: 'h' + s, n: q});
  }
}

export function comprar(M: MatchState, s: number) {
  const p = M.p[s];
  if (!p.deck.length) {
    feridaHeroi(M, s, ++p.cansaco);
    return;
  }
  const c = p.deck.pop()!;
  if (p.mao.length < 8) p.mao.push(c);
}

function ferir(M: MatchState, u: CreatureInstance, n: number): number {
  if (n <= 0 || u.v <= 0) return 0;
  if (u.escudo) {
    u.escudo = false;
    ev(M, {t: 'escudo', alvo: u.uid});
    return 0;
  }
  u.v -= n;
  ev(M, {t: 'dano', alvo: u.uid, n});
  return n;
}

function invocar(M: MatchState, s: number, id: string, slotIdx?: number): CreatureInstance | null {
  const p = M.p[s];
  const i =
    slotIdx !== undefined && slotIdx >= 0 && slotIdx < 3 && p.campo[slotIdx] === null
      ? slotIdx
      : p.campo.indexOf(null);
  if (i < 0) return null;
  const c = CARTAS[id];
  const u: CreatureInstance = {
    uid: uid++,
    id,
    a: c.a ?? 0,
    v: c.v ?? 1,
    max: c.v ?? 1,
    kw: [...(c.kw ?? [])],
    escudo: (c.kw ?? []).includes('escudo'),
    ataques: (c.kw ?? []).includes('impeto') ? ((c.kw ?? []).includes('duplo') ? 2 : 1) : 0,
    gelo: 0,
  };
  p.campo[i] = u;
  ev(M, {t: 'invoca', alvo: u.uid, id});
  return u;
}

function limpar(M: MatchState) {
  let mais = true;
  while (mais) {
    mais = false;
    for (let s = 0; s < 2; s++) {
      M.p[s].campo.forEach((u, i) => {
        if (u && u.v <= 0) {
          mais = true;
          M.p[s].campo[i] = null;
          ev(M, {t: 'morre', alvo: u.uid, id: u.id});
          if (u.id !== 'servo') M.p[s].mortos.push(u.id);
          (CARTAS[u.id].sai ?? []).forEach(([f, q]) => efeito(M, s, f, q, null));
          if (M.terreno === 'cripta-esquecida') comprar(M, s);
        }
      });
    }
  }
  checar(M);
}

function efeito(M: MatchState, s: number, f: string, q: number, dono: CreatureInstance | null) {
  const o = 1 - s;
  if (f === 'compra') {
    for (let i = 0; i < q; i++) comprar(M, s);
  } else if (f === 'cura') curar(M, s, q);
  else if (f === 'direto') feridaHeroi(M, o, q);
  else if (f === 'golpe') {
    const a = vivos(M, o).filter((u) => u.v > 0);
    if (a.length) ferir(M, a[(Math.random() * a.length) | 0], q);
  } else if (f === 'area') vivos(M, o).forEach((u) => ferir(M, u, q));
  else if (f === 'reforco') {
    vivos(M, s).forEach((u) => {
      if (u !== dono) {
        u.a += q;
        u.v += q;
        u.max += q;
        ev(M, {t: 'buff', alvo: u.uid});
      }
    });
  } else if (f === 'mana') M.p[s].mana += q;
  else if (f === 'congelar') {
    vivos(M, o)
      .sort((a, b) => ataqueDe(M, b) - ataqueDe(M, a))
      .slice(0, q)
      .forEach((u) => {
        u.gelo = 2;
        ev(M, {t: 'gelo', alvo: u.uid});
      });
  } else if (f === 'fichas') {
    for (let i = 0; i < q; i++) invocar(M, s, 'servo');
  } else if (f === 'reviver') {
    const m = M.p[s].mortos;
    for (let i = 0; i < q && m.length && M.p[s].campo.includes(null); i++) {
      invocar(M, s, m.pop()!);
    }
  }
}

function armadilha(M: MatchState, dono: number, gat: string): CardDef | null {
  const p = M.p[dono];
  const i = p.arm.findIndex((id) => CARTAS[id].gat === gat);
  if (i < 0) return null;
  const id = p.arm.splice(i, 1)[0];
  ev(M, {t: 'armadilha', lado: dono, id});
  return CARTAS[id];
}

export const pedeAlvo = (c: CardDef): 'inimigo' | 'aliado' | null =>
  c.tipo !== 'magia'
    ? null
    : c.fx === 'alvo' || c.fx === 'destruir'
      ? 'inimigo'
      : c.fx === 'fortalecer'
        ? 'aliado'
        : null;

export function podeJogar(M: MatchState, s: number, id: string): string | null {
  const p = M.p[s];
  const c = CARTAS[id];
  if (custo(M, id) > p.mana || M.fim !== null) return 'Falta Mana.';
  if (c.tipo === 'criatura' && !p.campo.includes(null)) return 'Seu campo está cheio.';
  if (c.tipo === 'armadilha' && p.arm.length >= 2) return 'Você já tem 2 armadilhas.';
  if (c.tipo === 'campo' && M.terreno === id) return 'Esse campo já está ativo.';
  const a = pedeAlvo(c);
  if (a && !vivos(M, a === 'inimigo' ? 1 - s : s).length) return 'Não há alvo.';
  if (c.tipo === 'magia' && c.fx === 'reviver' && (!p.mortos.length || !p.campo.includes(null)))
    return 'Não há quem reviver.';
  if (c.tipo === 'magia' && c.fx === 'fichas' && !p.campo.includes(null)) return 'Seu campo está cheio.';
  return null;
}

export function jogar(M: MatchState, s: number, h: number, alvoUid?: number, slotIdx?: number): boolean {
  const p = M.p[s];
  const id = p.mao[h];
  const c = CARTAS[id];
  const o = 1 - s;
  if (!c || podeJogar(M, s, id)) return false;
  const alvo = alvoUid ? todasCriaturas(M).find((u) => u.uid === alvoUid) : undefined;
  if (pedeAlvo(c) && !alvo) return false;
  p.mana -= custo(M, id);
  p.mao.splice(h, 1);
  if (c.tipo === 'criatura') {
    const u = invocar(M, s, id, slotIdx);
    const a = armadilha(M, o, 'invocar');
    (c.ent ?? []).forEach(([f, q]) => efeito(M, s, f, q, u));
    if (a && u) {
      if (a.fx === 'dano') ferir(M, u, a.q ?? 0);
      else {
        u.gelo = 2;
        u.ataques = 0;
        ev(M, {t: 'gelo', alvo: u.uid});
      }
    }
  } else if (c.tipo === 'campo') {
    M.terreno = id;
    ev(M, {t: 'campo', id, lado: s});
  } else if (c.tipo === 'armadilha') {
    p.arm.push(id);
    ev(M, {t: 'arma', lado: s});
  } else {
    ev(M, {t: 'magia', id, lado: s, alvo: alvoUid});
    if (!armadilha(M, o, 'magia')) {
      if (c.fx === 'alvo' && alvo) ferir(M, alvo, c.q ?? 0);
      else if (c.fx === 'destruir' && alvo) {
        alvo.v = 0;
        alvo.escudo = false;
      } else if (c.fx === 'fortalecer' && alvo) {
        const q = c.q ?? 0;
        alvo.a += q;
        alvo.v += q;
        alvo.max += q;
        ev(M, {t: 'buff', alvo: alvo.uid});
      } else if (c.fx) {
        efeito(M, s, c.fx, c.q ?? 0, null);
      }
    }
  }
  limpar(M);
  return true;
}

export function alvosDe(M: MatchState, s: number, u: CreatureInstance) {
  const o = 1 - s;
  const lista = vivos(M, o);
  const prov = lista.filter((x) => tem(x, 'provocar'));
  if (prov.length) return {criaturas: prov, heroi: false};
  const voa = tem(u, 'voar');
  return {
    criaturas: lista,
    heroi: !lista.length || (voa && !lista.some((x) => tem(x, 'voar'))),
  };
}

export const pronta = (M: MatchState, u: CreatureInstance) =>
  u.ataques > 0 && !u.gelo && ataqueDe(M, u) > 0;

export function atacar(M: MatchState, s: number, u: CreatureInstance, alvo: 'h' | number): boolean {
  const o = 1 - s;
  const legal = alvosDe(M, s, u);
  if (!pronta(M, u) || M.fim !== null) return false;
  const d = alvo === 'h' ? null : legal.criaturas.find((x) => x.uid === alvo);
  if (alvo === 'h' ? !legal.heroi : !d) return false;
  u.ataques--;
  const a = armadilha(M, o, 'ataque');
  if (a) {
    if (a.fx === 'cancela') {
      u.gelo = 2;
      ev(M, {t: 'gelo', alvo: u.uid});
      return true;
    }
    if (a.fx === 'cura') {
      curar(M, o, a.q ?? 0);
      return true;
    }
    if (a.fx === 'refletir') {
      feridaHeroi(M, s, ataqueDe(M, u));
      return true;
    }
    if (a.fx === 'destruir') {
      u.v = 0;
      limpar(M);
      return true;
    }
    if (a.fx === 'dano') ferir(M, u, a.q ?? 0);
    else if (a.fx === 'area') vivos(M, s).forEach((x) => ferir(M, x, a.q ?? 0));
    if (u.v <= 0) {
      limpar(M);
      return true;
    }
  }
  const forca = ataqueDe(M, u);
  let causado = 0;
  if (!d) {
    feridaHeroi(M, o, forca);
    causado = forca;
  } else {
    const volta = ataqueDe(M, d);
    const antes = d.v;
    causado = ferir(M, d, forca);
    const sofrido = ferir(M, u, volta);
    if (causado && tem(u, 'veneno')) d.v = 0;
    if (sofrido && tem(d, 'veneno')) u.v = 0;
    if (tem(u, 'atropelar') && causado > antes) feridaHeroi(M, o, causado - antes);
    causado = Math.min(causado, antes);
    if (sofrido && tem(d, 'roubo')) curar(M, o, sofrido);
  }
  if (tem(u, 'roubo')) curar(M, s, causado);
  limpar(M);
  return true;
}

export function inicioTurno(M: MatchState, s: number) {
  const p = M.p[s];
  p.teto = Math.min(8, p.teto + 1);
  p.mana = p.teto;
  comprar(M, s);
  if (M.terreno === 'santuario-lunar') curar(M, s, 2);
  vivos(M, s).forEach((u) => {
    u.ataques = tem(u, 'duplo') ? 2 : 1;
    if (tem(u, 'regen') && u.v < u.max) {
      u.v = u.max;
      ev(M, {t: 'buff', alvo: u.uid});
    }
  });
  checar(M);
}

export function fimTurno(M: MatchState, s: number) {
  vivos(M, s).forEach((u) => {
    if (u.gelo) u.gelo--;
  });
  if (M.terreno === 'vulcao-cinzento') {
    [...vivos(M, 0), ...vivos(M, 1)].forEach((u) => ferir(M, u, 1));
    limpar(M);
  }
}

const valor = (M: MatchState, u: CreatureInstance) =>
  ataqueDe(M, u) * 1.2 + u.v + (u.kw.length ? 2 : 0);

export function iaJogada(M: MatchState, s: number): {h: number; alvo?: number} | null {
  const p = M.p[s];
  const o = 1 - s;
  const op = p.mao
    .map((id, h) => ({id, h, c: CARTAS[id]}))
    .filter((x) => !podeJogar(M, s, x.id))
    .sort((a, b) => custo(M, b.id) - custo(M, a.id));

  for (const x of op) {
    const c = x.c;
    let alvo: number | undefined;
    if (c.tipo === 'magia') {
      if (c.fx === 'alvo' || c.fx === 'destruir') {
        const m = vivos(M, o)
          .filter((u) => (c.fx === 'destruir' ? valor(M, u) > 7 : true))
          .sort((a, b) => valor(M, b) - valor(M, a))[0];
        if (!m) continue;
        alvo = m.uid;
      }
      if (c.fx === 'fortalecer') {
        const ally = vivos(M, s).sort((a, b) => valor(M, b) - valor(M, a))[0];
        if (!ally) continue;
        alvo = ally.uid;
      }
      if (c.fx === 'area' && vivos(M, o).length < 2) continue;
      if (c.fx === 'congelar' && !vivos(M, o).length) continue;
      if (c.fx === 'reforco' && vivos(M, s).length < 2) continue;
      if (c.fx === 'cura' && p.vida > p.max - 5) continue;
      if (c.fx === 'mana' && !p.mao.some((id) => custo(M, id) > p.mana && custo(M, id) <= p.mana + (c.q ?? 0)))
        continue;
    }
    return {h: x.h, alvo};
  }
  return null;
}

export function iaAtaque(M: MatchState, s: number): {u: CreatureInstance; alvo: 'h' | number} | null {
  const o = 1 - s;
  for (const u of vivos(M, s).filter((x) => pronta(M, x))) {
    const l = alvosDe(M, s, u);
    const f = ataqueDe(M, u);
    const totalReady = vivos(M, s)
      .filter((x) => pronta(M, x))
      .reduce((t, x) => t + ataqueDe(M, x), 0);
    if (l.heroi && M.p[o].vida <= totalReady) return {u, alvo: 'h'};

    const nota = (d: CreatureInstance) =>
      (f >= d.v || tem(u, 'veneno') ? 10 + valor(M, d) : 0) -
      (ataqueDe(M, d) >= u.v && !u.escudo ? valor(M, u) * 0.8 : 0) +
      ataqueDe(M, d) * 0.2;

    const m = [...l.criaturas].sort((a, b) => nota(b) - nota(a))[0];
    if (l.heroi && (!m || nota(m) < 8)) return {u, alvo: 'h'};
    if (m) return {u, alvo: m.uid};
  }
  return null;
}
