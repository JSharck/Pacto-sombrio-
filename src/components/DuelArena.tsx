import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Pause, Settings, ShieldAlert, Skull, Sparkles, Swords} from 'lucide-react';
import {abilityArt, arte, ASSETS, personagemArte} from '../game/artwork';
import {tocarSom, unlockAudio} from '../game/audio';
import {CARTAS, ELEM, FASES, KW} from '../game/cards';
import {preloadCardModels} from '../game/modelCutout';
import {
  alvosDe,
  atacar,
  ataqueDe,
  baralhoInimigo,
  custo,
  fimTurno,
  iaAtaque,
  iaJogada,
  inicioTurno,
  jogar,
  novaPartida,
  pedeAlvo,
  podeJogar,
  pronta,
  todasCriaturas,
  vibrar,
  vivos,
  type CreatureInstance,
  type MatchState,
  type SaveData,
} from '../game/engine';
import {
  anel,
  anima,
  centro,
  effectBurst,
  faixaBanner,
  faiscas,
  numeroFlutuante,
  pilarLuz,
  porCartaVoadora,
  porSpriteVoador,
  slashVisual,
  spellWave,
  tremerTela,
  type Point,
} from '../game/vfx';
import {CardView} from './CardView';
import {UnitModel} from './UnitModel';
import type {ZoomButton} from './ZoomModal';

interface DuelArenaProps {
  bossIdx: number;
  campanha: boolean;
  save: SaveData;
  onUpdateSave: (updater: (prev: SaveData) => SaveData) => void;
  onZoom: (id: string, buttons?: ZoomButton[], extra?: string) => void;
  onExitToMenu: () => void;
  onDuelFinished: (won: boolean, bossIdx: number, campanha: boolean) => void;
  onFieldChange: (campo: string | null) => void;
}

type SelectionState = {t: 'atk'; uid: number} | {t: 'mira'; h: number} | null;

interface DragCardState {
  kind: 'card';
  h: number;
  id: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  hoverSlot: number | null;
  hoverTargetUid: number | null;
  hoverField: boolean;
  inArena: boolean;
}

interface DragAttackState {
  kind: 'attack';
  uid: number;
  origin: Point;
  x: number;
  y: number;
  hoverTarget: 'h' | number | null;
}

type ActiveDrag = DragCardState | DragAttackState | null;

