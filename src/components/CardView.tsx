import React, {useRef} from 'react';
import {arte} from '../game/artwork';
import {CARTAS, ELEM, TIPO} from '../game/cards';

interface CardViewProps {
  id: string;
  className?: string;
  qtd?: string | number;
  costOverride?: number;
  playable?: boolean;
  tiltable?: boolean;
  onClick?: () => void;
  onLongPress?: () => void;
  onDragStartAttempt?: (e: React.PointerEvent<HTMLDivElement>) => void;
  dataHandIndex?: number;
}

export const CardView: React.FC<CardViewProps> = ({
  id,
  className = '',
  qtd,
  costOverride,
  playable = false,
  tiltable = false,
  onClick,
  onLongPress,
  onDragStartAttempt,
  dataHandIndex,
}) => {
  const c = CARTAS[id];
  const cardRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number>(0);
  const heldRef = useRef(false);
  const movedRef = useRef(false);

  if (!c) return null;

  const displayCost = costOverride !== undefined ? costOverride : c.c;
  const elColor = ELEM[c.el].c;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltable || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg) scale(1.02)`;
  };

  const handlePointerLeave = () => {
    if (!tiltable || !cardRef.current) return;
    cardRef.current.style.transform = '';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    heldRef.current = false;
    movedRef.current = false;
    onDragStartAttempt?.(e);

    const startX = e.clientX;
    const startY = e.clientY;
    window.clearTimeout(timerRef.current);

    if (onLongPress) {
      timerRef.current = window.setTimeout(() => {
        if (!movedRef.current) {
          heldRef.current = true;
          onLongPress();
        }
      }, 420);
    }

    const cancel = () => window.clearTimeout(timerRef.current);
    const onMove = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 9) {
        movedRef.current = true;
        cancel();
      }
    };
    window.addEventListener('pointerup', cancel, {once: true});
    window.addEventListener('pointercancel', cancel, {once: true});
    window.addEventListener('pointermove', onMove);
    window.addEventListener(
      'pointerup',
      () => window.removeEventListener('pointermove', onMove),
      {once: true}
    );
  };

  const handleClick = () => {
    if (heldRef.current || movedRef.current) {
      heldRef.current = false;
      movedRef.current = false;
      return;
    }
    onClick?.();
  };

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-label={c.n}
      data-id={id}
      data-h={dataHandIndex}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      style={{'--el': elColor} as React.CSSProperties}
      className={`carta t-${c.tipo} r${c.r} ${playable ? 'jogavel' : ''} ${
        tiltable ? 'transition-transform duration-150 ease-out will-change-transform' : ''
      } ${className}`}
    >
      <div className="in">
        <div className="nome">
          <span>{c.n}</span>
        </div>
        <div className="art">
          <img
            src={arte(id)}
            alt={c.n}
            draggable={false}
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="linha">
          {TIPO[c.tipo]} · {ELEM[c.el].n}
        </div>
        <div className="txt" dangerouslySetInnerHTML={{__html: c.txt}} />
        <div className="st">
          {c.tipo === 'criatura' ? (
            <>
              <span className="atk">⚔ {c.a}</span>
              <i className={`gema r${c.r}`} aria-hidden="true" />
              <span className="hp">♥ {c.v}</span>
            </>
          ) : (
            <>
              <span className="flex-1" />
              <i className={`gema r${c.r}`} aria-hidden="true" />
              <span className="flex-1" />
            </>
          )}
        </div>
      </div>
      <span className="custo">{displayCost}</span>
      {qtd !== undefined && qtd !== '' && (
        <span className="qtd">{typeof qtd === 'number' ? `x${qtd}` : qtd}</span>
      )}
      {c.r >= 3 && <span className="holo-brilho" />}
    </div>
  );
};
