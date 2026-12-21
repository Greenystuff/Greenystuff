import { COPY, CRAFTS, type Locale, WORLDS, type WorldId } from '../content.ts';
import { plate, REDUCED_MOTION } from '../lib/matter.ts';
import { ATELIER, type Theme, type Tokens } from '../lib/palette.ts';
import { n, Sheet } from '../lib/sheet.ts';

const WIDTH = 880;
const MARGIN = 44;
const GAP = 18;
const TOP = 128;
const LINE = 27;
const PIP = 6;
const PIP_STEP = 10;

/** Quatre points, un par projet, dans l'ordre de la légende : allumé quand l'outil y sert */
const pips = (x: number, y: number, lit: readonly WorldId[], tokens: Tokens, delay: number): string =>
    WORLDS.map((world, index) => {
        const px = x + index * PIP_STEP;
        return lit.includes(world.id)
            ? `<rect class="lit" x="${n(px)}" y="${n(y)}" width="${PIP}" height="${PIP}" fill="${tokens.trace}" style="animation-delay:${n(delay + index * 0.12)}s"/>`
            : `<rect x="${n(px + 0.5)}" y="${n(y + 0.5)}" width="${PIP - 1}" height="${PIP - 1}" fill="none" stroke="${tokens.lineSolid}" stroke-width="1"/>`;
    }).join('');

/** L'établi : les outils, et pour chacun les projets où il sert vraiment */
export const bench = (theme: Theme, locale: Locale): string => {
    const tokens = ATELIER[theme];
    const BENCH = COPY[locale].bench;
    const rows = Math.max(...CRAFTS.map((craft) => craft.tools.length));
    const legendY = TOP + 30 + rows * LINE + 22;
    const height = legendY + 46;
    const sheet = new Sheet(
        WIDTH,
        height,
        `${BENCH.label}. ${CRAFTS.map((craft) => `${BENCH.crafts[craft.id]}: ${craft.tools.map((tool) => tool.name).join(', ')}`).join('. ')}.`,
    );
    const { ground, frame } = plate(sheet, tokens, { glow: { x: 120, y: 0, radius: 320, opacity: theme === 'dark' ? 0.22 : 0.3 } });

    sheet.style(
        [
            '@keyframes glow{0%,100%{opacity:1}50%{opacity:.55}}',
            '@keyframes beat{0%,100%{opacity:.55}50%{opacity:1}}',
            '.lit{animation:glow 4.8s ease-in-out infinite}',
            '.beat{animation:beat 3.2s ease-in-out infinite}',
            REDUCED_MOTION,
        ].join(''),
    );

    const heading = [
        `<rect x="${MARGIN}" y="50" width="7" height="7" fill="${tokens.trace}" class="beat"/>`,
        sheet.text(BENCH.label.toUpperCase(), { x: MARGIN + 18, y: 58, face: 'mono', size: 11, fill: tokens.ink3, tracking: 0.14 }),
        sheet.text(BENCH.note, { x: MARGIN, y: 92, face: 'text', size: 15, fill: tokens.ink2 }),
    ].join('');

    const column = (WIDTH - 2 * MARGIN - GAP * (CRAFTS.length - 1)) / CRAFTS.length;
    const pipsWidth = (WORLDS.length - 1) * PIP_STEP + PIP;

    const crafts = CRAFTS.map((craft, index) => {
        const x = MARGIN + index * (column + GAP);
        return [
            sheet.text(BENCH.crafts[craft.id].toUpperCase(), { x, y: TOP, face: 'mono', size: 10, fill: tokens.traceInk, tracking: 0.14 }),
            `<path d="M${n(x)} ${TOP + 11}H${n(x + column)}" stroke="${tokens.lineStrong}" stroke-width="1"/>`,
            `<path d="M${n(x)} ${TOP + 11}h22" stroke="${tokens.trace}" stroke-width="1.5"/>`,
            ...craft.tools.map((tool, row) => {
                const y = TOP + 36 + row * LINE;
                return [
                    sheet.text(tool.name, { x, y, face: 'text', size: 13.8, fill: tokens.ink }),
                    pips(x + column - pipsWidth, y - 7.5, tool.worlds, tokens, index * 0.5 + row * 0.15),
                    row < craft.tools.length - 1 ? `<path d="M${n(x)} ${n(y + 9.5)}H${n(x + column)}" stroke="${tokens.line}" stroke-width="1"/>` : '',
                ].join('');
            }),
        ].join('');
    }).join('');

    // La légende : la place du point dit le projet
    let cursor = MARGIN;
    const legend = WORLDS.map((world) => {
        const x = cursor;
        const name = world.name.toUpperCase();
        cursor += pipsWidth + 10 + sheet.measure(name, 'mono', 9.6, 0.14) + 30;
        return [
            pips(x, legendY - 7, [world.id], tokens, 0),
            sheet.text(name, { x: x + pipsWidth + 10, y: legendY, face: 'mono', size: 9.6, fill: tokens.ink3, tracking: 0.14 }),
        ].join('');
    }).join('');

    sheet.add(
        ground,
        heading,
        crafts,
        `<path d="M${MARGIN} ${legendY - 26}H${WIDTH - MARGIN}" stroke="${tokens.line}" stroke-width="1"/>`,
        legend,
        frame,
    );
    return sheet.render();
};
