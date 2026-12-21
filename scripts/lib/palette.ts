// Les jetons de codecrafted.fr (assets/styles/atelier/_tokens.scss et _universes.scss).
// Thème sombre : l'atelier de nuit, graphite chaud et traces incandescentes.
// Thème clair : la table à dessin, papier chaud et traces de cuivre.

export type Theme = 'dark' | 'light';

export const THEMES: readonly Theme[] = ['dark', 'light'];

export interface Tokens {
    ground: string;
    ground2: string;
    plate: string;
    plateHi: string;
    ink: string;
    ink2: string;
    ink3: string;
    line: string;
    lineStrong: string;
    lineSolid: string;
    trace: string;
    traceHot: string;
    traceInk: string;
    traceOff: string;
    traceGlow: string;
    board: string;
    grain: number;
}

export const ATELIER: Record<Theme, Tokens> = {
    dark: {
        ground: '#0d0c0b',
        ground2: '#141210',
        plate: '#1a1715',
        plateHi: '#241f1b',
        ink: '#f6efe7',
        ink2: '#b9aca0',
        ink3: '#94877b',
        line: 'rgba(255,226,200,.12)',
        lineStrong: 'rgba(255,226,200,.26)',
        lineSolid: '#4a423b',
        trace: '#ff6a2b',
        traceHot: '#ffc48a',
        traceInk: '#ff8a52',
        traceOff: 'rgba(255,180,130,.14)',
        traceGlow: 'rgba(255,106,43,.55)',
        board: 'rgba(255,200,160,.055)',
        grain: 0.07,
    },
    light: {
        ground: '#f5efe6',
        ground2: '#ece3d6',
        plate: '#fffaf2',
        plateHi: '#ffffff',
        ink: '#1d1713',
        ink2: '#5f5349',
        ink3: '#74675c',
        line: 'rgba(60,34,14,.14)',
        lineStrong: 'rgba(60,34,14,.3)',
        lineSolid: '#b9a999',
        trace: '#c9501c',
        traceHot: '#ff8a42',
        traceInk: '#a94112',
        traceOff: 'rgba(150,80,30,.2)',
        traceGlow: 'rgba(217,90,43,.3)',
        board: 'rgba(120,70,30,.07)',
        grain: 0.05,
    },
};

// Un univers garde le socle de l'atelier, sous un autre ciel : la nuit pour l'Astrophoto,
// le bord de l'eau pour la Pêche.
export const UNIVERSES = {
    astro: {
        ground: '#070916',
        ground2: '#0d1022',
        plate: '#131731',
        plateHi: '#1b2044',
        ink: '#f2f1fb',
        ink2: '#b4b8d8',
        ink3: '#8f94bb',
        line: 'rgba(178,190,255,.13)',
        lineStrong: 'rgba(178,190,255,.27)',
        trace: '#ff8a4c',
        traceHot: '#ffd9ae',
        traceInk: '#ffa36e',
        traceOff: 'rgba(255,160,110,.15)',
    },
    peche: {
        ground: '#041316',
        ground2: '#081f24',
        plate: '#0d2a30',
        plateHi: '#133942',
        ink: '#eaf7f3',
        ink2: '#a7c8c5',
        ink3: '#80a5a4',
        line: 'rgba(160,235,218,.14)',
        lineStrong: 'rgba(160,235,218,.28)',
        trace: '#4fce94',
        traceHot: '#d3ffe6',
        traceInk: '#6ee0ab',
        traceOff: 'rgba(110,224,171,.15)',
    },
} as const;

export type UniverseId = keyof typeof UNIVERSES;
export type UniverseTokens = (typeof UNIVERSES)[UniverseId];
