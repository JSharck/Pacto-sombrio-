import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Flame,
  Layers,
  Lock,
  Play,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Trash2,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import {AmbientParticles} from './components/AmbientParticles';
import {CardView} from './components/CardView';
import {DuelArena} from './components/DuelArena';
import {ZoomModal, type ZoomButton} from './components/ZoomModal';
import {abilityArt, aplicaTexturas, arte, ASSETS, personagemArte} from './game/artwork';
import {startMusicLoop, tocarSom, unlockAudio} from './game/audio';
import {
  CARTAS,
  CENAS,
  ELEM,
  FASES,
  KW,
  ORDEM,
  PACOTES,
  RAR,
  type CardType,
  type ElementKey,
} from './game/cards';
import {
  baralhoPadrao,
  carregarSave,
  gravarSave,
  maxCopias,
  novoSave,
  premio,
  sortearPacote,
  vibrar,
  type SaveData,
} from './game/engine';
import {useOnlineStatus} from './hooks/usePWAInstall';

type ScreenState =
  | {name: 'inicial'}
  | {name: 'menu'}
  | {name: 'historia'; step: number}
  | {name: 'previa'; idx: number; campanha: boolean}
  | {name: 'montar'}
  | {name: 'colecao'}
  | {name: 'loja'}
  | {name: 'abrir'; cartas: string[]; novas: boolean[]; flipped: boolean[]}
  | {name: 'como'}
  | {name: 'opcoes'}
  | {name: 'duelo'; idx: number; campanha: boolean; key: number}
  | {name: 'deckIncompleto'; idx: number; campanha: boolean}
  | {name: 'fim'; won: boolean; idx: number; campanha: boolean; avanca: boolean; ouro: number};

type FilterType = 'todas' | CardType;
type ElemFilter = 'todos' | ElementKey;
type OwnFilter = 'todas' | 'obtidas' | 'faltantes';

const FILTROS: [FilterType, string][] = [
  ['todas', 'Todas'],
  ['criatura', 'Criaturas'],
  ['magia', 'Magias'],
  ['armadilha', 'Armadilhas'],
  ['campo', 'Campos'],
];

const ELEM_FILTROS: [ElemFilter, string][] = [
  ['todos', 'Todos'],
  ['S', 'Sombra'],
  ['F', 'Fogo'],
  ['N', 'Natureza'],
  ['A', 'Arcano'],
  ['M', 'Morte'],
];

const passaFiltro = (
  id: string,
  f: FilterType,
  el: ElemFilter,
  query: string
) => {
  const c = CARTAS[id];
  if (f !== 'todas' && c.tipo !== f) return false;
  if (el !== 'todos' && c.el !== el) return false;
  if (query.trim()) {
    const q = query.trim().toLowerCase();
    return c.n.toLowerCase().includes(q) || c.txt.toLowerCase().includes(q);
  }
  return true;
};

const porCusto = (a: string, b: string) => CARTAS[a].c - CARTAS[b].c || CARTAS[a].num - CARTAS[b].num;

