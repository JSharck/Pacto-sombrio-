import React from 'react';
import {abilityArt} from '../game/artwork';
import {CARTAS, KW, RAR} from '../game/cards';
import {CardView} from './CardView';

export interface ZoomButton {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

interface ZoomModalProps {
  cardId: string | null;
  buttons?: ZoomButton[];
  extra?: string;
  onClose: () => void;
}

export const ZoomModal: React.FC<ZoomModalProps> = ({
  cardId,
  buttons = [],
  extra = '',
  onClose,
}) => {
  if (!cardId || !CARTAS[cardId]) return null;
  const c = CARTAS[cardId];
  const kws = c.kw || [];

  return (
    <div
      className="fixed inset-0 z-30 flex overflow-auto bg-[#04020a]/92 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="m-auto flex w-full max-w-[340px] flex-col items-center gap-3.5 text-center">
        <div className="w-[min(100%,300px)] sm:w-[310px]">
          <CardView id={cardId} tiltable />
        </div>
        {kws.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5">
            {kws.map((k) => {
              const info = KW[k];
              if (!info) return null;
              return (
                <div
                  key={k}
                  className="flex items-center gap-1.5 rounded-lg border-2 border-[#040208] bg-[#160f28] px-2.5 py-1 text-left shadow-md"
                >
                  <img
                    src={abilityArt(k)}
                    alt={info[0]}
                    className="h-7 w-7 shrink-0 rounded border border-[#040208] bg-white object-cover"
                  />
                  <span className="text-xs font-bold text-[#f4eefc]">{info[0]}</span>
                </div>
              );
            })}
          </div>
        )}
        <p className="text-sm text-[#b2a7c8]">
          {RAR[c.r]}. {extra}
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          {buttons.map((b, idx) => (
            <button
              key={idx}
              type="button"
              disabled={b.disabled}
              onClick={() => {
                onClose();
                b.onClick();
              }}
            >
              {b.label}
            </button>
          ))}
          <button type="button" className="sec" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
