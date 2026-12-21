import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COPY, type Locale, PARTNER } from '../content.ts';
import { plate, REDUCED_MOTION } from '../lib/matter.ts';
import { ATELIER, type Theme } from '../lib/palette.ts';
import { chamferPath, n, Sheet } from '../lib/sheet.ts';

const WIDTH = 880;
const HEIGHT = 184;
const MARGIN = 44;
const AVATAR = 96;
const RACK = { x: 664, y: 34, width: 172, unit: 23, gap: 8, units: 4 };

/** La carte du partenaire : celui qui tient les serveurs, et sa baie qui veille */
export const partner = (theme: Theme, locale: Locale): string => {
    const tokens = ATELIER[theme];
    const copy = COPY[locale].partner;
    const sheet = new Sheet(WIDTH, HEIGHT, `${PARTNER.name}, ${copy.label}. ${copy.text}`);
    const { ground, frame } = plate(sheet, tokens, { glow: { x: 750, y: HEIGHT / 2, radius: 230, opacity: theme === 'dark' ? 0.3 : 0.4 } });
    const avatar = readFileSync(fileURLToPath(new URL('../../images/partner-ilogus.webp', import.meta.url))).toString('base64');
    const avatarY = (HEIGHT - AVATAR) / 2;
    const avatarShape = chamferPath(MARGIN, avatarY, AVATAR, AVATAR, 14);

    sheet.def(
        `<clipPath id="avatar"><path d="${avatarShape}"/></clipPath>`,
        `<filter id="halo" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4"/></filter>`,
        `<linearGradient id="unit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tokens.plateHi}"/><stop offset="1" stop-color="${tokens.plate}"/></linearGradient>`,
    );
    sheet.style(
        [
            '@keyframes blink{0%,100%{opacity:1}45%{opacity:1}50%{opacity:.2}60%{opacity:1}}',
            '@keyframes run{from{stroke-dashoffset:30}to{stroke-dashoffset:var(--to)}}',
            '@keyframes beat{0%,100%{opacity:.55}50%{opacity:1}}',
            '.led{animation:blink var(--time) steps(1,end) infinite}',
            '.pulse{fill:none;stroke-linecap:round;animation:run 4.2s linear var(--wait) infinite backwards}',
            '.beat{animation:beat 3.2s ease-in-out infinite}',
            REDUCED_MOTION,
        ].join(''),
    );

    const textX = MARGIN + AVATAR + 28;
    const text = sheet.paragraph(copy.text, {
        x: textX,
        y: 132,
        face: 'text',
        size: 14.5,
        fill: tokens.ink2,
        maxWidth: RACK.x - textX - 40,
        lineHeight: 21,
        maxLines: 1,
    });

    // La baie : quatre unités, leurs voyants et leurs ouïes
    const rack = Array.from({ length: RACK.units }, (_, index) => {
        const y = RACK.y + index * (RACK.unit + RACK.gap);
        const leds = [0, 1, 2]
            .map((led) => {
                const hot = (index + led) % 3 === 0;
                const cx = RACK.x + 14 + led * 10;
                const cy = y + RACK.unit / 2;
                return [
                    hot ? `<circle cx="${cx}" cy="${n(cy)}" r="4.5" fill="${tokens.trace}" filter="url(#halo)" opacity="${theme === 'dark' ? 0.7 : 0.35}"/>` : '',
                    `<circle class="led" cx="${cx}" cy="${n(cy)}" r="2.2" fill="${hot ? tokens.traceHot : tokens.traceInk}" style="--time:${n(2.3 + ((index * 3 + led * 5) % 7) * 0.45)}s;animation-delay:${n((index + led * 2) * 0.37)}s"/>`,
                ].join('');
            })
            .join('');
        const vents = Array.from({ length: 9 }, (_, vent) => {
            const x = RACK.x + 62 + vent * 11;
            return `<path d="M${x} ${n(y + 7)}V${n(y + RACK.unit - 7)}" stroke="${tokens.lineStrong}" stroke-width="1.5" stroke-linecap="round"/>`;
        }).join('');
        return [
            `<path d="${chamferPath(RACK.x, y, RACK.width, RACK.unit, 6)}" fill="url(#unit)" stroke="${tokens.lineStrong}" stroke-width="1"/>`,
            leds,
            vents,
        ].join('');
    }).join('');

    // Les pistes : de la baie vers les projets qu'elle fait tourner
    const tracks = [0, 1, 2]
        .map((index) => {
            const y = RACK.y + (index + 0.5) * (RACK.unit + RACK.gap) + 4;
            const reach = 54 + index * 16;
            const d = `M${RACK.x} ${n(y)}h-${reach - 14}l-14 ${index === 1 ? 0 : index === 0 ? -14 : 14}`;
            return [
                `<path d="${d}" fill="none" stroke="${tokens.traceOff}" stroke-width="1.25"/>`,
                `<path class="pulse" d="${d}" stroke="${tokens.traceHot}" stroke-width="1.5" stroke-dasharray="30 ${reach + 40}" stroke-dashoffset="${-reach * 0.4}" style="--to:${-reach - 10};--wait:${n(index * 0.9)}s"/>`,
            ].join('');
        })
        .join('');

    sheet.add(
        ground,
        `<image href="data:image/webp;base64,${avatar}" x="${MARGIN}" y="${n(avatarY)}" width="${AVATAR}" height="${AVATAR}" clip-path="url(#avatar)"/>`,
        `<path d="${avatarShape}" fill="none" stroke="${tokens.lineStrong}" stroke-width="1"/>`,
        `<path d="M${MARGIN} ${n(avatarY + 36)}V${n(avatarY + 14)}L${MARGIN + 14} ${n(avatarY)}H${MARGIN + 36}" fill="none" stroke="${tokens.trace}" stroke-width="1.5"/>`,
        `<rect x="${textX}" y="45" width="7" height="7" fill="${tokens.trace}" class="beat"/>`,
        sheet.text(copy.label.toUpperCase(), { x: textX + 18, y: 53, face: 'mono', size: 10.5, fill: tokens.ink3, tracking: 0.14 }),
        sheet.text(PARTNER.name, { x: textX - 1, y: 100, face: 'display', size: 38, fill: tokens.ink, tracking: -0.03 }),
        text.markup,
        tracks,
        rack,
        frame,
    );
    return sheet.render();
};
