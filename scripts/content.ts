import type { MoonPhase } from './lib/almanac.ts';
import type { UniverseId } from './lib/palette.ts';
import type { FaceName } from './lib/typesetter.ts';

// Ce que la page raconte, en français et en anglais. Les mondes, leurs palettes et l'établi
// reprennent la vitrine (codecrafted.fr, config/worlds.ts) : une seule vérité, deux endroits où la lire.

export type Locale = 'fr' | 'en';

export const LOCALES: readonly Locale[] = ['fr', 'en'];

export type WorldId = 'spacy' | 'phenix' | 'safetale' | 'salaunes';

export type CraftId = 'interface' | 'server' | 'desktop' | 'data' | 'delivery';

/** Un monde : sa palette et sa typographie, les mêmes dans les deux langues et les deux thèmes */
export interface World {
    id: WorldId;
    name: string;
    face: FaceName;
    nameSize: number;
    ground: string;
    ground2: string;
    ink: string;
    ink2: string;
    accent: string;
    accent2: string;
    line: string;
}

export const WORLDS: World[] = [
    {
        id: 'spacy',
        name: 'Spacy',
        face: 'spacy',
        nameSize: 30,
        ground: '#04060d',
        ground2: '#0a1122',
        ink: '#eaf6ff',
        ink2: '#9fb6cc',
        accent: '#4fc3f7',
        accent2: '#7c6cff',
        line: 'rgba(79,195,247,.28)',
    },
    {
        id: 'phenix',
        name: 'Phenix Launcher',
        face: 'display',
        nameSize: 29,
        ground: '#16222e',
        ground2: '#223241',
        ink: '#fdf3d8',
        ink2: '#c3ccd3',
        accent: '#f4d58a',
        accent2: '#ff9b52',
        line: 'rgba(244,213,138,.34)',
    },
    {
        id: 'safetale',
        name: 'SafeTale',
        face: 'display',
        nameSize: 29,
        ground: '#0b1118',
        ground2: '#17212c',
        ink: '#f5f1e8',
        ink2: '#abb6c1',
        accent: '#f0a32f',
        accent2: '#7e93a8',
        line: 'rgba(171,190,208,.24)',
    },
    {
        id: 'salaunes',
        name: 'Salaunes Country Dan’s',
        face: 'salaunes',
        nameSize: 23,
        ground: '#2a1409',
        ground2: '#45210f',
        ink: '#fff1dc',
        ink2: '#e2c2a2',
        accent: '#ffab4a',
        accent2: '#d9482b',
        line: 'rgba(255,190,120,.34)',
    },
];

// Le savoir-faire : chaque outil renvoie aux projets où il sert vraiment
export const CRAFTS: { id: CraftId; tools: { name: string; worlds: WorldId[] }[] }[] = [
    {
        id: 'interface',
        tools: [
            { name: 'Vue 3', worlds: ['spacy', 'phenix', 'safetale', 'salaunes'] },
            { name: 'Nuxt 4', worlds: ['spacy', 'phenix', 'safetale', 'salaunes'] },
            { name: 'TypeScript', worlds: ['spacy', 'phenix', 'safetale', 'salaunes'] },
            { name: 'Vuetify', worlds: ['spacy', 'safetale', 'salaunes'] },
            { name: 'Three.js', worlds: ['spacy', 'phenix'] },
        ],
    },
    {
        id: 'server',
        tools: [
            { name: 'Node.js', worlds: ['spacy', 'phenix', 'safetale', 'salaunes'] },
            { name: 'Express', worlds: ['spacy', 'phenix', 'safetale', 'salaunes'] },
            { name: 'Laravel', worlds: ['phenix'] },
            { name: 'RabbitMQ', worlds: ['phenix'] },
            { name: 'Redis Streams', worlds: ['spacy'] },
            { name: 'WebSocket', worlds: ['spacy', 'phenix', 'safetale', 'salaunes'] },
        ],
    },
    {
        id: 'desktop',
        tools: [
            { name: 'C#', worlds: ['phenix', 'safetale'] },
            { name: '.NET', worlds: ['phenix', 'safetale'] },
            { name: 'WPF', worlds: ['phenix', 'safetale'] },
            { name: 'Electron', worlds: ['spacy'] },
        ],
    },
    {
        id: 'data',
        tools: [
            { name: 'PostgreSQL', worlds: ['spacy'] },
            { name: 'MongoDB', worlds: ['phenix', 'safetale', 'salaunes'] },
            { name: 'MariaDB', worlds: ['phenix'] },
            { name: 'Redis', worlds: ['spacy', 'phenix', 'salaunes'] },
            { name: 'Elasticsearch', worlds: ['phenix'] },
            { name: 'MinIO', worlds: ['spacy', 'salaunes'] },
        ],
    },
    {
        id: 'delivery',
        tools: [
            { name: 'Docker', worlds: ['spacy', 'phenix', 'safetale', 'salaunes'] },
            { name: 'GitHub Actions', worlds: ['spacy', 'safetale', 'salaunes'] },
            { name: 'GitLab CI', worlds: ['phenix'] },
            { name: 'SonarQube', worlds: ['spacy', 'phenix', 'salaunes'] },
            { name: 'Sentry', worlds: ['spacy', 'phenix', 'safetale'] },
        ],
    },
];

