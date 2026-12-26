import {arte, effectArt, type EffectVisualKind} from './artwork';
import {CARTAS, ELEM, TIPO} from './cards';
import {getCachedModelSrc} from './modelCutout';

export interface Point {
  x: number;
  y: number;
}

const isReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function centro(el: Element | null): Point {
  if (!el) return {x: window.innerWidth / 2, y: window.innerHeight / 2};
  const r = el.getBoundingClientRect();
  return {x: r.left + r.width / 2, y: r.top + r.height / 2};
}

function por(fxRoot: HTMLElement, html: string, x: number, y: number, css = '', cls = '') {
  const d = document.createElement('div');
  d.innerHTML = html;
  d.style.cssText = `left:${x}px;top:${y}px;${css}`;
  d.className = cls;
  fxRoot.append(d);
  return d;
}

export function anima(
  el: Element,
  keyframes: Keyframe[],
  ms: number,
  rapido: boolean,
  opts: KeyframeAnimationOptions = {}
) {
  const dur = isReducedMotion() ? 1 : rapido ? ms * 0.58 : ms;
  return el
    .animate(keyframes, {duration: dur, easing: 'ease-out', fill: 'forwards', ...opts})
    .finished.catch(() => {});
}

function some(
  el: HTMLElement,
  keyframes: Keyframe[],
  ms: number,
  rapido: boolean,
  opts: KeyframeAnimationOptions = {}
) {
  return anima(el, keyframes, ms, rapido, opts).then(() => el.remove());
}

export function faiscas(fxRoot: HTMLElement, p: Point, cor: string, rapido: boolean, n = 18) {
  if (isReducedMotion()) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const dist = 28 + Math.random() * 90;
    const size = 2.5 + Math.random() * 6.5;
    const el = por(
      fxRoot,
      '',
      p.x,
      p.y,
      `width:${size}px;height:${size * (1 + Math.random())}px;border-radius:2px;background:${cor};box-shadow:0 0 10px ${cor},0 0 20px ${cor}`
    );
    some(
      el,
      [
        {transform: 'translate(0,0) scale(1)', opacity: 1},
        {
          transform: `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist + 24}px) rotate(${180 + Math.random() * 240}deg) scale(0.2)`,
          opacity: 0,
        },
      ],
      760,
      rapido
    );
  }
}

export function numeroFlutuante(fxRoot: HTMLElement, p: Point, text: string, cor: string, rapido: boolean) {
  const el = por(fxRoot, text, p.x - 20, p.y - 30, `color:${cor}`, 'num');
  some(
    el,
    [
      {transform: 'scale(2.1) translateY(6px)', opacity: 0},
      {transform: 'scale(1) translateY(0)', opacity: 1, offset: 0.25},
      {transform: 'scale(0.95) translateY(-50px)', opacity: 0},
    ],
    1000,
    rapido
  );
}

export function anel(fxRoot: HTMLElement, p: Point, cor: string, rapido: boolean) {
  const el = por(
    fxRoot,
    '',
    p.x - 32,
    p.y - 16,
    `width:64px;height:32px;border:3px solid ${cor};outline:2px solid #040208;border-radius:50%;box-shadow:0 0 20px ${cor},inset 0 0 14px ${cor}`
  );
  some(el, [{transform: 'scale(0.2)', opacity: 1}, {transform: 'scale(3.2)', opacity: 0}], 660, rapido);
}

export function effectBurst(
  fxRoot: HTMLElement,
  p: Point,
  kind: EffectVisualKind,
  cor: string,
  rapido: boolean,
  size = 76
) {
  if (isReducedMotion()) return;
  const el = por(
    fxRoot,
    `<img src="${effectArt(kind, cor)}" alt="" style="width:100%;height:100%;object-fit:contain;display:block"/>`,
    p.x - size / 2,
    p.y - size / 2,
    `width:${size}px;height:${size}px;pointer-events:none`
  );
  some(
    el,
    [
      {transform: 'scale(0.35) rotate(-10deg)', opacity: 0},
      {transform: 'scale(1.18) rotate(4deg)', opacity: 1, offset: 0.35},
      {transform: 'scale(1.45) rotate(0deg)', opacity: 0},
    ],
    640,
    rapido
  );
}

