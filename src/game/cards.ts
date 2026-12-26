export type ElementKey = 'S' | 'F' | 'N' | 'A' | 'M';
export type CardType = 'criatura' | 'magia' | 'armadilha' | 'campo';

export interface ElementMeta {
  n: string;
  c: string;
  glow: string;
}

export const ELEM: Record<ElementKey, ElementMeta> = {
  S: {n: 'Sombra', c: '#a87bff', glow: 'rgba(168, 123, 255, 0.55)'},
  F: {n: 'Fogo', c: '#ff7034', glow: 'rgba(255, 112, 52, 0.55)'},
  N: {n: 'Natureza', c: '#5ce071', glow: 'rgba(92, 224, 113, 0.55)'},
  A: {n: 'Arcano', c: '#48d1ff', glow: 'rgba(72, 209, 255, 0.55)'},
  M: {n: 'Morte', c: '#8ce8ca', glow: 'rgba(140, 232, 202, 0.55)'},
};

export const RAR = ['', 'Comum', 'Rara', 'Épica', 'Lendária'] as const;
export const TIPO: Record<CardType, string> = {
  criatura: 'Criatura',
  magia: 'Magia',
  armadilha: 'Armadilha',
  campo: 'Magia de campo',
};

export interface CardDef {
  id: string;
  num: number;
  n: string;
  tipo: CardType;
  c: number;
  r: number;
  corpo: string;
  el: ElementKey;
  txt: string;
  a?: number;
  v?: number;
  kw?: string[];
  ent?: [string, number][];
  sai?: [string, number][];
  fx?: string;
  q?: number;
  gat?: string;
}

export const KW: Record<string, [string, string]> = {
  provocar: ['Provocar', 'Precisa ser atacada primeiro.'],
  impeto: ['Ímpeto', 'Ataca no turno em que entra.'],
  voar: ['Voar', 'Ignora criaturas sem Voar.'],
  escudo: ['Escudo', 'Anula o primeiro dano.'],
  veneno: ['Veneno', 'Destrói a criatura que ferir.'],
  roubo: ['Roubo de vida', 'Seu dano de ataque cura você.'],
  furia: ['Fúria', 'Ferida, ganha +2 de ataque.'],
  atropelar: ['Atropelar', 'Dano que sobra atinge o inimigo.'],
  duplo: ['Ataque duplo', 'Ataca duas vezes.'],
  regen: ['Regenerar', 'Recupera a vida no seu turno.'],
};

const EFEITO: Record<string, (n: number) => string> = {
  compra: (n) => `compre ${n} carta${n > 1 ? 's' : ''}.`,
  cura: (n) => `recupere ${n} de Vida.`,
  direto: (n) => `${n} de dano no inimigo.`,
  golpe: (n) => `${n} de dano numa criatura aleatória.`,
  area: (n) => `${n} de dano nas criaturas inimigas.`,
  reforco: (n) => `suas criaturas ganham +${n}/+${n}.`,
  mana: (n) => `ganhe ${n} de Mana.`,
  congelar: (n) => `congele ${n} criatura inimiga.`,
  fichas: (n) => `invoque ${n} Servo${n > 1 ? 's' : ''} 1/1.`,
  reviver: (n) => `traga de volta ${n} criatura sua morta.`,
};

const MAGIA_TXT: Record<string, (n: number) => string> = {
  alvo: (n) => `${n} de dano numa criatura inimiga.`,
  cura: (n) => `Recupere ${n} de Vida.`,
  compra: (n) => `Compre ${n} cartas.`,
  area: (n) => `${n} de dano em todas as criaturas inimigas.`,
  reforco: (n) => `Suas criaturas ganham +${n}/+${n}.`,
  fortalecer: (n) => `Uma criatura sua ganha +${n}/+${n}.`,
  destruir: () => `Destrói uma criatura inimiga.`,
  mana: (n) => `Ganhe ${n} de Mana neste turno.`,
  direto: (n) => `${n} de dano direto no inimigo.`,
  congelar: (n) => `Congela até ${n} criaturas inimigas.`,
  fichas: (n) => `Invoque ${n} Servos 1/1.`,
  reviver: (n) => `Traz de volta ${n} criaturas suas mortas.`,
};

const GAT: Record<string, string> = {
  ataque: 'Quando o inimigo atacar',
  invocar: 'Quando o inimigo invocar',
  magia: 'Quando o inimigo usar magia',
};

const ARM_TXT: Record<string, (n: number) => string> = {
  dano: (n) => `${n} de dano nessa criatura.`,
  cancela: () => `cancela o ataque e congela o atacante.`,
  destruir: () => `destrói o atacante.`,
  refletir: () => `cancela o ataque e devolve o dano ao inimigo.`,
  anular: () => `a magia é anulada.`,
  congelar: () => `congela essa criatura.`,
  cura: (n) => `cancela o ataque e você recupera ${n} de Vida.`,
  area: (n) => `${n} de dano em todas as criaturas inimigas.`,
};

