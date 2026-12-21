import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export interface ContributionDay {
    /** Jour au format AAAA-MM-JJ */
    date: string;
    count: number;
}

export interface ContributionYear {
    total: number;
    days: ContributionDay[];
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** Descend dans une réponse dont la forme n'est pas garantie */
const dig = (value: unknown, ...keys: string[]): unknown =>
    keys.reduce<unknown>((current, key) => (isRecord(current) ? current[key] : undefined), value);

const toDay = (value: unknown, countKey: string): ContributionDay | null => {
    const date = dig(value, 'date');
    const count = dig(value, countKey);
    return typeof date === 'string' && typeof count === 'number' ? { date, count } : null;
};

const toDays = (values: unknown, countKey: string): ContributionDay[] =>
    Array.isArray(values) ? values.flatMap((value) => toDay(value, countKey) ?? []) : [];

const SNAPSHOT = fileURLToPath(new URL('../../data/contributions.json', import.meta.url));

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

/** Le dernier relevé enregistré : il sert quand le réseau ou le jeton manque */
const readSnapshot = (): ContributionYear => {
    if (!existsSync(SNAPSHOT)) {
        throw new Error('Aucun relevé de contributions : relancer avec GITHUB_TOKEN pour en prendre un.');
    }
    const snapshot: unknown = JSON.parse(readFileSync(SNAPSHOT, 'utf8'));
    const total = dig(snapshot, 'total');
    const days = toDays(dig(snapshot, 'days'), 'count');
    if (typeof total !== 'number' || days.length === 0) {
        throw new Error('Relevé de contributions illisible : data/contributions.json');
    }
    return { total, days };
};

/** Le calendrier de contributions de l'année écoulée, tel que le profil public le montre */
export const loadContributions = async (login: string, token: string | undefined): Promise<ContributionYear> => {
    if (!token) return readSnapshot();

    const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
            authorization: `Bearer ${token}`,
            'content-type': 'application/json',
            'user-agent': 'profile-readme-build',
        },
        body: JSON.stringify({ query: QUERY, variables: { login } }),
    });
    const payload: unknown = await response.json();
    const calendar = dig(payload, 'data', 'user', 'contributionsCollection', 'contributionCalendar');
    const total = dig(calendar, 'totalContributions');
    const weeks = dig(calendar, 'weeks');
    if (!response.ok || typeof total !== 'number' || !Array.isArray(weeks)) {
        const errors = dig(payload, 'errors');
        const reasons = Array.isArray(errors) ? errors.flatMap((error) => dig(error, 'message') ?? []).join(' ; ') : '';
        throw new Error(`Relevé des contributions refusé : ${reasons || response.statusText}`);
    }

    const year: ContributionYear = {
        total,
        days: weeks.flatMap((week) => toDays(dig(week, 'contributionDays'), 'contributionCount')),
    };
    writeFileSync(SNAPSHOT, `${JSON.stringify(year)}\n`);
    return year;
};
