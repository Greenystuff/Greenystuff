import { COPY, type Locale } from '../content.ts';
import { LOGO } from '../lib/logo.ts';
import { plate, REDUCED_MOTION } from '../lib/matter.ts';
import { ATELIER, type Theme } from '../lib/palette.ts';
import { n, Sheet } from '../lib/sheet.ts';

const WIDTH = 880;
const HEIGHT = 388;
const MARGIN = 44;
const RULE = 288;

const LOGO_SCALE = 0.6;
const LOGO_X = 610;
const LOGO_Y = 62;

type Point = [number, number];

// Le fil : il part du logo, court le long du filet et s'arrête sous « Effectif : 1 ».
// Toutes les pistes mènent à la même personne.
const THREAD: Point[] = [
    [700, 196],
    [700, 248],
    [660, RULE],
    [MARGIN + 6, RULE],
];

// Pistes gravées autour du logo
const TRACKS: Point[][] = [
    [
        [826, 138],
        [850, 138],
        [870, 118],
        [WIDTH, 118],
    ],
    [
        [806, 92],
        [832, 66],
        [832, 34],
        [852, 14],
        [852, 0],
    ],
    [
        [640, 96],
        [612, 68],
        [572, 68],
    ],
    [
        [762, 200],
        [762, 232],
        [792, 262],
        [WIDTH, 262],
    ],
    [
        [704, 62],
        [704, 36],
        [680, 12],
        [680, 0],
    ],
    [
        [622, 150],
        [596, 150],
        [580, 166],
        [562, 166],
    ],
    [
        [800, 186],
        [824, 210],
        [WIDTH, 210],
    ],
];

const polyline = (points: Point[]): string => points.map(([x, y], index) => `${index ? 'L' : 'M'}${n(x)} ${n(y)}`).join('');

const lengthOf = (points: Point[]): number =>
    points.slice(1).reduce((total, [x, y], index) => {
        const [px, py] = points[index] ?? [x, y];
        return total + Math.hypot(x - px, y - py);
    }, 0);