export default function App() {
  const [save, setSave] = useState<SaveData>(() => carregarSave());
  const [screen, setScreen] = useState<ScreenState>({name: 'inicial'});
  const [activeField, setActiveField] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Filters & Deckbuilder states
  const [typeFilter, setTypeFilter] = useState<FilterType>('todas');
  const [elemFilter, setElemFilter] = useState<ElemFilter>('todos');
  const [ownFilter, setOwnFilter] = useState<OwnFilter>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickEdit, setQuickEdit] = useState(true);

  const [zoomState, setZoomState] = useState<{
    id: string;
    buttons: ZoomButton[];
    extra: string;
  } | null>(null);

  const isOnline = useOnlineStatus();

  useEffect(() => {
    aplicaTexturas();
  }, []);

  useEffect(() => {
    gravarSave(save);
  }, [save]);

  useEffect(() => {
    return startMusicLoop(() => ({
      music: save.musica,
      inDuel: screen.name === 'duelo',
    }));
  }, [save.musica, screen.name]);

  const updateSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => updater(prev));
  }, []);

  const playClick = useCallback(() => {
    unlockAudio();
    tocarSom(save.som, 'toque');
    vibrar(save.vibrar, 10);
  }, [save.som, save.vibrar]);

  const go = useCallback((next: ScreenState) => {
    setResetModalOpen(false);
    setZoomState(null);
    setScreen(next);
    window.scrollTo(0, 0);
  }, []);

  const openZoom = useCallback((id: string, buttons: ZoomButton[] = [], extra = '') => {
    setZoomState({id, buttons, extra});
  }, []);

  const startDuel = useCallback(
    (idx: number, campanha: boolean) => {
      if (save.deck.length < 20) {
        go({name: 'deckIncompleto', idx, campanha});
        return;
      }
      go({name: 'duelo', idx, campanha, key: Date.now()});
    },
    [go, save.deck.length]
  );

  const handleDuelFinished = useCallback(
    (won: boolean, idx: number, campanha: boolean) => {
      const avanca = won && campanha && idx === save.fase;
      const ouroGanho = won ? premio(idx) : 15;
      updateSave((prev) => ({
        ...prev,
        vitorias: prev.vitorias + (won ? 1 : 0),
        derrotas: prev.derrotas + (won ? 0 : 1),
        ouro: prev.ouro + ouroGanho,
        fase: avanca ? prev.fase + 1 : prev.fase,
      }));
      tocarSom(save.som, won ? 'vitoria' : 'derrota');
      go({name: 'fim', won, idx, campanha, avanca, ouro: ouroGanho});
    },
    [go, save.fase, save.som, updateSave]
  );

  const manaCurve = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0]; // 0-1, 2, 3, 4, 5, 6+
    let creatures = 0;
    let spells = 0;
    save.deck.forEach((id) => {
      const c = CARTAS[id];
      if (!c) return;
      const bucket = c.c <= 1 ? 0 : c.c >= 6 ? 5 : c.c - 1;
      counts[bucket]++;
      if (c.tipo === 'criatura') creatures++;
      else spells++;
    });
    const maxBucket = Math.max(1, ...counts);
    return {counts, maxBucket, creatures, spells};
  }, [save.deck]);

  const playerRank = FASES[Math.min(save.fase, FASES.length - 1)].rank;
  const collectedCount = useMemo(() => ORDEM.filter((id) => save.col[id]).length, [save.col]);

  const showNavShell = ['menu', 'montar', 'loja', 'colecao', 'como', 'opcoes'].includes(screen.name);

  const TopLobbyBar = () => (
    <header className="sticky top-0 z-20 border-b border-[#d4af5a]/25 bg-[#090611]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={personagemArte('hero-invocador')}
            alt="Invocador"
            className="h-10 w-10 rounded-full border-2 border-[#040208] object-cover ring-1 ring-[#d4af5a]"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <div className="truncate font-[var(--titulo)] text-base font-black text-[#f5e3b0]">
              Pacto Sombrio
            </div>
            <div className="flex items-center gap-2 text-xs text-[#b2a7c8]">
              <span>Rank {save.fase >= FASES.length ? 'SS' : playerRank}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{save.vitorias}V / {save.derrotas}D</span>
            </div>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-1 md:flex">
          {(
            [
              ['menu', 'Batalhar'],
              ['montar', 'Baralho'],
              ['loja', 'Loja'],
              ['colecao', 'Coleção'],
              ['como', 'Guia'],
              ['opcoes', 'Ajustes'],
            ] as [ScreenState['name'], string][]
          ).map(([target, label]) => {
            const active = screen.name === target;
            return (
              <button
                key={target}
                type="button"
                className={`${active ? '' : 'sec'} !min-h-[40px] !px-3.5 !py-1.5 text-sm whitespace-nowrap`}
                onClick={() => {
                  playClick();
                  go({name: target} as ScreenState);
                }}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="ouro text-sm sm:text-base">● {save.ouro}</div>
        </div>
      </div>
    </header>
  );

  const BottomMobileNav = () => (
    <nav
      aria-label="Navegação principal"
      className="fixed right-0 bottom-0 left-0 z-20 border-t border-[#d4af5a]/30 bg-[#0b0714]/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md md:hidden"
    >
      <div className="grid grid-cols-5">
        {(
          [
            ['menu', 'Batalhar', Swords],
            ['montar', 'Baralho', Layers],
            ['loja', 'Loja', ShoppingBag],
            ['colecao', 'Coleção', Sparkles],
            ['opcoes', 'Ajustes', Settings],
          ] as [ScreenState['name'], string, React.ComponentType<{className?: string}>][]
        ).map(([target, label, Icon]) => {
          const active =
            screen.name === target || (target === 'opcoes' && screen.name === 'como');
          return (
            <button
              key={target}
              type="button"
              onClick={() => {
                playClick();
                go({name: target} as ScreenState);
              }}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-none border-0 !bg-none !p-1 !shadow-none ${
                active ? 'text-[#ffd86b]' : 'text-[#9e93b5]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-bold">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );

  const ToggleSwitch: React.FC<{
    label: string;
    desc?: string;
    checked: boolean;
    onChange: () => void;
  }> = ({label, desc, checked, onChange}) => (
    <div className="caixa flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="font-bold text-white">{label}</div>
        {desc && <p className="text-xs text-[#b2a7c8]">{desc}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative !min-h-[38px] w-16 shrink-0 !rounded-full !p-1 transition-colors ${
          checked
            ? '!border-[#ffd86b] !bg-gradient-to-r !from-amber-600 !to-rose-700'
            : 'sec !border-white/20'
        }`}
      >
        <span
          className={`block h-6 w-6 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-7' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  const renderScreen = () => {
    if (screen.name === 'inicial') {
      return (
        <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-6xl flex-col items-center justify-center gap-8 px-5 py-8 lg:grid lg:grid-cols-2 lg:gap-12">
          <button
            type="button"
            aria-label={save.som ? 'Silenciar som' : 'Ativar som'}
            className="sec fixed top-4 right-4 z-20 flex !h-11 !w-11 items-center justify-center !p-0"
            onClick={() => {
              const next = !save.som;
              updateSave((prev) => ({...prev, som: next, musica: next}));
              if (next) {
                unlockAudio();
                tocarSom(true, 'toque');
              }
            }}
          >
            {save.som ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
            <div className="space-y-3">
              <p className="text-xs font-bold tracking-[0.18em] text-[#ffd86b] uppercase">
                Duelo Tático de Cartas · 100 Cartas
              </p>
              <h1>Pacto Sombrio</h1>
              <p className="max-w-md text-sm leading-relaxed text-[#c6bdd9] sm:text-base">
                Arraste criaturas para a arena de obsidiana, lance magias direcionadas e quebre o
                selo dos oito guardiões da Guilda.
              </p>
            </div>

            <div className="flex w-full max-w-sm flex-col gap-3">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2.5 py-3.5 text-base"
                onClick={() => {
                  playClick();
                  go({name: 'menu'});
                }}
              >
                <Play className="h-5 w-5" />
                Jogar agora
              </button>
            </div>
          </div>

          <div className="relative w-full max-w-[330px] sm:max-w-[390px] lg:justify-self-end">
            <div className="overflow-hidden rounded-2xl border-[3px] border-[#040208] shadow-[0_0_0_2px_rgba(212,175,90,0.85),0_0_55px_rgba(168,85,247,0.4)]">
              <img
                src={personagemArte('hero-invocador')}
                alt="Invocador de Pacto Sombrio"
                className="aspect-[3/4] w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      );
    }

    if (screen.name === 'menu') {
      const nextIdx = Math.min(save.fase, FASES.length - 1);
      const nextBoss = FASES[nextIdx];
      const finishedCamp = save.fase >= FASES.length;
      const maxUnlocked = Math.min(FASES.length - 1, Math.max(save.fase, save.vitorias ? 1 : 0));

      return (
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-5 pb-24 sm:px-6 md:pb-10">
          {/* Featured Next Duel Hero Banner */}
          <div className="caixa overflow-hidden !p-0">
            <div className="grid grid-cols-1 md:grid-cols-[240px_1fr]">
              <div className="relative aspect-[16/10] md:aspect-auto">
                <img
                  src={arte(nextBoss.rosto)}
                  alt={nextBoss.nome}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0716] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0b0716]" />
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:p-6">
                <div className="space-y-2">
                  <div className="text-xs font-bold tracking-wider text-[#ffd86b] uppercase">
                    {finishedCamp
                      ? 'Campanha Concluída · Rank SS'
                      : `Campanha · Capítulo ${nextIdx + 1} de ${FASES.length}`}
                  </div>
                  <h2>{finishedCamp ? 'Todos os Guardiões Derrotados' : nextBoss.nome}</h2>
                  <p className="max-w-xl text-sm leading-relaxed text-[#cbbfe2]">
                    {finishedCamp
                      ? 'Você recuperou o cristal de memória. Recomece a jornada ou desafie qualquer guardião no modo livre.'
                      : nextBoss.fala}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="flex items-center gap-2 px-6 py-3 text-base"
                    onClick={() => {
                      playClick();
                      if (finishedCamp) {
                        updateSave((prev) => ({...prev, fase: 0}));
                        if (save.viu) go({name: 'previa', idx: 0, campanha: true});
                        else go({name: 'historia', step: 0});
                        return;
                      }
                      if (save.viu) go({name: 'previa', idx: save.fase, campanha: true});
                      else go({name: 'historia', step: 0});
                    }}
                  >
                    <Swords className="h-5 w-5" />
                    {finishedCamp ? 'Recomeçar Campanha' : `Desafiar Rank ${nextBoss.rank}`}
                  </button>

                  <button
                    type="button"
                    className="sec flex items-center gap-2"
                    onClick={() => {
                      playClick();
                      go({name: 'historia', step: 0});
                    }}
                  >
                    <BookOpen className="h-4 w-4" />
                    Prólogo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 8-Rank Arena Ladder (Campaign & Free Duel unified) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="!text-xl">Guardiões da Guilda</h2>
              <span className="text-xs text-[#b2a7c8] tabular-nums">
                {Math.min(save.fase, FASES.length)} / {FASES.length} vencidos
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FASES.map((f, i) => {
                const defeated = i < save.fase;
                const isCurrent = i === save.fase;
                const locked = i > maxUnlocked;

                return (
                  <button
                    key={f.rank}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      playClick();
                      go({name: 'previa', idx: i, campanha: isCurrent});
                    }}
                    className={`sec flex items-center gap-3 !p-3 text-left ${
                      isCurrent ? '!border-[#ffd86b] shadow-[0_0_20px_rgba(212,175,90,0.3)]' : ''
                    }`}
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#d4af5a]/60">
                      <img
                        src={arte(f.rosto)}
                        alt={f.nome}
                        className={`h-full w-full object-cover ${locked ? 'grayscale opacity-35' : ''}`}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#ffd86b]">
                        <span>Rank {f.rank}</span>
                        {defeated ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : locked ? (
                          <Lock className="h-3.5 w-3.5 text-[#9e93b5]" />
                        ) : null}
                      </div>
                      <div className="truncate text-sm font-bold text-white">
                        {locked ? 'Bloqueado' : f.nome}
                      </div>
                      <div className="text-xs text-[#b2a7c8] tabular-nums">
                        Vida {f.vida} · ● {premio(i)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      );
    }

    if (screen.name === 'historia') {
      const [imgId, text] = CENAS[screen.step];
      return (
        <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col justify-center gap-5 px-4 py-6">
          <img
            src={arte(imgId)}
            alt=""
            className="mx-auto w-full max-w-[280px] rounded-xl border-2 border-[#d4af5a] shadow-[0_0_32px_rgba(168,85,247,0.45)]"
            referrerPolicy="no-referrer"
          />
          <div className="caixa text-base leading-relaxed text-[#ece6f4]">{text}</div>
          <button
            type="button"
            onClick={() => {
              playClick();
              if (screen.step < 2) {
                go({name: 'historia', step: screen.step + 1});
              } else {
                updateSave((prev) => ({...prev, viu: true}));
                go({name: 'previa', idx: save.fase, campanha: true});
              }
            }}
          >
            {screen.step < 2 ? 'Continuar' : 'Fazer o pacto'}
          </button>
        </div>
      );
    }

    if (screen.name === 'previa') {
      const f = FASES[screen.idx];
      return (
        <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-xl flex-col justify-center gap-5 px-4 py-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="sec flex items-center gap-1.5 !px-3.5"
              onClick={() => {
                playClick();
                go({name: 'menu'});
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </button>
            <h2>Rank {f.rank}</h2>
          </div>
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-stretch">
            <img
              src={arte(f.rosto)}
              alt={f.nome}
              className="aspect-square w-full max-w-[230px] rounded-xl border-2 border-[#d4af5a] object-cover shadow-[0_0_32px_rgba(168,85,247,0.45)]"
              referrerPolicy="no-referrer"
            />
            <div className="caixa flex flex-1 flex-col justify-between gap-3">
              <div className="space-y-2">
                <h3 className="font-[var(--titulo)] text-xl font-bold text-[#ffd86b]">{f.nome}</h3>
                <p className="text-sm leading-relaxed text-[#ece6f4]">{f.fala}</p>
              </div>
              <div className="flex flex-wrap gap-4 border-t border-white/10 pt-3 text-sm text-[#b2a7c8] tabular-nums">
                <span>
                  Vida do inimigo: <b className="text-white">{f.vida}</b>
                </span>
                <span>
                  Recompensa: <b className="ouro">● {premio(screen.idx)}</b>
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="py-3.5 text-base"
            onClick={() => {
              playClick();
              startDuel(screen.idx, screen.campanha);
            }}
          >
            Duelar
          </button>
        </div>
      );
    }

    if (screen.name === 'montar') {
      const countInDeck = (id: string) => save.deck.filter((x) => x === id).length;
      const filtered = ORDEM.filter(
        (id) => save.col[id] && passaFiltro(id, typeFilter, elemFilter, searchQuery)
      ).sort(porCusto);

      const toggleCardQuick = (id: string) => {
        const q = countInDeck(id);
        const maxAllowed = Math.min(save.col[id] || 0, maxCopias(id));
        if (q < maxAllowed && save.deck.length < 30) {
          updateSave((prev) => ({...prev, deck: [...prev.deck, id]}));
        } else if (q > 0) {
          updateSave((prev) => {
            const idx = prev.deck.indexOf(id);
            if (idx < 0) return prev;
            const next = [...prev.deck];
            next.splice(idx, 1);
            return {...prev, deck: next};
          });
        }
      };

      return (
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-4 pb-24 sm:px-6 md:pb-10">
          {/* Deck Summary + Mana Curve */}
          <div className="caixa grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto] md:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2>Meu Baralho</h2>
                <span
                  className={`text-sm font-extrabold tabular-nums ${
                    save.deck.length < 20 ? 'text-rose-400' : 'text-[#ffd86b]'
                  }`}
                >
                  {save.deck.length} / 30 cartas · {manaCurve.creatures} Criaturas /{' '}
                  {manaCurve.spells} Magias & Suporte
                </span>
              </div>

              {/* Mana Curve Mini Bars */}
              <div className="flex items-end gap-2 pt-1">
                {['0-1', '2', '3', '4', '5', '6+'].map((label, idx) => {
                  const val = manaCurve.counts[idx];
                  const pct = Math.round((val / manaCurve.maxBucket) * 100);
                  return (
                    <div key={label} className="flex flex-1 flex-col items-center gap-1">
                      <span className="text-[10px] font-bold tabular-nums text-[#b2a7c8]">
                        {val}
                      </span>
                      <div className="flex h-10 w-full items-end rounded bg-black/40 p-0.5">
                        <div
                          className="w-full rounded-sm bg-gradient-to-t from-blue-600 to-cyan-400 transition-all duration-200"
                          style={{height: `${Math.max(val > 0 ? 14 : 4, pct)}%`}}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#9e93b5]">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={`${quickEdit ? '' : 'sec'} !min-h-[40px] !px-3.5 !py-1.5 text-xs`}
                onClick={() => {
                  playClick();
                  setQuickEdit((q) => !q);
                }}
              >
                {quickEdit ? 'Modo: Toque rápido' : 'Modo: Ampliar'}
              </button>
              <button
                type="button"
                className="sec !min-h-[40px] !px-3.5 !py-1.5 text-xs"
                onClick={() => {
                  playClick();
                  updateSave((prev) => ({...prev, deck: baralhoPadrao(prev.col)}));
                }}
              >
                Auto-montar
              </button>
              <button
                type="button"
                className="sec !min-h-[40px] !px-3.5 !py-1.5 text-xs"
                onClick={() => {
                  playClick();
                  updateSave((prev) => ({...prev, deck: []}));
                }}
              >
                Limpar
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9e93b5]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar carta ou efeito..."
                className="min-h-[42px] w-full rounded-lg border border-[#d4af5a]/40 bg-[#120b20]/90 pr-3 pl-9 text-sm text-white placeholder:text-[#8c81a6] focus:border-[#58e6ff] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FILTROS.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={`${k === typeFilter ? '' : 'sec'} !min-h-[38px] !px-3 !py-1 text-xs`}
                  onClick={() => {
                    playClick();
                    setTypeFilter(k);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ELEM_FILTROS.map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={`${k === elemFilter ? '' : 'sec'} !min-h-[36px] !px-3 !py-1 text-xs`}
                onClick={() => {
                  playClick();
                  setElemFilter(k);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {filtered.map((id) => {
              const q = countInDeck(id);
              const maxAllowed = Math.min(save.col[id] || 0, maxCopias(id));
              return (
                <CardView
                  key={id}
                  id={id}
                  className={q > 0 ? 'nodeck' : ''}
                  qtd={`${q}/${maxAllowed}`}
                  onLongPress={() =>
                    openZoom(
                      id,
                      [
                        {
                          label: 'Colocar',
                          disabled: q >= maxAllowed || save.deck.length >= 30,
                          onClick: () =>
                            updateSave((prev) => ({...prev, deck: [...prev.deck, id]})),
                        },
                        {
                          label: 'Tirar',
                          disabled: q <= 0,
                          onClick: () =>
                            updateSave((prev) => {
                              const idx = prev.deck.indexOf(id);
                              if (idx < 0) return prev;
                              const next = [...prev.deck];
                              next.splice(idx, 1);
                              return {...prev, deck: next};
                            }),
                        },
                      ],
                      `No baralho: ${q}.`
                    )
                  }
                  onClick={() => {
                    playClick();
                    if (quickEdit) {
                      toggleCardQuick(id);
                    } else {
                      openZoom(
                        id,
                        [
                          {
                            label: 'Colocar',
                            disabled: q >= maxAllowed || save.deck.length >= 30,
                            onClick: () =>
                              updateSave((prev) => ({...prev, deck: [...prev.deck, id]})),
                          },
                          {
                            label: 'Tirar',
                            disabled: q <= 0,
                            onClick: () =>
                              updateSave((prev) => {
                                const idx = prev.deck.indexOf(id);
                                if (idx < 0) return prev;
                                const next = [...prev.deck];
                                next.splice(idx, 1);
                                return {...prev, deck: next};
                              }),
                          },
                        ],
                        `No baralho: ${q}.`
                      );
                    }
                  }}
                />
              );
            })}
          </div>
        </div>
      );
    }

    if (screen.name === 'colecao') {
      const filtered = ORDEM.filter((id) => {
        if (!passaFiltro(id, typeFilter, elemFilter, searchQuery)) return false;
        if (ownFilter === 'obtidas' && !save.col[id]) return false;
        if (ownFilter === 'faltantes' && save.col[id]) return false;
        return true;
      }).sort(porCusto);

      const pct = Math.round((collectedCount / ORDEM.length) * 100);

      return (
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-4 pb-24 sm:px-6 md:pb-10">
          <div className="caixa space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2>Grimório da Coleção</h2>
              <span className="text-sm font-bold tabular-nums text-[#ffd86b]">
                {collectedCount} / {ORDEM.length} ({pct}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-black/60">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-rose-500 to-amber-400 transition-all duration-300"
                style={{width: `${pct}%`}}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9e93b5]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar carta ou efeito..."
                className="min-h-[42px] w-full rounded-lg border border-[#d4af5a]/40 bg-[#120b20]/90 pr-3 pl-9 text-sm text-white placeholder:text-[#8c81a6] focus:border-[#58e6ff] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FILTROS.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={`${k === typeFilter ? '' : 'sec'} !min-h-[38px] !px-3 !py-1 text-xs`}
                  onClick={() => {
                    playClick();
                    setTypeFilter(k);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {ELEM_FILTROS.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={`${k === elemFilter ? '' : 'sec'} !min-h-[36px] !px-3 !py-1 text-xs`}
                  onClick={() => {
                    playClick();
                    setElemFilter(k);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  ['todas', 'Todas'],
                  ['obtidas', 'Obtidas'],
                  ['faltantes', 'Faltantes'],
                ] as [OwnFilter, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  className={`${k === ownFilter ? '' : 'sec'} !min-h-[36px] !px-3 !py-1 text-xs`}
                  onClick={() => {
                    playClick();
                    setOwnFilter(k);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
            {filtered.map((id) => (
              <CardView
                key={id}
                id={id}
                className={save.col[id] ? '' : 'falta'}
                qtd={save.col[id]}
                onClick={() => {
                  playClick();
                  openZoom(id, [], save.col[id] ? '' : 'Você ainda não tem esta carta.');
                }}
              />
            ))}
          </div>
        </div>
      );
    }

    if (screen.name === 'loja') {
      return (
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 pt-6 pb-24 sm:px-6 md:pb-10">
          <div className="flex items-center justify-between">
            <h2>Loja de Pacotes</h2>
            <span className="ouro text-lg">● {save.ouro}</span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-[270px_1fr] md:items-center">
            <div className="caixa mx-auto w-full max-w-[270px] overflow-hidden !p-2.5">
              <img
                src={ASSETS.boosterRelic}
                alt="Relíquia de Pacote Selado"
                className="aspect-square w-full rounded-lg object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex flex-col gap-3.5">
              {PACOTES.map((p) => (
                <div key={p.id} className={`pacote ${p.id}`}>
                  <div className="selo" />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-white">{p.n}</div>
                    <div className="text-xs text-[#b2a7c8]">{p.desc}</div>
                  </div>
                  <button
                    type="button"
                    disabled={save.ouro < p.preco}
                    className="whitespace-nowrap tabular-nums"
                    onClick={() => {
                      if (save.ouro < p.preco) return;
                      unlockAudio();
                      tocarSom(save.som, 'campo');
                      vibrar(save.vibrar, [20, 40, 25]);
                      const sorteadas = sortearPacote(p);
                      const novas = sorteadas.map((id) => !save.col[id]);
                      updateSave((prev) => {
                        const col = {...prev.col};
                        sorteadas.forEach((id) => {
                          col[id] = (col[id] || 0) + 1;
                        });
                        return {...prev, ouro: prev.ouro - p.preco, col};
                      });
                      go({
                        name: 'abrir',
                        cartas: sorteadas,
                        novas,
                        flipped: [false, false, false, false, false],
                      });
                    }}
                  >
                    ● {p.preco}
                  </button>
                </div>
              ))}
              <p className="text-xs text-[#b2a7c8]">
                Ganhe ouro vencendo duelos. Toque em um pacote para abrir e revelar suas cartas em
                3D.
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (screen.name === 'abrir') {
      const allRevealed = screen.flipped.every(Boolean);

      const flipOne = (i: number) => {
        if (screen.flipped[i]) {
          playClick();
          openZoom(screen.cartas[i]);
          return;
        }
        unlockAudio();
        const card = CARTAS[screen.cartas[i]];
        tocarSom(save.som, card.r >= 3 ? 'magia' : 'toque');
        vibrar(save.vibrar, card.r >= 3 ? [25, 35, 25] : 14);
        const next = [...screen.flipped];
        next[i] = true;
        setScreen({...screen, flipped: next});
      };

      const revealAll = () => {
        unlockAudio();
        tocarSom(save.som, 'magia');
        vibrar(save.vibrar, 25);
        setScreen({...screen, flipped: [true, true, true, true, true]});
      };

      return (
        <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col justify-center gap-6 px-4 py-6">
          <div className="flex items-center justify-between">
            <h2>Pacote Aberto</h2>
            <span className="text-sm text-[#b2a7c8]">
              {allRevealed ? 'Toque em qualquer carta para ampliar' : 'Toque nas cartas para revelar'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
            {screen.cartas.map((id, i) => {
              const card = CARTAS[id];
              const isFlipped = screen.flipped[i];
              const glowColor =
                card.r === 4
                  ? 'shadow-[0_0_26px_rgba(246,211,101,0.7)]'
                  : card.r === 3
                    ? 'shadow-[0_0_22px_rgba(192,132,252,0.65)]'
                    : card.r === 2
                      ? 'shadow-[0_0_16px_rgba(96,165,250,0.5)]'
                      : '';

              return (
                <div key={`${id}-${i}`} className="flex flex-col gap-1.5">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => flipOne(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        flipOne(i);
                      }
                    }}
                    className="flip-wrap cursor-pointer"
                  >
                    <div className={`flip-inner ${isFlipped ? 'flipped' : ''}`}>
                      {/* Back of card */}
                      <div
                        className={`flip-face overflow-hidden rounded-[6%] border-2 border-[#d4af5a] bg-[#09060f] ${glowColor}`}
                      >
                        <img
                          src={ASSETS.cardBack}
                          alt="Carta selada"
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Front of card */}
                      <div className="flip-face flip-front">
                        <CardView id={id} tiltable />
                      </div>
                    </div>
                  </div>
                  <p className="min-h-[18px] text-center text-xs font-bold text-[#ffd86b]">
                    {isFlipped
                      ? `${screen.novas[i] ? 'Nova! ' : ''}${RAR[card.r]}`
                      : 'Toque para virar'}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {!allRevealed && (
              <button type="button" onClick={revealAll}>
                Revelar todas
              </button>
            )}
            <button
              type="button"
              className={allRevealed ? '' : 'sec'}
              onClick={() => {
                playClick();
                go({name: 'loja'});
              }}
            >
              Voltar à loja
            </button>
          </div>
        </div>
      );
    }

    if (screen.name === 'como') {
      return (
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-5 px-4 pt-5 pb-24 sm:px-6 md:pb-10">
          <div className="flex items-center justify-between gap-2">
            <h2>Guia de Batalha</h2>
            <button
              type="button"
              className="sec !min-h-[40px] !px-3.5 text-xs"
              onClick={() => {
                playClick();
                go({name: 'opcoes'});
              }}
            >
              Ir para Ajustes
            </button>
          </div>

          <div className="caixa space-y-3">
            <h3 className="flex items-center gap-2 font-[var(--titulo)] text-base font-bold text-[#ffd86b]">
              <Flame className="h-4 w-4" />
              Controles e Regras Básicas
            </h3>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#ece6f4]">
              <li>
                <b>Arraste e Solte:</b> Puxe uma carta da mão para a arena para invocar no espaço
                desejado ou lançar direto sobre o alvo.
              </li>
              <li>
                <b>Ataque Direcionado:</b> Arraste de uma criatura pronta (borda azul brilhante) até
                um inimigo ou até a barra de Vida do oponente. Também funciona por toques.
              </li>
              <li>
                <b>Mana Progressiva:</b> Você ganha +1 cristal de Mana máxima por turno (até 8).
              </li>
              <li>
                <b>Armadilhas & Campos:</b> Armadilhas ficam ocultas (até 2) e disparam
                automaticamente. Campos alteram toda a arena para ambos os lados.
              </li>
              <li>
                <b>Inspecionar:</b> Segure o dedo sobre qualquer carta ou criatura para ampliar.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="flex items-center gap-2 font-[var(--titulo)] text-base font-bold text-[#ffd86b]">
              <Shield className="h-4 w-4" />
              Enciclopédia de Habilidades
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {Object.entries(KW).map(([key, [title, desc]]) => (
                <div key={key} className="caixa flex items-center gap-3 !p-3.5">
                  <img
                    src={abilityArt(key)}
                    alt={title}
                    className="h-12 w-12 shrink-0 rounded-lg border-2 border-[#040208] bg-white object-cover"
                  />
                  <div>
                    <div className="text-sm font-bold text-white">{title}</div>
                    <p className="text-xs text-[#b2a7c8]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (screen.name === 'opcoes') {
      return (
        <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-5 pb-24 sm:px-6 md:pb-10">
          <div className="flex items-center justify-between gap-2">
            <h2>Configurações</h2>
            <button
              type="button"
              className="sec flex !min-h-[40px] items-center gap-1.5 !px-3.5 text-xs"
              onClick={() => {
                playClick();
                go({name: 'como'});
              }}
            >
              <BookOpen className="h-4 w-4" />
              Como jogar
            </button>
          </div>

          <ToggleSwitch
            label="Efeitos sonoros"
            desc="Sons de invocação, golpes, magias e cartas"
            checked={save.som}
            onChange={() => {
              const next = !save.som;
              updateSave((prev) => ({...prev, som: next}));
              if (next) tocarSom(true, 'toque');
            }}
          />

          <ToggleSwitch
            label="Música ambiente"
            desc="Trilha sonora dinâmica durante menus e duelos"
            checked={save.musica}
            onChange={() => {
              playClick();
              updateSave((prev) => ({...prev, musica: !prev.musica}));
            }}
          />

          <ToggleSwitch
            label="Batalha rápida"
            desc="Acelera animações e ritmo do oponente"
            checked={save.rapido}
            onChange={() => {
              playClick();
              updateSave((prev) => ({...prev, rapido: !prev.rapido}));
            }}
          />

          <ToggleSwitch
            label="Vibração tátil"
            desc="Resposta física suave ao arrastar cartas e causar impacto"
            checked={save.vibrar}
            onChange={() => {
              const next = !save.vibrar;
              updateSave((prev) => ({...prev, vibrar: next}));
              if (next) vibrar(true, 22);
            }}
          />

          <button
            type="button"
            className="sec w-full"
            onClick={() => {
              playClick();
              try {
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                } else {
                  document.documentElement.requestFullscreen().catch(() => {});
                }
              } catch {
                // ignore
              }
            }}
          >
            Alternar tela cheia
          </button>

          <button
            type="button"
            className="sec mt-2 flex items-center justify-center gap-2 !border-rose-500/50 text-rose-200"
            onClick={() => {
              playClick();
              setResetModalOpen(true);
            }}
          >
            <Trash2 className="h-4 w-4" />
            Apagar progresso salvo
          </button>
        </div>
      );
    }

    if (screen.name === 'deckIncompleto') {
      return (
        <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center gap-5 px-4 py-6">
          <h2>Baralho incompleto</h2>
          <div className="caixa text-sm leading-relaxed text-[#ece6f4]">
            Seu baralho precisa de pelo menos <b>20 cartas</b> para iniciar um duelo. Atualmente
            ele tem <b>{save.deck.length}</b>.
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              go({name: 'montar'});
            }}
          >
            Montar baralho
          </button>
          <button
            type="button"
            className="sec"
            onClick={() => {
              playClick();
              go({name: 'menu'});
            }}
          >
            Voltar
          </button>
        </div>
      );
    }

    if (screen.name === 'duelo') {
      return (
        <DuelArena
          key={screen.key}
          bossIdx={screen.idx}
          campanha={screen.campanha}
          save={save}
          onUpdateSave={updateSave}
          onZoom={openZoom}
          onExitToMenu={() => go({name: 'menu'})}
          onDuelFinished={handleDuelFinished}
          onFieldChange={setActiveField}
        />
      );
    }

    if (screen.name === 'fim') {
      const f = FASES[screen.idx];
      const zerou = screen.avanca && save.fase >= FASES.length;
      return (
        <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center gap-5 px-4 py-6 text-center">
          <h1>{zerou ? 'Rank SS' : screen.won ? 'Vitória' : 'Derrota'}</h1>
          <div className="caixa space-y-2 text-base">
            <p className="text-[#ece6f4]">
              {zerou
                ? 'O cristal se parte e uma lembrança volta: foi você quem pediu para esquecer. Por quê? Fim do primeiro capítulo.'
                : screen.won
                  ? `Você venceu ${f.nome}.`
                  : `Seu pacto se rompeu. ${f.nome} venceu desta vez.`}
            </p>
            <p className="ouro text-xl">● +{screen.ouro}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              if (screen.avanca && !zerou) {
                go({name: 'previa', idx: save.fase, campanha: true});
              } else {
                startDuel(screen.idx, screen.campanha);
              }
            }}
          >
            {screen.won
              ? screen.avanca && !zerou
                ? 'Próximo duelo'
                : 'Duelar de novo'
              : 'Tentar de novo'}
          </button>
          <button
            type="button"
            className="sec"
            onClick={() => {
              playClick();
              go({name: 'loja'});
            }}
          >
            Loja de pacotes
          </button>
          <button
            type="button"
            className="sec"
            onClick={() => {
              playClick();
              go({name: 'menu'});
            }}
          >
            Menu principal
          </button>
        </div>
      );
    }

    return null;
  };

  return (
    <>
      <AmbientParticles campo={activeField} />
      {showNavShell && <TopLobbyBar />}
      {renderScreen()}
      {showNavShell && <BottomMobileNav />}

      <ZoomModal
        cardId={zoomState?.id ?? null}
        buttons={zoomState?.buttons}
        extra={zoomState?.extra}
        onClose={() => setZoomState(null)}
      />

      {resetModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResetModalOpen(false);
          }}
        >
          <div className="caixa w-full max-w-sm space-y-4 text-center">
            <h2>Apagar progresso?</h2>
            <p className="text-sm text-[#cbbfe2]">
              Todas as cartas obtidas, vitórias, ouro e progresso da campanha serão reiniciados.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                className="sec flex-1"
                onClick={() => setResetModalOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="flex-1"
                onClick={() => {
                  setSave(novoSave());
                  setResetModalOpen(false);
                  go({name: 'menu'});
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {!isOnline && (
        <div className="fixed bottom-16 left-3 z-50 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-[#1a1206]/95 px-3 py-1.5 text-xs font-semibold text-amber-200 shadow-lg md:bottom-3">
          <WifiOff className="h-3.5 w-3.5" />
          Modo offline ativo
        </div>
      )}
    </>
  );
}