const CRIATURAS = `
Diabrete|1|1|2|1|imp|F|out:direto:1
Lobo Umbral|1|2|1|1|lobo|S|impeto
Goblin Saqueador|1|2|2|1|goblin|N|out:compra:1
Rato de Cripta|1|1|1|1|lobo|M|veneno
Fagulha Viva|1|2|1|1|elemental|F|out:golpe:1
Broto Guardião|1|0|4|1|ent|N|provocar
Olho Errante|1|1|2|1|espectro|A|in:compra:1
Morcego de Ébano|1|1|2|1|corvo|S|voar roubo
Larva do Abismo|1|1|3|1|serpente|M|out:direto:2
Aprendiz Rúnico|1|1|2|1|mago|A|in:mana:1
Golem de Musgo|2|2|4|1|golem|N|provocar
Corvo Arauto|2|1|3|1|corvo|S|voar in:compra:1
Harpia Rubra|2|3|2|1|harpia|F|voar
Aranha Tecelã|2|2|3|1|aranha|N|veneno
Esqueleto Escudeiro|2|2|3|1|esqueleto|M|escudo
Cultista Velado|2|2|2|1|mago|S|in:direto:2
Salamandra|2|3|2|1|serpente|F|in:golpe:1
Ninfa do Lago|2|1|4|1|sacerdotisa|N|in:cura:3
Sentinela Arcana|2|1|5|1|cavaleiro|A|provocar
Gárgula Vigia|2|2|3|1|demonio|A|voar
Cão Infernal|2|3|2|1|lobo|F|furia
Ladrão de Almas|2|2|3|2|espectro|M|roubo
Escorpião Negro|2|2|2|2|escorpiao|S|veneno escudo
Esqueleto Espadachim|3|4|3|1|esqueleto|M|furia
Sacerdotisa Lunar|3|2|4|1|sacerdotisa|A|in:cura:4
Ogro Pantanoso|3|3|5|1|ogro|N|provocar
Assassina Noturna|3|4|2|2|mago|S|impeto veneno
Fênix Jovem|3|3|2|3|fenix|F|voar out:area:1
Ent Ancião|3|2|6|2|ent|N|provocar regen
Kraken Filhote|3|3|4|2|kraken|A|in:congelar:1
Cavaleiro Caído|3|3|4|2|cavaleiro|S|escudo
Bruxa do Brejo|3|2|3|2|mago|N|in:area:1
Demônio Menor|3|4|3|2|demonio|F|atropelar
Víbora Espectral|3|3|3|1|serpente|M|duplo
Elemental de Gelo|3|2|5|2|elemental|A|in:congelar:1
Matriarca Aracnídea|3|3|3|2|aranha|S|out:fichas:2
Lobisomem|3|4|3|2|ogro|S|impeto
Aparição|3|3|3|1|espectro|M|voar
Grifo de Ferro|4|4|5|2|grifo|A|voar
Ogro de Pedra|4|3|7|1|ogro|N|provocar
Necromante|4|3|4|3|mago|M|in:reviver:1
Súcubo Carmesim|4|4|4|3|demonio|S|voar roubo
Guardião Rúnico|4|3|6|2|golem|A|escudo provocar
Serpente de Magma|4|5|4|2|serpente|F|in:golpe:2
Rainha Harpia|4|4|4|3|harpia|F|voar in:reforco:1
Campeão Esquelético|4|5|4|2|esqueleto|M|atropelar
Druida Antiga|4|3|5|3|sacerdotisa|N|in:fichas:2
Quimera|4|5|5|2|grifo|F|furia
Devorador de Sonhos|4|4|5|3|kraken|S|out:compra:2
Arquivista Cego|4|2|6|2|mago|A|in:compra:2
Besta de Obsidiana|4|5|6|2|lobo|S|provocar
Cavaleiro Obsidiana|5|6|6|3|cavaleiro|S|escudo
Colosso de Ossos|5|5|8|2|golem|M|provocar
Fênix Imperial|5|5|5|4|fenix|F|voar out:area:2
Hidra Venenosa|5|4|7|3|serpente|N|veneno regen
Senhor Vampiro|5|5|6|3|demonio|M|voar roubo
Titã da Forja|5|7|5|3|ogro|F|atropelar
Leviatã Arcano|5|5|7|3|kraken|A|in:area:2
Dragão Ancião|6|7|7|4|dragao|F|voar in:area:2
Dragão do Vazio|6|7|8|4|dragao|S|voar atropelar
Mãe Floresta|6|5|9|4|ent|N|provocar in:cura:8
Lich Soberano|6|6|7|4|esqueleto|M|in:reviver:1 roubo
Serafim Decaído|6|6|6|4|sacerdotisa|A|voar duplo
Rei Cinzento|6|8|8|4|cavaleiro|M|in:golpe:4 provocar`;

