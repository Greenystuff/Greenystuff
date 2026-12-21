import { COPY, type Locale, OBSERVER } from '../content.ts';
import { localClock, type Moon, type Night } from '../lib/almanac.ts';
import type { ContributionDay, ContributionYear } from '../lib/github.ts';
import { plate, REDUCED_MOTION } from '../lib/matter.ts';
import { ATELIER, type Theme, type Tokens } from '../lib/palette.ts';
import { seeded } from '../lib/random.ts';
import { n, Sheet } from '../lib/sheet.ts';

const WIDTH = 880;
const HEIGHT = 396;
const MARGIN = 44;
const GRID_LEFT = MARGIN + 26;
const GRID_TOP = 138;
const ROW = 15.5;
const RULE = 296;
const DAY = 86_400_000;
const SPIKED = 12;

const timeOf = (date: string): number => Date.parse(`${date}T00:00:00Z`);

/** Rang du jour dans la semaine, lundi en tête */
const rowOf = (date: string): number => (new Date(timeOf(date)).getUTCDay() + 6) % 7;

interface Figures {
    longestStreak: number;
    activeDays: number;
    best: ContributionDay;
}

const figuresOf = (days: ContributionDay[]): Figures => {
    let streak = 0;
    let longestStreak = 0;
    let best: ContributionDay = { date: days[0]?.date ?? '1970-01-01', count: 0 };

    for (const day of days) {
        streak = day.count > 0 ? streak + 1 : 0;
        longestStreak = Math.max(longestStreak, streak);
        if (day.count > best.count) best = day;
    }
    return { longestStreak, activeDays: days.filter((day) => day.count > 0).length, best };
};

/** Le disque de la Lune : la part éclairée à droite quand elle croît, à gauche quand elle décroît */
const moonDisc = (moon: Moon, x: number, y: number, radius: number, tokens: Tokens): string => {
    const bulge = radius * Math.abs(1 - 2 * moon.illumination);
    const lit = `M${n(x)} ${n(y - radius)}A${radius} ${radius} 0 0 1 ${n(x)} ${n(y + radius)}A${n(bulge)} ${radius} 0 0 ${moon.illumination > 0.5 ? 1 : 0} ${n(x)} ${n(y - radius)}Z`;
    const flip = moon.waxing ? '' : ` transform="translate(${n(2 * x)} 0) scale(-1 1)"`;
    return [
        `<circle cx="${n(x)}" cy="${n(y)}" r="${radius + 7}" fill="${tokens.traceHot}" filter="url(#halo)" opacity=".22"/>`,
        `<circle cx="${n(x)}" cy="${n(y)}" r="${radius}" fill="${tokens.plateHi}" stroke="${tokens.lineStrong}" stroke-width="1"/>`,
        `<path d="${lit}" fill="url(#moonlight)"${flip}/>`,
    ].join('');
};