export function pilarLuz(fxRoot: HTMLElement, p: Point, cor: string, rapido: boolean) {
  const el = por(
    fxRoot,
    '',
    p.x - 34,
    p.y - 260,
    `width:68px;height:270px;background:linear-gradient(transparent,${cor});border-radius:50%;filter:blur(4px)`
  );
  some(
    el,
    [
      {transform: 'scaleX(0)', opacity: 0},
      {transform: 'scaleX(1.45)', opacity: 0.95, offset: 0.35},
      {transform: 'scaleX(0.1)', opacity: 0},
    ],
    700,
    rapido
  );
}

export function faixaBanner(fxRoot: HTMLElement, text: string, cor = '#fff', rapido = false) {
  const el = por(fxRoot, text, 0, 0, `color:${cor}`, 'faixa');
  return some(
    el,
    [
      {transform: 'translateX(-100%)', opacity: 0},
      {transform: 'none', opacity: 1, offset: 0.2},
      {transform: 'none', opacity: 1, offset: 0.8},
      {transform: 'translateX(100%)', opacity: 0},
    ],
    1180,
    rapido
  );
}

export function tremerTela(target: HTMLElement | null, forca = 9) {
  if (!target || isReducedMotion()) return;
  target.animate(
    [0, -forca, forca, -forca / 2, forca / 2, 0].map((x) => ({
      transform: `translate(${x}px,${-x / 3}px)`,
    })),
    {duration: 320}
  );
}

export function slashVisual(fxRoot: HTMLElement, para: Point, cor: string, rapido: boolean) {
  const el = por(
    fxRoot,
    `<img src="${effectArt('slash', cor)}" alt="" style="width:100%;height:100%;object-fit:contain;display:block"/>`,
    para.x - 62,
    para.y - 52,
    `width:124px;height:104px;pointer-events:none`
  );
  some(
    el,
    [
      {transform: 'scale(0.45) rotate(-18deg)', opacity: 0.9},
      {transform: 'scale(1.15) rotate(6deg)', opacity: 1, offset: 0.38},
      {transform: 'scale(1.45) rotate(12deg)', opacity: 0},
    ],
    420,
    rapido
  );
}

export function spellWave(fxRoot: HTMLElement, midY: number, cor: string, rapido: boolean) {
  for (let i = 0; i < 18; i++) {
    const el = por(
      fxRoot,
      '',
      -180,
      midY - 140 + Math.random() * 260,
      `width:180px;height:4px;background:linear-gradient(90deg,transparent,${cor});box-shadow:0 0 10px ${cor}`
    );
    some(
      el,
      [{transform: 'none'}, {transform: `translateX(${window.innerWidth + 360}px)`}],
      440 + Math.random() * 440,
      rapido
    );
  }
}

export function cardMarkupHtml(id: string): string {
  const c = CARTAS[id];
  if (!c) return '';
  const elColor = ELEM[c.el].c;
  return `<div class="carta t-${c.tipo} r${c.r}" style="--el:${elColor}"><div class="in"><div class="nome"><span>${c.n}</span></div><div class="art"><img src="${arte(id)}" alt="" draggable="false"/></div><div class="linha">${TIPO[c.tipo]} · ${ELEM[c.el].n}</div><div class="txt">${c.txt}</div>${
    c.tipo === 'criatura'
      ? `<div class="st"><span class="atk">⚔ ${c.a}</span><i></i><span class="hp">♥ ${c.v}</span></div>`
      : `<div class="st"><i></i></div>`
  }</div><span class="custo">${c.c}</span>${c.r >= 3 ? '<span class="holo-brilho"></span>' : ''}</div>`;
}

export function porCartaVoadora(fxRoot: HTMLElement, id: string, x: number, y: number, widthPx: number) {
  return por(fxRoot, cardMarkupHtml(id), x, y, `width:${widthPx}px`);
}

export function porSpriteVoador(fxRoot: HTMLElement, id: string, x: number, y: number, cor: string) {
  const {src, isCutoutReady} = getCachedModelSrc(id);
  const frameStyle = isCutoutReady
    ? `width:142px;height:130px;filter:drop-shadow(0 0 2px #040208) drop-shadow(0 0 12px ${cor}) drop-shadow(0 0 28px ${cor})`
    : `width:136px;height:112px;border-radius:12px;overflow:hidden;border:3px solid #040208;box-shadow:0 0 22px ${cor}`;
  return por(
    fxRoot,
    `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:${isCutoutReady ? 'contain' : 'cover'}"/>`,
    x,
    y,
    frameStyle,
    'voa'
  );
}