const MAGIAS = `
Lança Negra|2|1|lanca|S|alvo|4
Bola de Fogo|3|1|chama|F|alvo|5
Faísca|1|1|raio|A|alvo|2
Elixir Rubro|2|1|frasco|M|cura|6
Bênção da Mata|3|2|folha|N|cura|10
Grimório Aberto|2|1|livro|A|compra|2
Visão Proibida|4|2|olho|S|compra|3
Tormenta de Almas|4|2|vortice|M|area|2
Chuva de Meteoros|6|3|meteoro|F|area|4
Grito de Guerra|3|2|espadas|F|reforco|2
Pele de Casca|2|1|escudo|N|fortalecer|3
Lâmina Encantada|1|1|espadas|A|fortalecer|1
Sentença Final|5|3|caveira|M|destruir|0
Cristal de Mana|0|2|cristal|A|mana|2
Praga Sombria|3|2|caveira|S|direto|5
Inverno Súbito|3|2|gelo|A|congelar|3
Chamado da Matilha|3|2|lua|N|fichas|3
Ritual do Retorno|4|3|vortice|M|reviver|2`;

const ARMADILHAS = `
Muralha de Espinhos|2|1|folha|N|ataque|dano|4
Correntes Sombrias|2|2|corrente|S|ataque|cancela|0
Alçapão do Abismo|4|3|vortice|S|ataque|destruir|0
Espelho Arcano|3|3|olho|A|ataque|refletir|0
Lápide Faminta|2|1|caveira|M|invocar|dano|3
Mina Ígnea|3|2|meteoro|F|invocar|dano|5
Selo do Silêncio|2|2|cristal|A|magia|anular|0
Prisão de Gelo|2|1|gelo|A|invocar|congelar|1
Pacto de Sangue|2|2|frasco|M|ataque|cura|6
Fúria Encurralada|3|3|chama|F|ataque|area|3`;

const CAMPOS = `
Lua de Sangue|2|3|lua|S|Todas as criaturas ganham +1 de ataque.
Floresta Sussurrante|2|2|mata|N|Criaturas de Natureza ganham +2 de ataque.
Vulcão Cinzento|3|3|vulcao|F|No fim de cada turno, 1 de dano em todas as criaturas.
Santuário Lunar|3|2|templo|A|No início do turno, quem joga recupera 2 de Vida.
Cripta Esquecida|2|3|cripta|M|Quando uma criatura morre, o dono compra 1 carta.
Tempestade Arcana|2|2|raios|A|Magias custam 1 a menos.
Abismo Sombrio|3|4|abismo|S|Criaturas de Sombra e Morte ganham +2 de ataque.
Forja Infernal|2|4|forja|F|Criaturas de Fogo ganham +2 de ataque.`;

export const CARTAS: Record<string, CardDef> = {};
export const ORDEM: string[] = [];

const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]+/g, '-');

function addCard(c: Omit<CardDef, 'id' | 'num'>) {
  const id = slug(c.n);
  const full: CardDef = {...c, id, num: ORDEM.length};
  CARTAS[id] = full;
  ORDEM.push(id);
}

const linhas = (t: string) => t.trim().split('\n').map((l) => l.split('|'));

linhas(CRIATURAS).forEach(([n, c, a, v, r, corpo, el, hab]) => {
  const kw: string[] = [];
  const ent: [string, number][] = [];
  const sai: [string, number][] = [];
  hab.split(' ').forEach((h) => {
    const [t, f, q] = h.split(':');
    if (t === 'in') ent.push([f, +q]);
    else if (t === 'out') sai.push([f, +q]);
    else kw.push(t);
  });
  const txt = [
    ...kw.map((k) => `<b>${KW[k][0]}</b>: ${KW[k][1]}`),
    ...ent.map(([f, q]) => `<b>Entrada</b>: ${EFEITO[f](q)}`),
    ...sai.map(([f, q]) => `<b>Último suspiro</b>: ${EFEITO[f](q)}`),
  ].join(' ');
  addCard({
    n,
    tipo: 'criatura',
    c: +c,
    a: +a,
    v: +v,
    r: +r,
    corpo,
    el: el as ElementKey,
    kw,
    ent,
    sai,
    txt,
  });
});

linhas(MAGIAS).forEach(([n, c, r, emb, el, fx, q]) =>
  addCard({
    n,
    tipo: 'magia',
    c: +c,
    r: +r,
    corpo: emb,
    el: el as ElementKey,
    fx,
    q: +q,
    txt: MAGIA_TXT[fx](+q),
  })
);