/** Le ciel de l'année : une étoile par jour, d'autant plus vive que la journée a compté */
export const sky = (theme: Theme, locale: Locale, year: ContributionYear, night: Night, takenAt: number): string => {
    const tokens = ATELIER[theme];
    const { intl, sky: copy } = COPY[locale];
    // Les espaces des nombres sont insécables : fines en français
    const count = (value: number): string => new Intl.NumberFormat(intl).format(value);
    const dated = (date: string, options: Intl.DateTimeFormatOptions): string =>
        new Intl.DateTimeFormat(intl, { timeZone: 'UTC', ...options }).format(timeOf(date));
    const clock = (instant: number): string => {
        const { hour, minute } = localClock(instant, OBSERVER.timeZone);
        return copy.clock(hour, minute);
    };
    const days = year.days;
    const first = days[0];
    if (!first) throw new Error('Relevé de contributions vide');

    const figures = figuresOf(days);
    const total = count(year.total);
    const phase = copy.phases[night.moon.phase];
    const percent = Math.round(night.moon.illumination * 100);
    const sheet = new Sheet(
        WIDTH,
        HEIGHT,
        copy.summary({ total, activeDays: figures.activeDays, longestStreak: figures.longestStreak, place: OBSERVER.name, phase, percent }),
    );
    const { ground, frame } = plate(sheet, tokens, { glow: { x: 760, y: RULE + 50, radius: 240, opacity: theme === 'dark' ? 0.24 : 0.34 } });

    sheet.def(
        `<filter id="halo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.6"/></filter>`,
        `<linearGradient id="moonlight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme === 'dark' ? '#fff6e6' : tokens.traceHot}"/><stop offset="1" stop-color="${theme === 'dark' ? tokens.traceHot : tokens.trace}"/></linearGradient>`,
    );
    sheet.style(
        [
            '@keyframes twinkle{0%,100%{opacity:1}50%{opacity:.45}}',
            '@keyframes beat{0%,100%{opacity:.55}50%{opacity:1}}',
            '.twinkle{animation:twinkle 3.6s ease-in-out infinite}',
            '.beat{animation:beat 3.2s ease-in-out infinite}',
            REDUCED_MOTION,
        ].join(''),
    );

    // La grille : une colonne par semaine (lundi en tête), une ligne par jour
    const origin = timeOf(first.date) - rowOf(first.date) * DAY;
    const columnOf = (date: string): number => Math.floor((timeOf(date) - origin) / (7 * DAY));
    const columns = columnOf(days.at(-1)?.date ?? first.date) + 1;
    const step = (WIDTH - MARGIN - GRID_LEFT) / columns;
    const peak = Math.max(1, figures.best.count);
    const spiked = new Set(
        [...days]
            .sort((a, b) => b.count - a.count)
            .slice(0, SPIKED)
            .map((day) => day.date),
    );
    const random = seeded(2026);

    const stars = days
        .map((day) => {
            const x = GRID_LEFT + (columnOf(day.date) + 0.5) * step;
            const y = GRID_TOP + (rowOf(day.date) + 0.5) * ROW;
            if (day.count === 0) {
                return `<circle cx="${n(x)}" cy="${n(y)}" r=".7" fill="${tokens.lineSolid}"/>`;
            }
            const brightness = Math.log1p(day.count) / Math.log1p(peak);
            const radius = 0.9 + 4.3 * brightness ** 1.6;
            if (spiked.has(day.date)) {
                const reach = radius * 2.7;
                return [
                    `<g class="twinkle" style="animation-delay:${n(random() * 3.6)}s">`,
                    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius + 2.5)}" fill="${tokens.trace}" filter="url(#halo)" opacity="${theme === 'dark' ? 0.8 : 0.3}"/>`,
                    `<path d="M${n(x - reach)} ${n(y)}H${n(x + reach)}M${n(x)} ${n(y - reach)}V${n(y + reach)}" stroke="${theme === 'dark' ? tokens.traceHot : tokens.traceInk}" stroke-width=".8" stroke-linecap="round"/>`,
                    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" fill="${theme === 'dark' ? '#fff3e2' : tokens.traceInk}"/>`,
                    '</g>',
                ].join('');
            }
            const fill = brightness > 0.72 ? tokens.trace : brightness > 0.45 ? tokens.traceInk : tokens.ink2;
            return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" fill="${fill}" opacity="${n(0.45 + 0.55 * brightness)}"/>`;
        })
        .join('');

    const weekdays = copy.weekdays.map((letter, row) =>
        row % 2 === 0
            ? sheet.text(letter, { x: MARGIN, y: GRID_TOP + (row + 0.5) * ROW + 3.4, face: 'mono', size: 9.4, fill: tokens.ink3 })
            : '',
    ).join('');

    let lastLabel = -Infinity;
    const months = days
        .filter((day) => day.date.endsWith('-01'))
        .map((day) => {
            const x = GRID_LEFT + columnOf(day.date) * step;
            if (x - lastLabel < 40 || x > WIDTH - MARGIN - 30) return '';
            lastLabel = x;
            const name = dated(day.date, { month: 'short' }).toUpperCase();
            return [
                `<path d="M${n(x)} ${GRID_TOP + 7 * ROW + 5}v6" stroke="${tokens.lineStrong}" stroke-width="1"/>`,
                sheet.text(name, { x: x + 5, y: GRID_TOP + 7 * ROW + 13, face: 'mono', size: 9.4, fill: tokens.ink3, tracking: 0.1 }),
            ].join('');
        })
        .join('');

    const taken = dated(new Date(takenAt).toISOString().slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' });
    const heading = [
        `<rect x="${MARGIN}" y="50" width="7" height="7" fill="${tokens.trace}" class="beat"/>`,
        sheet.text(copy.label.toUpperCase(), { x: MARGIN + 18, y: 58, face: 'mono', size: 11, fill: tokens.ink3, tracking: 0.14 }),
        sheet.text(copy.taken(taken).toUpperCase(), { x: WIDTH - MARGIN, y: 58, face: 'mono', size: 9.6, fill: tokens.ink3, tracking: 0.14, anchor: 'end' }),
        sheet.text(copy.headline(total), { x: MARGIN - 1, y: 100, face: 'display', size: 31, fill: tokens.ink, tracking: -0.03 }),
        sheet.text(copy.note, { x: WIDTH - MARGIN, y: 99, face: 'text', size: 13.5, fill: tokens.ink2, anchor: 'end' }),
    ].join('');

    const readouts = [
        { value: `${figures.activeDays}`, unit: `/ ${days.length}`, label: copy.activeDays },
        { value: `${figures.longestStreak}`, unit: copy.days, label: copy.longestStreak },
        { value: count(figures.best.count), unit: '', label: copy.record(dated(figures.best.date, { day: 'numeric', month: 'long' })) },
    ]
        .map((readout, index) => {
            const x = MARGIN + index * 168;
            const valueWidth = sheet.measure(readout.value, 'display', 30, -0.03);
            return [
                index > 0 ? `<path d="M${x - 20} ${RULE + 20}V${RULE + 70}" stroke="${tokens.line}" stroke-width="1"/>` : '',
                sheet.text(readout.value, { x, y: RULE + 48, face: 'display', size: 30, fill: tokens.ink, tracking: -0.03 }),
                readout.unit ? sheet.text(readout.unit, { x: x + valueWidth + 7, y: RULE + 48, face: 'text', size: 13.5, fill: tokens.ink3 }) : '',
                sheet.text(readout.label.toUpperCase(), { x, y: RULE + 70, face: 'mono', size: 9.6, fill: tokens.ink3, tracking: 0.14 }),
            ].join('');
        })
        .join('');

    const moonX = 592;
    const darkness =
        night.dusk !== null && night.dawn !== null
            ? copy.darkness(clock(night.dusk), clock(night.dawn))
            : copy.noDarkness;
    const tonight = [
        `<path d="M${moonX - 44} ${RULE + 20}V${RULE + 70}" stroke="${tokens.line}" stroke-width="1"/>`,
        moonDisc(night.moon, moonX, RULE + 45, 19, tokens),
        sheet.text(copy.tonight(OBSERVER.name).toUpperCase(), { x: moonX + 36, y: RULE + 30, face: 'mono', size: 9.6, fill: tokens.traceInk, tracking: 0.14 }),
        sheet.text(copy.moon(phase, percent), { x: moonX + 36, y: RULE + 51, face: 'textStrong', size: 15, fill: tokens.ink }),
        sheet.text(darkness, { x: moonX + 36, y: RULE + 70, face: 'text', size: 12.5, fill: tokens.ink2 }),
    ].join('');

    sheet.add(
        ground,
        heading,
        weekdays,
        stars,
        months,
        `<path d="M${MARGIN} ${RULE}H${WIDTH - MARGIN}" stroke="${tokens.line}" stroke-width="1"/>`,
        readouts,
        tonight,
        frame,
    );
    return sheet.render();
};