/** La bannière : le titre de la vitrine, le logo et son circuit en lumière */
export const hero = (theme: Theme, locale: Locale): string => {
    const tokens = ATELIER[theme];
    const HERO = COPY[locale].hero;
    const sheet = new Sheet(
        WIDTH,
        HEIGHT,
        `${HERO.line1} ${HERO.line2} ${HERO.text}`,
    );
    const logoCenter: Point = [LOGO_X + (LOGO.width * LOGO_SCALE) / 2, LOGO_Y + (LOGO.height * LOGO_SCALE) / 2];
    const { ground, frame } = plate(sheet, tokens, {
        glow: { x: logoCenter[0], y: logoCenter[1], radius: 300, opacity: theme === 'dark' ? 0.42 : 0.5 },
    });

    const fire: readonly [string, string, string] =
        theme === 'dark'
            ? ['#ffb27a', '#ff7a38', '#f0601f']
            : [tokens.traceHot, tokens.trace, tokens.traceInk];
    const fireStops = [
        [0, fire[0]],
        [0.55, fire[1]],
        [1, fire[2]],
    ] as const;
    sheet.def(
        `<linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tokens.ink}"/><stop offset="1" stop-color="${tokens.ink2}"/></linearGradient>`,
        `<filter id="halo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2"/></filter>`,
    );

    sheet.style(
        [
            '@keyframes run{from{stroke-dashoffset:var(--from)}to{stroke-dashoffset:var(--to)}}',
            '@keyframes rise{from{opacity:0;transform:translateY(16px)}}',
            '@keyframes beat{0%,100%{opacity:.55}50%{opacity:1}}',
            '.pulse{fill:none;stroke-linecap:round;animation:run var(--time) linear var(--wait) infinite backwards}',
            '.rise{animation:rise 1s cubic-bezier(.16,1,.3,1) backwards}',
            '.beat{animation:beat 3.2s ease-in-out infinite}',
            REDUCED_MOTION,
        ].join(''),
    );

    const track = (points: Point[], index: number, lit = false): string => {
        const d = polyline(points);
        const length = lengthOf(points);
        const dash = lit ? 70 : 34;
        const time = lit ? 5.5 : 3.4 + (index % 4) * 0.7;
        const wait = lit ? 0.6 : 0.4 + index * 0.55;
        const variables = `--from:${dash};--to:${n(-length)};--time:${time}s;--wait:${wait}s`;
        const end = points.at(-1) ?? [0, 0];
        const inside = end[0] > 0 && end[0] < WIDTH && end[1] > 0 && end[1] < HEIGHT;
        return [
            `<path d="${d}" fill="none" stroke="${lit ? tokens.trace : tokens.traceOff}" stroke-width="${lit ? 1.5 : 1.25}" ${lit ? 'opacity=".5"' : ''}/>`,
            `<path class="pulse" d="${d}" stroke="${tokens.trace}" stroke-width="3" filter="url(#halo)" stroke-dasharray="${dash} ${n(length + dash)}" stroke-dashoffset="${n(-length * 0.4)}" style="${variables}"/>`,
            `<path class="pulse" d="${d}" stroke="${tokens.traceHot}" stroke-width="1.5" stroke-dasharray="${dash} ${n(length + dash)}" stroke-dashoffset="${n(-length * 0.4)}" style="${variables}"/>`,
            inside && !lit
                ? `<circle cx="${n(end[0])}" cy="${n(end[1])}" r="3" fill="${tokens.ground}" stroke="${tokens.traceInk}" stroke-width="1.25" opacity=".7"/>`
                : '',
        ].join('');
    };

    const circuit = [
        '<g clip-path="url(#plate)">',
        ...TRACKS.map((points, index) => track(points, index)),
        `<path d="M${MARGIN} ${RULE}H${WIDTH - MARGIN}" stroke="${tokens.line}" stroke-width="1"/>`,
        track(THREAD, 0, true),
        '</g>',
    ].join('');

    const logo = [
        `<g transform="translate(${LOGO_X} ${LOGO_Y}) scale(${LOGO_SCALE})">`,
        `<path d="${LOGO.path}" fill="${tokens.trace}" filter="url(#halo)" opacity="${theme === 'dark' ? 0.5 : 0.28}" transform="translate(0 6)"/>`,
        `<path d="${LOGO.path}" fill="url(#metal)"/>`,
        '</g>',
    ].join('');

    const label = HERO.label.toUpperCase();
    const heading = [
        `<g class="rise"><rect x="${MARGIN}" y="62" width="7" height="7" fill="${tokens.trace}" class="beat"/>`,
        sheet.text(label, { x: MARGIN + 18, y: 70, face: 'mono', size: 11, fill: tokens.ink3, tracking: 0.14 }),
        '</g>',
        `<g class="rise" style="animation-delay:.12s">${sheet.text(HERO.line1, { x: MARGIN - 2, y: 146, face: 'display', size: 51, fill: tokens.ink, tracking: -0.03 })}</g>`,
        `<g class="rise" style="animation-delay:.24s">${sheet.text(HERO.line2, { x: MARGIN - 2, y: 201, face: 'display', size: 51, fill: { top: 160, bottom: 204, stops: fireStops }, tracking: -0.03 })}</g>`,
        `<g class="rise" style="animation-delay:.38s">${sheet.paragraph(HERO.text, { x: MARGIN, y: 237, face: 'text', size: 15.5, fill: tokens.ink2, maxWidth: 500, lineHeight: 23, maxLines: 2 }).markup}</g>`,
    ].join('');

    const cell = (WIDTH - 2 * MARGIN) / HERO.readouts.length;
    const readouts = HERO.readouts
        .map((readout, index) => {
            const x = MARGIN + index * cell;
            const one = readout.id === 'team';
            return [
                `<g class="rise" style="animation-delay:${n(0.5 + index * 0.1)}s">`,
                index > 0 ? `<path d="M${n(x - 20)} ${RULE + 18}V${RULE + 72}" stroke="${tokens.line}" stroke-width="1"/>` : '',
                sheet.text(readout.value, { x, y: RULE + 50, face: 'display', size: 36, fill: one ? { top: RULE + 24, bottom: RULE + 50, stops: fireStops } : tokens.ink, tracking: -0.03 }),
                sheet.text(readout.label.toUpperCase(), { x, y: RULE + 72, face: 'mono', size: 10.5, fill: tokens.ink3, tracking: 0.14 }),
                '</g>',
            ].join('');
        })
        .join('');

    const source = [
        `<circle cx="${MARGIN + 6}" cy="${RULE}" r="9" fill="${tokens.trace}" filter="url(#halo)" opacity=".7" class="beat"/>`,
        `<circle cx="${MARGIN + 6}" cy="${RULE}" r="4.5" fill="${tokens.ground}" stroke="${tokens.traceHot}" stroke-width="1.75"/>`,
    ].join('');

    sheet.add(ground, circuit, logo, heading, readouts, source, frame);
    return sheet.render();
};