linhas(ARMADILHAS).forEach(([n, c, r, emb, el, gat, fx, q]) =>
  addCard({
    n,
    tipo: 'armadilha',
    c: +c,
    r: +r,
    corpo: emb,
    el: el as ElementKey,
    gat,
    fx,
    q: +q,
    txt: `${GAT[gat]}: ${ARM_TXT[fx](+q)}`,
  })
);

linhas(CAMPOS).forEach(([n, c, r, cena, el, txt]) =>
  addCard({
    n,
    tipo: 'campo',
    c: +c,
    r: +r,
    corpo: cena,
    el: el as ElementKey,
    txt,
  })
);

CARTAS.servo = {
  id: 'servo',
  n: 'Servo',
  tipo: 'criatura',
  c: 0,
  a: 1,
  v: 1,
  r: 1,
  corpo: 'espectro',
  el: 'M',
  kw: [],
  ent: [],
  sai: [],
  txt: 'Criado por outra carta.',
  num: 101,
};

export interface BossPhase {
  nome: string;
  rank: string;
  rosto: string;
  vida: number;
  els: string;
  rmax: number;
  cmax: number;
  fortes: string[];
  fala: string;
}

export const FASES: BossPhase[] = [
  ['Pip, o Ladrão', 'F', 'boss-pip', 18, 'FN', 1, 2, [], 'Um trombadinha da vila quer as suas cartas. Sua primeira prova.'],
  ['Grak, o Saqueador', 'E', 'boss-grak', 22, 'NF', 1, 3, [], 'Ele tomou a estrada da floresta. A guilda paga por sua cabeça.'],
  ['Irmã Salgueiro', 'D', 'boss-salgueiro', 24, 'NA', 2, 4, ['floresta-sussurrante'], 'A guardiã do pântano não deixa ninguém passar sem lutar.'],
  ['Capitã Ossada', 'C', 'boss-ossada', 26, 'MS', 2, 5, ['cripta-esquecida'], 'Seu navio encalhou em terra firme e a tripulação não morre.'],
  ['Morwen, a Bruxa Rubra', 'B', 'boss-morwen', 28, 'SF', 3, 5, ['lua-de-sangue'], 'Harpias cercam a torre dela. Dizem que ela sabe quem apagou a sua memória.'],
  ['Ignar, o Ferreiro', 'A', 'boss-ignar', 30, 'F', 3, 6, ['forja-infernal', 'fenix-imperial'], 'Ele forjou o cofre que guarda o seu cristal.'],
  ['Sileno, o Arquimago', 'S', 'boss-sileno', 30, 'AS', 4, 6, ['tempestade-arcana', 'serafim-decaido'], 'Foi ele quem selou as suas lembranças.'],
  ['Vharok, o Rei Cinzento', 'SS', 'boss-vharok', 34, 'SM', 4, 6, ['rei-cinzento', 'dragao-do-vazio', 'abismo-sombrio', 'lich-soberano'], 'O senhor das ruínas segura o cristal. Quebre o pacto dele.'],
].map(([nome, rank, rosto, vida, els, rmax, cmax, fortes, fala]) => ({
  nome: nome as string,
  rank: rank as string,
  rosto: rosto as string,
  vida: vida as number,
  els: els as string,
  rmax: rmax as number,
  cmax: cmax as number,
  fortes: fortes as string[],
  fala: fala as string,
}));

export const CENAS: [string, string][] = [
  [
    'corvo-arauto',
    'Você acorda numa floresta negra, sem nome e sem passado. Um corvo diz que você entregou suas memórias em troca de um dom.',
  ],
  [
    'lanca-negra',
    'O dom é a invocação negra: todo monstro que aceita seu pacto passa a lutar por você, selado numa carta.',
  ],
  [
    'rei-cinzento',
    'Para recuperar quem você era, suba os ranks da Guilda e derrote quem guarda o seu cristal de memória.',
  ],
];

export interface BoosterPack {
  id: 'p1' | 'p2' | 'p3';
  n: string;
  desc: string;
  preco: number;
  chance: number[];
  min?: number;
}

export const PACOTES: BoosterPack[] = [
  {id: 'p1', n: 'Pacote Comum', desc: '5 cartas da guilda', preco: 100, chance: [0, 70, 23, 6, 1]},
  {id: 'p2', n: 'Pacote Sombrio', desc: '5 cartas · 1 Rara garantida', preco: 250, chance: [0, 30, 48, 18, 4], min: 2},
  {id: 'p3', n: 'Pacote Lendário', desc: '5 cartas · 1 Épica ou Lendária', preco: 600, chance: [0, 0, 50, 35, 15], min: 3},
];