export const DuelArena: React.FC<DuelArenaProps> = ({
  bossIdx,
  campanha,
  save,
  onUpdateSave,
  onZoom,
  onExitToMenu,
  onDuelFinished,
  onFieldChange,
}) => {
  const boss = FASES[bossIdx] || FASES[0];
  const [, setTick] = useState(0);
  const rerender = useCallback(() => setTick((n) => n + 1), []);

  const matchRef = useRef<MatchState | null>(null);
  const selRef = useRef<SelectionState>(null);
  const busyRef = useRef(true);
  const turnRef = useRef(0);
  const msgRef = useRef('Arraste uma carta para a arena ou toque para ampliar.');
  const pausedRef = useRef(false);
  const endedRef = useRef(false);
  const mountedRef = useRef(true);

  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState<ActiveDrag>(null);
  const dragRef = useRef<ActiveDrag>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const fxRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number>(0);
  const heldRef = useRef(false);

  const rapido = save.rapido;
  const somEnabled = save.som;
  const hapticsEnabled = save.vibrar;

  const espera = useCallback(
    (ms: number) => new Promise<void>((r) => setTimeout(r, rapido ? ms * 0.5 : ms)),
    [rapido]
  );

  if (!matchRef.current) {
    matchRef.current = novaPartida(save.deck, baralhoInimigo(bossIdx), boss.vida);
  }

  useEffect(() => {
    mountedRef.current = true;
    const fx = fxRef.current;
    tocarSom(somEnabled, 'campo');
    onFieldChange(null);
    const match = matchRef.current;
    if (match) {
      preloadCardModels([
        ...match.p[0].deck,
        ...match.p[0].mao,
        ...match.p[1].deck,
        ...match.p[1].mao,
      ]);
    }
    if (fx) {
      faixaBanner(fx, 'Duelo!', '#ffd86b', rapido).then(() => {
        if (mountedRef.current) {
          busyRef.current = false;
          rerender();
        }
      });
    } else {
      busyRef.current = false;
      rerender();
    }

    return () => {
      mountedRef.current = false;
      onFieldChange(null);
      document.body.dataset.campo = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const M = matchRef.current!;

  useEffect(() => {
    const campo = M.terreno || null;
    document.body.dataset.campo = campo || '';
    onFieldChange(campo);
  }, [M.terreno, onFieldChange]);

  const acha = (id: number | string) =>
    typeof id === 'number'
      ? document.querySelector(`.vaga[data-uid="${id}"]`)
      : document.getElementById(id);

  const finishIfOver = useCallback(async () => {
    if (M.fim === null || endedRef.current || !mountedRef.current) return;
    endedRef.current = true;
    busyRef.current = true;
    vibrar(hapticsEnabled, M.fim === 0 ? [30, 50, 40] : [60, 40, 60]);
    await espera(850);
    if (!mountedRef.current) return;
    onDuelFinished(M.fim === 0, bossIdx, campanha);
  }, [M, bossIdx, campanha, espera, hapticsEnabled, onDuelFinished]);

  const reagir = useCallback(
    async (fazer: () => boolean | void) => {
      const pos: Record<string, Point> = {};
      document.querySelectorAll<HTMLElement>('.vaga[data-uid]').forEach((el) => {
        if (el.dataset.uid) {
          pos[el.dataset.uid] = centro(el.querySelector('.corpo'));
        }
      });

      M.ev = [];
      const ok = fazer();
      const lista = [...M.ev];
      M.ev = [];
      if (!mountedRef.current) return ok;
      rerender();

      const fx = fxRef.current;
      const onde = (a: number | string): Point => {
        if (pos[String(a)]) return pos[String(a)];
        const el = acha(a);
        if (el) return centro(el.querySelector('.corpo') || el);
        return centro(document.querySelector('.arena'));
      };

      if (fx) {
        for (const e of lista) {
          if (!mountedRef.current) return ok;
          if (e.t === 'dano') {
            const p = onde(e.alvo);
            effectBurst(fx, p, 'dano', '#ff4d6d', rapido, 72);
            numeroFlutuante(fx, p, '-' + e.n, '#ff6b6b', rapido);
            faiscas(fx, p, '#fff', rapido, 10);
            if (typeof e.alvo === 'string') {
              faiscas(fx, p, '#ff3b4e', rapido, 22);
              tremerTela(rootRef.current, 12);
              vibrar(hapticsEnabled, 32);
            }
          } else if (e.t === 'cura') {
            const p = onde(e.alvo);
            effectBurst(fx, p, 'cura', '#4ade80', rapido, 76);
            numeroFlutuante(fx, p, '+' + e.n, '#8dffb0', rapido);
            faiscas(fx, p, '#8dffb0', rapido, 16);
          } else if (e.t === 'buff') {
            const p = onde(e.alvo);
            effectBurst(fx, p, 'buff', '#ffd86b', rapido, 76);
            anel(fx, p, '#ffd86b', rapido);
            numeroFlutuante(fx, p, '▲', '#ffd86b', rapido);
          } else if (e.t === 'gelo') {
            const p = onde(e.alvo);
            effectBurst(fx, p, 'gelo', '#7dd3fc', rapido, 82);
            anel(fx, p, '#9fe6ff', rapido);
            faiscas(fx, p, '#cff4ff', rapido, 20);
          } else if (e.t === 'escudo') {
            const p = onde(e.alvo);
            effectBurst(fx, p, 'escudo', '#93c5fd', rapido, 80);
            anel(fx, p, '#fff', rapido);
            numeroFlutuante(fx, p, 'Escudo', '#fff', rapido);
          } else if (e.t === 'invoca') {
            tocarSom(somEnabled, 'invoca');
            vibrar(hapticsEnabled, 20);
            await new Promise((r) => requestAnimationFrame(r));
            const el = acha(e.alvo);
            const cor = ELEM[CARTAS[e.id].el].c;
            if (el) {
              const p = centro(el);
              pilarLuz(fx, p, cor, rapido);
              anel(fx, p, cor, rapido);
              faiscas(fx, p, cor, rapido, 24);
              const corpoEl = el.querySelector('.corpo');
              if (corpoEl) {
                anima(
                  corpoEl,
                  [
                    {transform: 'scale(0.1,2.6)', opacity: 0},
                    {transform: 'scale(1.3,0.85)', opacity: 1, offset: 0.6},
                    {transform: 'none', opacity: 1},
                  ],
                  640,
                  rapido,
                  {fill: 'none'}
                );
              }
              if (CARTAS[e.id].r >= 4) {
                faixaBanner(fx, CARTAS[e.id].n, cor, rapido);
                tremerTela(rootRef.current, 14);
                vibrar(hapticsEnabled, [25, 30, 35]);
              }
              await espera(320);
            }
          } else if (e.t === 'morre') {
            tocarSom(somEnabled, 'morre');
            const p = onde(e.alvo);
            const cor = ELEM[CARTAS[e.id].el].c;
            faiscas(fx, p, cor, rapido, 34);
            faiscas(fx, p, '#111', rapido, 14);
            anel(fx, p, cor, rapido);
          } else if (e.t === 'magia') {
            tocarSom(somEnabled, 'magia');
            vibrar(hapticsEnabled, 18);
            const c = CARTAS[e.id];
            const cor = ELEM[c.el].c;
            const m = {x: window.innerWidth / 2, y: centro(document.querySelector('.arena')).y};
            const fly = porCartaVoadora(fx, e.id, m.x - 75, m.y - 110, 150);
            await anima(
              fly,
              [
                {transform: `translateY(${e.lado ? -220 : 220}px) rotateY(180deg) scale(0.4)`},
                {transform: 'rotateY(0) scale(1.1)', offset: 0.35},
                {transform: 'scale(1.1)', offset: 0.8},
                {transform: 'scale(1.8)', opacity: 0},
              ],
              1100,
              rapido
            );
            fly.remove();
            faiscas(fx, m, cor, rapido, 40);
            anel(fx, m, cor, rapido);
            if (e.alvo) pilarLuz(fx, onde(e.alvo), cor, rapido);
            if (c.fx === 'area' || c.fx === 'congelar') {
              spellWave(fx, m.y, cor, rapido);
              tremerTela(rootRef.current, 10);
            }
          } else if (e.t === 'armadilha') {
            tocarSom(somEnabled, 'armadilha');
            vibrar(hapticsEnabled, [30, 30, 40]);
            const c = CARTAS[e.id];
            const m = {x: window.innerWidth / 2, y: centro(document.querySelector('.arena')).y};
            faixaBanner(fx, 'Armadilha!', '#ff5d8f', rapido);
            const fly = porCartaVoadora(fx, e.id, m.x - 75, m.y - 110, 150);
            await anima(
              fly,
              [
                {transform: 'rotateY(180deg) scale(0.3)'},
                {transform: 'rotateY(0) scale(1.15)', offset: 0.3},
                {transform: 'scale(1.15)', offset: 0.82},
                {transform: 'scale(0.6)', opacity: 0},
              ],
              1450,
              rapido
            );
            fly.remove();
            faiscas(fx, m, ELEM[c.el].c, rapido, 34);
            effectBurst(fx, m, 'armadilha', ELEM[c.el].c, rapido, 92);
            tremerTela(rootRef.current, 14);
          } else if (e.t === 'arma') {
            numeroFlutuante(
              fx,
              centro(document.getElementById('h' + e.lado)),
              'Armadilha armada',
              '#ff9dbb',
              rapido
            );
          } else if (e.t === 'campo') {
            tocarSom(somEnabled, 'campo');
            vibrar(hapticsEnabled, 28);
            const c = CARTAS[e.id];
            const m = centro(document.getElementById('terreno') || document.querySelector('.arena'));
            faixaBanner(fx, c.n, ELEM[c.el].c, rapido);
            pilarLuz(fx, m, ELEM[c.el].c, rapido);
            effectBurst(fx, m, 'campo', ELEM[c.el].c, rapido, 96);
            anel(fx, m, ELEM[c.el].c, rapido);
            tremerTela(rootRef.current, 14);
            await espera(680);
          }
        }
      }

      await espera(lista.length ? 320 : 0);
      if (mountedRef.current) rerender();
      return ok;
    },
    [M, espera, hapticsEnabled, rapido, rerender, somEnabled]
  );

  const jogarCarta = useCallback(
    async (h: number, alvo?: number, slotIdx?: number, skipFly = false) => {
      const s = turnRef.current;
      const id = M.p[s].mao[h];
      const c = CARTAS[id];
      if (!c) return;
      busyRef.current = true;
      selRef.current = null;
      rerender();

      const fx = fxRef.current;
      if (fx && !skipFly && (c.tipo === 'criatura' || c.tipo === 'campo')) {
        const resolvedSlot =
          slotIdx !== undefined && M.p[s].campo[slotIdx] === null
            ? slotIdx
            : M.p[s].campo.indexOf(null);
        const dest =
          c.tipo === 'campo'
            ? centro(document.getElementById('terreno') || document.querySelector('.arena'))
            : centro(document.querySelector(`.vaga[data-s="${s}"][data-i="${resolvedSlot}"]`));
        const orig = centro(document.getElementById('h' + s));
        const fly = porCartaVoadora(fx, id, dest.x - 55, dest.y - 80, 110);
        await anima(
          fly,
          [
            {transform: `translate(${orig.x - dest.x}px,${orig.y - dest.y}px) rotateY(180deg) scale(0.4)`},
            {transform: 'translate(0,-40px) rotateY(0) scale(1.3)', offset: 0.6},
            {transform: 'rotateX(55deg) scale(0.7)', opacity: 0.2},
          ],
          820,
          rapido
        );
        fly.remove();
        if (!mountedRef.current) return;
      }

      msgRef.current =
        s === 0
          ? `Você usou ${c.n}.`
          : `Inimigo usou ${c.tipo === 'armadilha' ? 'uma armadilha' : c.n}.`;
      await reagir(() => jogar(M, s, h, alvo, slotIdx));
      if (!mountedRef.current) return;
      busyRef.current = false;
      rerender();
      await finishIfOver();
    },
    [M, finishIfOver, rapido, reagir, rerender]
  );

  const golpe = useCallback(
    async (uid: number, alvo: 'h' | number) => {
      const s = turnRef.current;
      const u = todasCriaturas(M).find((x) => x.uid === uid);
      if (!u) return;
      busyRef.current = true;
      selRef.current = null;
      rerender();

      const el = acha(uid);
      const corpo = el?.querySelector<HTMLElement>('.corpo');
      const de = centro(corpo || el);
      const para =
        alvo === 'h'
          ? centro(document.getElementById('h' + (1 - s)))
          : centro(acha(alvo)?.querySelector('.corpo') || acha(alvo));
      const cor = ELEM[CARTAS[u.id].el].c;
      const fx = fxRef.current;

      if (corpo && fx) {
        corpo.style.visibility = 'hidden';
        const fly = porSpriteVoador(fx, u.id, de.x - 64, de.y - 59, cor);
        const dx = para.x - de.x;
        const dy = para.y - de.y;

        await anima(
          fly,
          [
            {transform: 'none'},
            {transform: `translate(${-dx * 0.16}px,${-dy * 0.16}px) scale(1.6)`, offset: 0.45},
            {transform: `translate(${dx}px,${dy}px) scale(1.25)`},
          ],
          620,
          rapido,
          {easing: 'ease-in'}
        );

        if (!mountedRef.current) {
          fly.remove();
          return;
        }
        tocarSom(somEnabled, 'golpe');
        vibrar(hapticsEnabled, 26);
        anel(fx, para, '#fff', rapido);
        faiscas(fx, para, cor, rapido, 26);
        tremerTela(rootRef.current, 10);
        slashVisual(fx, para, cor, rapido);

        const volta = anima(
          fly,
          [{transform: `translate(${dx}px,${dy}px) scale(1.25)`, opacity: 1}, {transform: 'none', opacity: 0.4}],
          320,
          rapido
        );
        msgRef.current = `${CARTAS[u.id].n} atacou!`;
        await reagir(() => atacar(M, s, u, alvo));
        await volta;
        fly.remove();
        if (corpo) corpo.style.visibility = '';
      } else {
        tocarSom(somEnabled, 'golpe');
        await reagir(() => atacar(M, s, u, alvo));
      }

      if (!mountedRef.current) return;
      busyRef.current = false;
      rerender();
      await finishIfOver();
    },
    [M, finishIfOver, hapticsEnabled, rapido, reagir, rerender, somEnabled]
  );

  const pausado = useCallback(async () => {
    while (mountedRef.current && pausedRef.current) {
      await espera(200);
    }
  }, [espera]);

  const turnoInimigo = useCallback(async () => {
    const vivo = () => mountedRef.current && M.fim === null;
    selRef.current = null;
    busyRef.current = true;
    await reagir(() => fimTurno(M, 0));
    if (!vivo()) return finishIfOver();

    turnRef.current = 1;
    rerender();
    if (fxRef.current) await faixaBanner(fxRef.current, 'Turno inimigo', '#ff6b6b', rapido);
    if (!mountedRef.current) return;

    await reagir(() => inicioTurno(M, 1));
    msgRef.current = `${boss.nome} está jogando…`;
    rerender();

    for (let n = 0; n < 10 && vivo(); n++) {
      await pausado();
      if (!vivo()) break;
      const j = iaJogada(M, 1);
      if (!j) break;
      await jogarCarta(j.h, j.alvo);
      busyRef.current = true;
    }

    for (let n = 0; n < 8 && vivo(); n++) {
      await pausado();
      if (!vivo()) break;
      const a = iaAtaque(M, 1);
      if (!a) break;
      await golpe(a.u.uid, a.alvo);
      busyRef.current = true;
    }

    if (!mountedRef.current) return;
    if (!vivo()) return finishIfOver();

    await reagir(() => fimTurno(M, 1));
    if (!vivo()) return finishIfOver();

    if (fxRef.current) await faixaBanner(fxRef.current, 'Sua vez', '#9be8ff', rapido);
    if (!mountedRef.current) return;
    turnRef.current = 0;
    msgRef.current = 'Sua vez. Arraste cartas ou ataque!';
    await reagir(() => inicioTurno(M, 0));
    if (!mountedRef.current) return;
    busyRef.current = false;
    rerender();
    if (M.fim !== null) await finishIfOver();
  }, [M, boss.nome, finishIfOver, golpe, jogarCarta, pausado, rapido, reagir, rerender]);

  // Helper to hit-test drop zones under (x, y)
  const hitTestDrop = useCallback(
    (x: number, y: number) => {
      const elements = document.elementsFromPoint(x, y);
      let slotIdx: number | null = null;
      let targetUid: number | null = null;
      let hitEnemyHero = false;
      let hoverField = false;
      let inArena = false;

      for (const el of elements) {
        if (el instanceof HTMLElement) {
          if (el.id === 'h1' || el.closest('#h1')) hitEnemyHero = true;
          if (el.id === 'terreno' || el.closest('#terreno')) {
            hoverField = true;
            inArena = true;
          }
          if (el.classList.contains('arena') || el.classList.contains('mesa')) inArena = true;
          const vagaEl = el.closest('.vaga') as HTMLElement | null;
          if (vagaEl) {
            inArena = true;
            const sAttr = Number(vagaEl.dataset.s);
            const iAttr = Number(vagaEl.dataset.i);
            const uidAttr = vagaEl.dataset.uid ? Number(vagaEl.dataset.uid) : null;
            if (uidAttr) targetUid = uidAttr;
            else if (sAttr === 0 && !Number.isNaN(iAttr)) slotIdx = iAttr;
          }
        }
      }
      if (!inArena) {
        const arenaEl = document.querySelector('.arena');
        if (arenaEl) {
          const r = arenaEl.getBoundingClientRect();
          if (x >= r.left - 20 && x <= r.right + 20 && y >= r.top - 20 && y <= r.bottom + 15) {
            inArena = true;
          }
        }
      }
      return {slotIdx, targetUid, hitEnemyHero, hoverField, inArena};
    },
    []
  );

  // Drag-and-drop initiation for hand cards
  const startHandDrag = (e: React.PointerEvent<HTMLDivElement>, h: number, id: string) => {
    const eu = M.p[0];
    const minha = turnRef.current === 0 && !busyRef.current && M.fim === null;
    if (!minha || podeJogar(M, 0, id) || eu.mao[h] !== id) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const isMouse = e.pointerType === 'mouse';
    let activated = false;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!activated) {
        const dist = Math.hypot(dx, dy);
        if (dist < 11) return;
        // On touch, allow horizontal scrolling of hand unless pulling upward toward arena
        if (!isMouse && !(dy < -10 && Math.abs(dy) >= Math.abs(dx) * 0.7)) {
          cleanup();
          return;
        }
        activated = true;
        unlockAudio();
        vibrar(hapticsEnabled, 12);
        selRef.current = null;
      }

      const hit = hitTestDrop(ev.clientX, ev.clientY);
      const card = CARTAS[id];
      const needTarget = pedeAlvo(card);
      const validUids = needTarget
        ? vivos(M, needTarget === 'inimigo' ? 1 : 0).map((u) => u.uid)
        : [];
      const hoverTargetUid =
        hit.targetUid && validUids.includes(hit.targetUid) ? hit.targetUid : null;

      const nextDrag: DragCardState = {
        kind: 'card',
        h,
        id,
        x: ev.clientX,
        y: ev.clientY,
        startX,
        startY,
        hoverSlot: card.tipo === 'criatura' ? hit.slotIdx : null,
        hoverTargetUid,
        hoverField: card.tipo === 'campo' ? hit.hoverField : false,
        inArena: hit.inArena,
      };
      dragRef.current = nextDrag;
      setDrag(nextDrag);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    const onUp = async () => {
      cleanup();
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!activated || !d || d.kind !== 'card') return;

      const card = CARTAS[d.id];
      const needTarget = pedeAlvo(card);
      if (needTarget) {
        if (d.hoverTargetUid) {
          await jogarCarta(d.h, d.hoverTargetUid, undefined, true);
        }
      } else if (card.tipo === 'criatura') {
        if (d.hoverSlot !== null || d.inArena) {
          await jogarCarta(d.h, undefined, d.hoverSlot ?? undefined, true);
        }
      } else if (d.hoverField || d.inArena) {
        await jogarCarta(d.h, undefined, undefined, true);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Drag-to-attack initiation for ready friendly creatures
  const startAttackDrag = (e: React.PointerEvent<HTMLDivElement>, u: CreatureInstance) => {
    const minha = turnRef.current === 0 && !busyRef.current && M.fim === null;
    if (!minha || !pronta(M, u)) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const originEl = e.currentTarget.querySelector('.corpo') || e.currentTarget;
    const origin = centro(originEl);
    let activated = false;

    const legal = alvosDe(M, 0, u);
    const legalUids = legal.criaturas.map((x) => x.uid);

    const onMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!activated) {
        if (dist < 12) return;
        activated = true;
        unlockAudio();
        vibrar(hapticsEnabled, 12);
        selRef.current = {t: 'atk', uid: u.uid};
      }

      const hit = hitTestDrop(ev.clientX, ev.clientY);
      let hoverTarget: 'h' | number | null = null;
      if (hit.targetUid && legalUids.includes(hit.targetUid)) {
        hoverTarget = hit.targetUid;
      } else if (hit.hitEnemyHero && legal.heroi) {
        hoverTarget = 'h';
      }

      const nextDrag: DragAttackState = {
        kind: 'attack',
        uid: u.uid,
        origin,
        x: ev.clientX,
        y: ev.clientY,
        hoverTarget,
      };
      dragRef.current = nextDrag;
      setDrag(nextDrag);
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    const onUp = async () => {
      cleanup();
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!activated || !d || d.kind !== 'attack') return;

      if (d.hoverTarget !== null) {
        await golpe(d.uid, d.hoverTarget);
      } else {
        selRef.current = null;
        rerender();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Compute valid targets for highlights
  const eu = M.p[0];
  const ini = M.p[1];
  const minha = turnRef.current === 0 && !busyRef.current && M.fim === null;
  const sel = selRef.current;

  let miras: number[] = [];
  let heroiAlvo = false;
  if (drag?.kind === 'attack') {
    const u = todasCriaturas(M).find((x) => x.uid === drag.uid);
    if (u && pronta(M, u)) {
      const l = alvosDe(M, 0, u);
      miras = l.criaturas.map((x) => x.uid);
      heroiAlvo = l.heroi;
    }
  } else if (drag?.kind === 'card') {
    const need = pedeAlvo(CARTAS[drag.id]);
    if (need) {
      miras = vivos(M, need === 'inimigo' ? 1 : 0).map((x) => x.uid);
    }
  } else if (sel?.t === 'atk') {
    const u = todasCriaturas(M).find((x) => x.uid === sel.uid);
    if (u && pronta(M, u)) {
      const l = alvosDe(M, 0, u);
      miras = l.criaturas.map((x) => x.uid);
      heroiAlvo = l.heroi;
    } else {
      selRef.current = null;
    }
  } else if (sel?.t === 'mira') {
    const cardId = eu.mao[sel.h];
    if (cardId) {
      const a = pedeAlvo(CARTAS[cardId]);
      miras = vivos(M, a === 'inimigo' ? 1 : 0).map((x) => x.uid);
    }
  }

  // Check if player has any possible actions left (for smart End Turn glow)
  const hasPlayableCard = minha && eu.mao.some((id) => !podeJogar(M, 0, id));
  const hasReadyCreature = minha && vivos(M, 0).some((u) => pronta(M, u));
  const turnDone = minha && !hasPlayableCard && !hasReadyCreature;

  const previewCost = drag?.kind === 'card' ? custo(M, drag.id) : 0;

  const handleCardInHandClick = (h: number) => {
    if (M.fim !== null) return;
    unlockAudio();
    tocarSom(somEnabled, 'toque');
    const id = eu.mao[h];
    const c = CARTAS[id];
    const porque = minha ? podeJogar(M, 0, id) : 'Espere a sua vez.';
    const actionLabel = {
      criatura: 'Invocar',
      magia: pedeAlvo(c) ? 'Escolher alvo' : 'Lançar',
      armadilha: 'Armar',
      campo: 'Ativar campo',
    }[c.tipo];

    onZoom(
      id,
      [
        {
          label: actionLabel,
          disabled: Boolean(porque),
          onClick: async () => {
            if (!mountedRef.current || busyRef.current || turnRef.current !== 0) return;
            if (pedeAlvo(c)) {
              selRef.current = {t: 'mira', h};
              rerender();
            } else {
              await jogarCarta(h);
            }
          },
        },
      ],
      porque || ''
    );
  };

  const handleSlotClick = async (side: number, u: CreatureInstance | null, slotIndex: number) => {
    if (heldRef.current) {
      heldRef.current = false;
      return;
    }
    if (M.fim !== null) return;
    unlockAudio();
    const isTarget = u ? miras.includes(u.uid) : false;

    if (sel?.t === 'mira' && u && isTarget) {
      await jogarCarta(sel.h, u.uid, slotIndex);
      return;
    }
    if (!minha) {
      if (u) onZoom(u.id);
      return;
    }
    if (sel?.t === 'atk' && u && isTarget) {
      await golpe(sel.uid, u.uid);
      return;
    }
    if (u && side === 0 && pronta(M, u)) {
      tocarSom(somEnabled, 'toque');
      selRef.current = sel?.t === 'atk' && sel.uid === u.uid ? null : {t: 'atk', uid: u.uid};
      rerender();
      return;
    }
    selRef.current = null;
    rerender();
    if (u) onZoom(u.id);
  };

  const startLongPress = (e: React.PointerEvent, cardId: string | undefined) => {
    heldRef.current = false;
    if (!cardId) return;
    const x = e.clientX;
    const y = e.clientY;
    window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      if (!dragRef.current) {
        heldRef.current = true;
        onZoom(cardId);
      }
    }, 450);
    const cancel = () => window.clearTimeout(longPressTimerRef.current);
    const onMove = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - x, ev.clientY - y) > 10) cancel();
    };
    window.addEventListener('pointerup', cancel, {once: true});
    window.addEventListener('pointercancel', cancel, {once: true});
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', () => window.removeEventListener('pointermove', onMove), {
      once: true,
    });
  };

  const statusMessage =
    drag?.kind === 'card'
      ? pedeAlvo(CARTAS[drag.id])
        ? 'Solte sobre um alvo iluminado.'
        : CARTAS[drag.id].tipo === 'criatura'
          ? 'Solte em um espaço vazio da sua fileira.'
          : CARTAS[drag.id].tipo === 'campo'
            ? 'Solte no círculo central para ativar o campo.'
            : 'Solte na arena para ativar.'
      : drag?.kind === 'attack'
        ? heroiAlvo
          ? `Solte no inimigo ou no retrato de ${boss.nome.split(',')[0]}.`
          : 'Solte sobre uma criatura inimiga.'
        : sel?.t === 'mira'
          ? 'Toque no alvo da magia.'
          : sel?.t === 'atk'
            ? heroiAlvo
              ? `Toque no alvo, ou no retrato de ${boss.nome.split(',')[0]}.`
              : 'Toque na criatura que quer atacar.'
            : turnDone
              ? 'Sem ações — toque em Encerrar turno.'
              : msgRef.current;

  const terrenoCard = M.terreno ? CARTAS[M.terreno] : null;

  const renderHeroMedal = (s: 0 | 1) => {
    const p = s === 0 ? eu : ini;
    const isHeroTarget =
      s === 1 && (heroiAlvo || (drag?.kind === 'attack' && drag.hoverTarget === 'h'));
    const fullName = s === 0 ? 'Você' : boss.nome;
    const shortName = s === 0 ? 'Você' : boss.nome.split(',')[0];
    const avatar = s === 1 ? arte(boss.rosto) : personagemArte('hero-invocador');

    return (
      <div className="flex w-[84px] shrink-0 flex-col items-center gap-1 sm:w-[98px]">
        <div
          id={`h${s}`}
          role="button"
          tabIndex={0}
          aria-label={`${fullName} · ${Math.max(0, p.vida)} de vida · ${p.mana} de ${p.teto} mana`}
          onClick={async () => {
            if (!minha) return;
            if (sel?.t === 'atk' && s === 1 && heroiAlvo) {
              await golpe(sel.uid, 'h');
            }
          }}
          onKeyDown={async (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && minha && sel?.t === 'atk' && s === 1 && heroiAlvo) {
              e.preventDefault();
              await golpe(sel.uid, 'h');
            }
          }}
          className={`hero-medal ${isHeroTarget ? 'alvo' : ''}`}
        >
          <img className="avatar" src={avatar} alt={fullName} referrerPolicy="no-referrer" />
          <span className="hero-hp-badge">{Math.max(0, p.vida)}</span>
        </div>
        <span className="w-full truncate text-center text-[11px] font-bold leading-tight text-[#f4eefc] sm:text-xs">
          {shortName}
        </span>
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[10px] font-extrabold tabular-nums leading-none text-[#70ccff]">
            {p.mana}/{p.teto} Mana
          </span>
          <span className="manas" aria-hidden="true">
            {Array.from({length: 8}, (_, i) => {
              const isOn = i < p.mana;
              const isPreview = s === 0 && previewCost > 0 && isOn && i >= p.mana - previewCost;
              return (
                <i
                  key={i}
                  className={isPreview ? 'on preview' : isOn ? 'on' : i < p.teto ? 'gasta' : ''}
                />
              );
            })}
          </span>
        </div>
      </div>
    );
  };

  const renderDeckAndTraps = (s: 0 | 1) => {
    const p = s === 0 ? eu : ini;
    return (
      <div className="flex shrink-0 items-center gap-1.5">
        {p.arm.length > 0 && (
          <span className="armas">
            {p.arm.map((armId, idx) => (
              <i
                key={idx}
                title={s === 0 ? CARTAS[armId]?.n : 'Armadilha inimiga'}
                onClick={(e) => {
                  e.stopPropagation();
                  if (s === 0 && armId) onZoom(armId);
                }}
              />
            ))}
          </span>
        )}
        <div
          title={`Baralho: ${p.deck.length} cartas · Mortos: ${p.mortos.length}`}
          className="relative flex h-8 w-6 shrink-0 items-center justify-center overflow-hidden rounded border border-[#d4af5a]/70 shadow"
        >
          <img
            src={ASSETS.cardBack}
            alt="Baralho"
            className="h-full w-full object-cover opacity-85"
            referrerPolicy="no-referrer"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[10px] font-extrabold tabular-nums text-white">
            {p.deck.length}
          </span>
        </div>
        {p.mortos.length > 0 && (
          <div
            title={`Cemitério: ${p.mortos.length}`}
            className="flex items-center gap-0.5 text-[11px] font-bold tabular-nums text-[#b2a7c8]"
          >
            <Skull className="h-3.5 w-3.5" />
            {p.mortos.length}
          </div>
        )}
      </div>
    );
  };

  const renderRow = (s: 0 | 1) => {
    const draggingCreature =
      drag?.kind === 'card' && CARTAS[drag.id].tipo === 'criatura';

    return (
      <div className="fila">
        {M.p[s].campo.map((u, idx) => {
          const classes = ['vaga'];
          const cardDef = u ? CARTAS[u.id] : null;
          const curAtk = u ? ataqueDe(M, u) : 0;
          const baseAtk = cardDef?.a ?? 0;
          const hasEntSai = Boolean(cardDef && ((cardDef.ent && cardDef.ent.length > 0) || (cardDef.sai && cardDef.sai.length > 0)));
          const furyActive = Boolean(u && u.kw.includes('furia') && u.v < u.max);
          const atkState = u ? (curAtk > baseAtk ? 'buff' : curAtk < baseAtk ? 'nerf' : '') : '';
          const hpState = u ? (u.v < u.max ? 'ferido' : u.v > (cardDef?.v ?? u.max) ? 'buff' : '') : '';

          if (u) {
            classes.push('cheia');
            if (u.kw.includes('provocar')) classes.push('prov', 'kw-provocar');
            if (u.kw.includes('voar')) classes.push('kw-voar');
            if (u.kw.includes('impeto')) classes.push('kw-impeto');
            if (u.kw.includes('veneno')) classes.push('kw-veneno');
            if (u.kw.includes('roubo')) classes.push('kw-roubo');
            if (u.kw.includes('furia')) classes.push('kw-furia');
            if (furyActive) classes.push('kw-furia-on');
            if (u.kw.includes('atropelar')) classes.push('kw-atropelar');
            if (u.kw.includes('duplo')) classes.push('kw-duplo');
            if (u.kw.includes('regen')) classes.push('kw-regen');
            if (hasEntSai) classes.push('kw-ritual');
            if (u.escudo) classes.push('escudado');
            if (u.gelo) classes.push('gelado');
            if (s === 0 && minha && pronta(M, u)) classes.push('pronta');
            if (sel?.t === 'atk' && sel.uid === u.uid) classes.push('sel');
            if (miras.includes(u.uid)) classes.push('alvo');
            if (
              (drag?.kind === 'attack' && drag.hoverTarget === u.uid) ||
              (drag?.kind === 'card' && drag.hoverTargetUid === u.uid)
            ) {
              classes.push('drop-hover');
            }
          } else if (s === 0 && draggingCreature) {
            classes.push('drop-ready');
            if (drag.hoverSlot === idx) classes.push('drop-hover');
          }

          // Unique skill badges shown beneath stat plate (include live escudo if granted by buff)
          const badgeKeys = u
            ? Array.from(new Set([...u.kw, ...(u.escudo ? ['escudo'] : [])]))
            : [];

          return (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              data-s={s}
              data-i={idx}
              data-uid={u ? u.uid : ''}
              aria-label={u && cardDef ? cardDef.n : 'Espaço vazio'}
              style={u && cardDef ? ({'--el': ELEM[cardDef.el].c} as React.CSSProperties) : undefined}
              className={classes.join(' ')}
              onPointerDown={(e) => {
                startLongPress(e, u?.id);
                if (u && s === 0) startAttackDrag(e, u);
              }}
              onClick={() => handleSlotClick(s, u, idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSlotClick(s, u, idx);
                }
              }}
            >
              {u && cardDef && (
                <>
                  <div className="base" style={{backgroundImage: `url("${arte(u.id)}")`}} />
                  <div className="pedestal-ring" aria-hidden="true" />
                  <div className="sombra-chao" aria-hidden="true" />

                  <div className="holo">
                    <div className="skill-fx" aria-hidden="true">
                      {u.kw.includes('provocar') && <span className="fx-provocar" />}
                      {u.kw.includes('voar') && <span className="fx-voar" />}
                      {u.kw.includes('impeto') && <span className="fx-impeto" />}
                      {u.kw.includes('veneno') && (
                        <span className="fx-veneno">
                          <i />
                          <i />
                          <i />
                        </span>
                      )}
                      {u.kw.includes('roubo') && <span className="fx-roubo" />}
                      {u.kw.includes('furia') && <span className={`fx-furia ${furyActive ? 'ativo' : ''}`} />}
                      {u.kw.includes('atropelar') && <span className="fx-atropelar" />}
                      {u.kw.includes('duplo') && <span className="fx-duplo" />}
                      {u.kw.includes('regen') && (
                        <span className="fx-regen">
                          <i />
                          <i />
                          <i />
                        </span>
                      )}
                      {u.escudo && <span className="fx-escudo" />}
                      {u.gelo > 0 && <span className="fx-gelo" />}
                    </div>

                    <div className="corpo">
                      <UnitModel id={u.id} alt={cardDef.n} />
                    </div>

                    <div className="placa">
                      <span className={`atk ${atkState}`}>⚔{curAtk}</span>
                      <span className="placa-sep" aria-hidden="true" />
                      <span className={`hp ${hpState}`}>♥{Math.max(0, u.v)}</span>
                    </div>

                    {(badgeKeys.length > 0 || u.gelo > 0) && (
                      <div className="marcas-icons">
                        {badgeKeys.slice(0, 4).map((k) => {
                          const info = KW[k];
                          if (!info) return null;
                          return (
                            <span
                              key={k}
                              className={`kw-chip kw-chip-${k}`}
                              title={`${info[0]}: ${info[1]}`}
                            >
                              <img src={abilityArt(k)} alt={info[0]} />
                            </span>
                          );
                        })}
                        {u.gelo > 0 && (
                          <span className="kw-chip kw-chip-gelo" title="Congelada: perde o próximo ataque.">
                            ❄
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const untargetedCardDropActive =
    drag?.kind === 'card' &&
    CARTAS[drag.id].tipo !== 'criatura' &&
    CARTAS[drag.id].tipo !== 'campo' &&
    !pedeAlvo(CARTAS[drag.id]) &&
    drag.inArena;

  // Targeting SVG arrow calculations
  const arrowPoints = (() => {
    if (drag?.kind === 'attack') {
      return {from: drag.origin, to: {x: drag.x, y: drag.y}, color: drag.hoverTarget !== null ? '#ffd86b' : '#ff3b5c'};
    }
    if (drag?.kind === 'card' && pedeAlvo(CARTAS[drag.id])) {
      return {
        from: {x: drag.x, y: drag.y - 30},
        to: {x: drag.x, y: drag.y - 70},
        color: drag.hoverTargetUid ? '#ffd86b' : ELEM[CARTAS[drag.id].el].c,
      };
    }
    return null;
  })();

  return (
    <div
      ref={rootRef}
      className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col gap-1.5 px-2.5 py-2 sm:px-5 lg:grid lg:grid-cols-[1fr_290px] lg:gap-5 lg:py-4"
    >
      {/* Always-top-right Pause & Settings Button */}
      <button
        type="button"
        id="pausa"
        aria-label="Pausa e Configurações"
        className="sec absolute top-2 right-2.5 z-20 flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#d4af5a]/55 bg-[#120b20]/90 px-3 text-xs font-bold text-[#f4eefc] shadow-lg backdrop-blur-md hover:border-[#ffd86b] sm:top-3 sm:right-5"
        onClick={() => {
          tocarSom(somEnabled, 'toque');
          pausedRef.current = true;
          setPaused(true);
        }}
      >
        <Pause className="h-4 w-4 text-[#ffd86b]" />
        <Settings className="h-4 w-4 text-[#b2a7c8]" />
        <span className="hidden sm:inline">Pausa</span>
      </button>

      {/* Main Duel Column */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
        {/* Opponent Top Dock: Symmetrical circular portrait on left + fanned mini hand */}
        <div className="flex items-center gap-2.5 pr-[96px] sm:gap-3 sm:pr-[126px] lg:pr-0">
          {renderHeroMedal(1)}

          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-[#b2a7c8]">
                Rank {boss.rank} · {ini.mao.length} {ini.mao.length === 1 ? 'carta' : 'cartas'} na mão
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              {/* Fanned enemy hand backs */}
              <div className="flex items-center pl-1" aria-label={`Inimigo tem ${ini.mao.length} cartas`}>
                {Array.from({length: Math.min(7, ini.mao.length)}, (_, idx) => (
                  <div
                    key={idx}
                    className="-ml-2.5 first:ml-0 h-11 w-8 overflow-hidden rounded border border-[#d4af5a]/70 bg-[#140d23] shadow-md sm:h-12 sm:w-9"
                    style={{transform: `rotate(${(idx - (Math.min(7, ini.mao.length) - 1) / 2) * 3.5}deg)`}}
                  >
                    <img
                      src={ASSETS.cardBack}
                      alt=""
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ))}
                {ini.mao.length > 7 && (
                  <span className="ml-1.5 text-xs font-extrabold tabular-nums text-[#ffd86b]">
                    +{ini.mao.length - 7}
                  </span>
                )}
              </div>

              {renderDeckAndTraps(1)}
            </div>
          </div>
        </div>

        {/* 3D Battlefield Arena with Centered Small Circular Field Spell Socket */}
        <div className={`arena ${untargetedCardDropActive ? 'drop-zone-active' : ''}`}>
          <div className="clima" />
          <div className="mesa">
            {renderRow(1)}
            <div className="divisa">
              <div
                id="terreno"
                role="button"
                tabIndex={0}
                title={
                  terrenoCard
                    ? `${terrenoCard.n}: ${terrenoCard.txt}`
                    : 'Espaço para carta de Campo'
                }
                aria-label={
                  terrenoCard
                    ? `Campo ativo: ${terrenoCard.n}`
                    : 'Espaço vazio para carta de Campo'
                }
                style={
                  terrenoCard
                    ? ({'--el': ELEM[terrenoCard.el].c} as React.CSSProperties)
                    : undefined
                }
                onClick={() => {
                  if (terrenoCard) {
                    tocarSom(somEnabled, 'toque');
                    onZoom(terrenoCard.id);
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && terrenoCard) {
                    e.preventDefault();
                    onZoom(terrenoCard.id);
                  }
                }}
                className={`campo-slot ${terrenoCard ? 'ativo' : ''} ${
                  drag?.kind === 'card' && CARTAS[drag.id].tipo === 'campo'
                    ? drag.hoverField
                      ? 'drop-hover'
                      : 'drop-ready'
                    : ''
                }`}
              >
                {terrenoCard ? (
                  <img
                    src={arte(terrenoCard.id)}
                    alt={terrenoCard.n}
                    className="h-full w-full rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#d4af5a]/65" />
                )}
              </div>
            </div>
            {renderRow(0)}
          </div>
        </div>

        {/* Midline Combat Prompt, Player Deck/Traps & End Turn Thumb Action */}
        <div className="flex items-center justify-between gap-2 px-0.5" aria-live="polite">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {renderDeckAndTraps(0)}
            <p className="truncate text-xs font-semibold text-[#c8bedc] sm:text-sm">
              {statusMessage}
            </p>
          </div>
          <button
            type="button"
            id="passar"
            disabled={!minha}
            onClick={() => {
              if (minha) {
                tocarSom(somEnabled, 'toque');
                vibrar(hapticsEnabled, 16);
                turnoInimigo();
              }
            }}
            className={`flex min-h-[44px] shrink-0 items-center gap-1.5 px-3.5 py-2 text-xs sm:px-4 sm:text-sm ${
              turnDone ? 'pronto-turno' : ''
            }`}
          >
            <Swords className="h-4 w-4" />
            <span>Encerrar turno</span>
          </button>
        </div>

        {/* Bottom Player Dock: Circular Player Portrait STRICTLY on LEFT, Hand Cards beside it */}
        <div className="flex items-center gap-2 border-t border-[#d4af5a]/25 pt-1.5 sm:gap-3">
          {renderHeroMedal(0)}

          <div className="mao">
            {eu.mao.map((id, h) => {
              const affordable = minha && !podeJogar(M, 0, id);
              const isBeingDragged = drag?.kind === 'card' && drag.h === h;
              return (
                <CardView
                  key={`${id}-${h}`}
                  id={id}
                  dataHandIndex={h}
                  costOverride={custo(M, id)}
                  playable={affordable}
                  className={`${custo(M, id) > eu.mana ? 'cara' : ''} ${isBeingDragged ? 'arrastando' : ''}`}
                  onDragStartAttempt={(e) => startHandDrag(e, h, id)}
                  onClick={() => handleCardInHandClick(h)}
                  onLongPress={() => onZoom(id)}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop Side Sanctum Panel */}
      <aside className="hidden lg:flex lg:flex-col lg:gap-4 lg:pt-12">
        <div className="caixa space-y-3">
          <div className="flex items-center gap-3">
            <img
              src={arte(boss.rosto)}
              alt={boss.nome}
              className="h-14 w-14 rounded-full border-2 border-[#d4af5a] object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#ffd86b]">Rank {boss.rank}</div>
              <div className="truncate font-bold text-white">{boss.nome}</div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[#b2a7c8]">{boss.fala}</p>
        </div>

        <div className="caixa space-y-2.5">
          <div className="text-xs font-bold tracking-wider text-[#ffd86b]">Estado da Batalha</div>
          <div className="flex justify-between text-sm">
            <span className="text-[#b2a7c8]">Sua Mana</span>
            <span className="font-bold tabular-nums text-[#70ccff]">
              {eu.mana} / {eu.teto}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#b2a7c8]">Cemitério (Você / Inimigo)</span>
            <span className="font-bold tabular-nums">
              {eu.mortos.length} / {ini.mortos.length}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#b2a7c8]">Armadilhas ativas</span>
            <span className="font-bold tabular-nums">
              {eu.arm.length} / {ini.arm.length}
            </span>
          </div>
        </div>

        {terrenoCard && (
          <div className="caixa space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#ffd86b]">
              <ShieldAlert className="h-4 w-4" />
              Campo Ativo
            </div>
            <div className="text-sm font-bold text-white">{terrenoCard.n}</div>
            <p className="text-xs text-[#b2a7c8]">{terrenoCard.txt}</p>
          </div>
        )}
      </aside>

      {/* Dragging Card Ghost */}
      {drag?.kind === 'card' && (
        <div
          className="pointer-events-none fixed z-50 w-[114px] drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
          style={{
            left: drag.x - 57,
            top: drag.y - 96,
            transform: `rotate(${Math.max(-12, Math.min(12, (drag.x - drag.startX) * 0.08))}deg) scale(1.08)`,
          }}
        >
          <CardView id={drag.id} costOverride={custo(M, drag.id)} playable />
        </div>
      )}

      {/* Drag-to-Attack SVG Targeting Arrow */}
      {arrowPoints && drag?.kind === 'attack' && (
        <svg
          className="pointer-events-none fixed inset-0 z-50 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <filter id="arrow-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d={`M ${arrowPoints.from.x} ${arrowPoints.from.y} Q ${(arrowPoints.from.x + arrowPoints.to.x) / 2} ${Math.min(arrowPoints.from.y, arrowPoints.to.y) - 65} ${arrowPoints.to.x} ${arrowPoints.to.y}`}
            fill="none"
            stroke={arrowPoints.color}
            strokeWidth="5"
            strokeDasharray="12 8"
            strokeLinecap="round"
            filter="url(#arrow-glow)"
          />
          <circle
            cx={arrowPoints.to.x}
            cy={arrowPoints.to.y}
            r="16"
            fill="none"
            stroke={arrowPoints.color}
            strokeWidth="3"
            filter="url(#arrow-glow)"
          />
          <circle cx={arrowPoints.to.x} cy={arrowPoints.to.y} r="5" fill="#fff" />
        </svg>
      )}

      {/* Fixed FX layer */}
      <div ref={fxRef} className="fx" />

      {/* Pause Modal */}
      {paused && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              pausedRef.current = false;
              setPaused(false);
            }
          }}
        >
          <div className="caixa flex w-full max-w-xs flex-col gap-2.5 text-center">
            <h2>Pausa e Configurações</h2>
            <button
              type="button"
              onClick={() => {
                pausedRef.current = false;
                setPaused(false);
              }}
            >
              Continuar duelo
            </button>
            <button
              type="button"
              className="sec"
              onClick={() => onUpdateSave((prev) => ({...prev, som: !prev.som}))}
            >
              Som: {save.som ? 'Ligado' : 'Desligado'}
            </button>
            <button
              type="button"
              className="sec"
              onClick={() => onUpdateSave((prev) => ({...prev, musica: !prev.musica}))}
            >
              Música: {save.musica ? 'Ligada' : 'Desligada'}
            </button>
            <button
              type="button"
              className="sec"
              onClick={() => onUpdateSave((prev) => ({...prev, vibrar: !prev.vibrar}))}
            >
              Vibração: {save.vibrar ? 'Ligada' : 'Desligada'}
            </button>
            <button
              type="button"
              className="sec"
              onClick={() => onUpdateSave((prev) => ({...prev, rapido: !prev.rapido}))}
            >
              Animações: {save.rapido ? 'Rápidas' : 'Normais'}
            </button>
            <button
              type="button"
              className="sec"
              onClick={() => {
                pausedRef.current = false;
                setPaused(false);
                onExitToMenu();
              }}
            >
              Desistir e sair
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