export interface Copy {
    /** Langue des nombres et des dates */
    intl: string;
    hero: {
        label: string;
        line1: string;
        line2: string;
        text: string;
        readouts: { id: 'team' | 'projects' | 'universes' | 'experience'; label: string; value: string }[];
    };
    worlds: Record<WorldId, { kind: string; text: string }>;
    universes: Record<UniverseId, { label: string; name: string; text: string }>;
    /** Coordonnées du centre du champ d'Andromède */
    field: string;
    bench: { label: string; note: string; crafts: Record<CraftId, string> };
    sky: {
        label: string;
        taken: (date: string) => string;
        headline: (total: string) => string;
        note: string;
        weekdays: readonly string[];
        activeDays: string;
        longestStreak: string;
        days: string;
        record: (date: string) => string;
        tonight: (place: string) => string;
        phases: Record<MoonPhase, string>;
        moon: (phase: string, percent: number) => string;
        darkness: (from: string, to: string) => string;
        noDarkness: string;
        clock: (hour: number, minute: number) => string;
        summary: (figures: { total: string; activeDays: number; longestStreak: number; place: string; phase: string; percent: number }) => string;
    };
    partner: { label: string; text: string };
    write: string;
}

const two = (value: number): string => String(value).padStart(2, '0');

export const COPY: Record<Locale, Copy> = {
    fr: {
        intl: 'fr-FR',
        hero: {
            label: 'David Meunier · Développeur fullstack · Bordeaux',
            line1: 'Des projets d’équipe.',
            line2: 'Un seul développeur.',
            text: 'Un jeu spatial multijoueur, un launcher Windows, un coffre-fort numérique, des plateformes web : tout sort du même atelier.',
            readouts: [
                { id: 'team', label: 'Effectif', value: '1' },
                { id: 'projects', label: 'Grands projets', value: '4' },
                { id: 'universes', label: 'Univers ouverts', value: '2' },
                { id: 'experience', label: 'Ans de métier', value: '10+' },
            ],
        },
        worlds: {
            spacy: {
                kind: 'Jeu de stratégie spatiale, en ligne',
                text: 'Un univers procédural de 10 galaxies, des flottes, des combats et des alliances en temps réel, dans le navigateur et sur Steam.',
            },
            phenix: {
                kind: 'Launcher Windows et son écosystème',
                text: 'Il prépare le poste du joueur, synchronise les mods et lance Arma 3. Derrière lui : une API temps réel, des comptes, une boutique et des bots.',
            },
            safetale: {
                kind: 'Coffre-fort numérique',
                text: 'Vos mots de passe, vos codes et vos écrits, chiffrés, qui ne s’ouvrent à une personne de confiance que si vous ne donnez plus signe de vie.',
            },
            salaunes: {
                kind: 'Plateforme d’un club de danse',
                text: 'Le site, les inscriptions, le planning, les vidéos et la musique d’un club de danse country, gérés par ses bénévoles.',
            },
        },
        universes: {
            astro: {
                label: 'Univers · le ciel',
                name: 'Astrophoto',
                text: 'Partager ses photos du ciel, les identifier étoile par étoile, préparer ses nuits.',
            },
            peche: {
                label: 'Univers · l’eau',
                name: 'Pêche',
                text: 'Tenir son carnet de prises, comparer les techniques, retrouver les bons coins.',
            },
        },
        field: 'AD 00 h 42 min 44 s  ·  DÉC +41° 16′',
        bench: {
            label: 'L’établi',
            note: 'Pas de jauge ni de « niveau expert » : chaque point allumé est un projet où l’outil sert.',
            crafts: { interface: 'Interfaces', server: 'Serveurs', desktop: 'Bureau', data: 'Données', delivery: 'Livraison' },
        },
        sky: {
            label: 'Le ciel de l’année',
            taken: (date) => `Relevé du ${date}`,
            headline: (total) => `${total} contributions en un an.`,
            note: 'Une étoile par jour, d’autant plus vive que la journée a compté.',
            weekdays: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
            activeDays: 'Jours actifs',
            longestStreak: 'Plus longue série',
            days: 'jours',
            record: (date) => `Record · ${date}`,
            tonight: (place) => `Cette nuit à ${place}`,
            phases: {
                new: 'Nouvelle lune',
                waxingCrescent: 'Premier croissant',
                firstQuarter: 'Premier quartier',
                waxingGibbous: 'Gibbeuse croissante',
                full: 'Pleine lune',
                waningGibbous: 'Gibbeuse décroissante',
                lastQuarter: 'Dernier quartier',
                waningCrescent: 'Dernier croissant',
            },
            moon: (phase, percent) => `${phase}, ${percent} %`,
            darkness: (from, to) => `Nuit noire de ${from} à ${to}`,
            noDarkness: 'Pas de nuit noire',
            clock: (hour, minute) => `${two(hour)} h ${two(minute)}`,
            summary: ({ total, activeDays, longestStreak, place, phase, percent }) =>
                `Le ciel de l’année : ${total} contributions en un an, ${activeDays} jours actifs, plus longue série de ${longestStreak} jours. Cette nuit à ${place} : ${phase.toLowerCase()}, éclairée à ${percent} %.`,
        },
        partner: {
            label: 'Le Senseï · Administrateur système · Rahona',
            text: 'VPS, Proxmox : toute l’infrastructure passe par lui.',
        },
        write: 'Écrire',
    },
    en: {
        intl: 'en-GB',
        hero: {
            label: 'David Meunier · Fullstack developer · Bordeaux, France',
            line1: 'Team-sized projects.',
            line2: 'A single developer.',
            text: 'A multiplayer space game, a Windows launcher, a digital vault, web platforms: all out of the same workshop.',
            readouts: [
                { id: 'team', label: 'Headcount', value: '1' },
                { id: 'projects', label: 'Major projects', value: '4' },
                { id: 'universes', label: 'Open universes', value: '2' },
                { id: 'experience', label: 'Years of craft', value: '10+' },
            ],
        },
        worlds: {
            spacy: {
                kind: 'Online space strategy game',
                text: 'A procedural universe of 10 galaxies, with fleets, battles and alliances in real time, in the browser and on Steam.',
            },
            phenix: {
                kind: 'Windows launcher and its ecosystem',
                text: 'It sets up the player’s machine, syncs the mods and starts Arma 3. Behind it: a real-time API, accounts, a shop and bots.',
            },
            safetale: {
                kind: 'Digital vault',
                text: 'Your passwords, codes and writings, encrypted, opening to someone you trust only if you stop giving signs of life.',
            },
            salaunes: {
                kind: 'A dance club’s platform',
                text: 'The website, registrations, schedule, videos and music of a country dance club, run by its volunteers.',
            },
        },
        universes: {
            astro: {
                label: 'Universe · the sky',
                name: 'Astrophotography',
                text: 'Share your photos of the sky, identify them star by star, plan your nights.',
            },
            peche: {
                label: 'Universe · the water',
                name: 'Fishing',
                text: 'Keep your catch log, compare techniques, find the good spots again.',
            },
        },
        field: 'RA 00h 42m 44s  ·  DEC +41° 16′',
        bench: {
            label: 'The workbench',
            note: 'No gauge, no “expert level”: each lit dot is a project where the tool is used.',
            crafts: { interface: 'Interfaces', server: 'Servers', desktop: 'Desktop', data: 'Data', delivery: 'Delivery' },
        },
        sky: {
            label: 'The year’s sky',
            taken: (date) => `Recorded on ${date}`,
            headline: (total) => `${total} contributions in one year.`,
            note: 'One star per day, brighter when the day counted more.',
            weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
            activeDays: 'Active days',
            longestStreak: 'Longest streak',
            days: 'days',
            record: (date) => `Record · ${date}`,
            tonight: (place) => `Tonight in ${place}`,
            phases: {
                new: 'New moon',
                waxingCrescent: 'Waxing crescent',
                firstQuarter: 'First quarter',
                waxingGibbous: 'Waxing gibbous',
                full: 'Full moon',
                waningGibbous: 'Waning gibbous',
                lastQuarter: 'Last quarter',
                waningCrescent: 'Waning crescent',
            },
            moon: (phase, percent) => `${phase}, ${percent}%`,
            darkness: (from, to) => `Full darkness from ${from} to ${to}`,
            noDarkness: 'No full darkness',
            clock: (hour, minute) => `${two(hour)}:${two(minute)}`,
            summary: ({ total, activeDays, longestStreak, place, phase, percent }) =>
                `The year’s sky: ${total} contributions in one year, ${activeDays} active days, longest streak of ${longestStreak} days. Tonight in ${place}: ${phase.toLowerCase()}, ${percent}% lit.`,
        },
        partner: {
            label: 'The Sensei · System administrator · Rahona',
            text: 'VPS, Proxmox: the whole infrastructure runs through him.',
        },
        write: 'Write to me',
    },
};

// Le lieu d'où le ciel est regardé chaque soir
export const OBSERVER = {
    name: 'Bordeaux',
    latitude: 44.8378,
    longitude: -0.5792,
    timeZone: 'Europe/Paris',
} as const;

// Celui qui tient les serveurs, sous le nom qu'il se donne sur GitHub
export const PARTNER = {
    name: 'IloGus',
    github: 'https://github.com/ilogus',
} as const;

export const GITHUB_LOGIN = 'Greenystuff';
