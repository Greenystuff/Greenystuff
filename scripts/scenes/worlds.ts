import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COPY, type Locale, type World } from '../content.ts';
import { REDUCED_MOTION } from '../lib/matter.ts';
import { chamferPath, Sheet } from '../lib/sheet.ts';

const WIDTH = 432;
const HEIGHT = 356;
const IMAGE = 212;
const PAD = 22;
const CUT = 18;

/** La carte d'un projet : son illustration, dans les couleurs et la typographie de son monde */
export const worldCard = (world: World, locale: Locale): string => {
    const copy = COPY[locale].worlds[world.id];
    const sheet = new Sheet(WIDTH, HEIGHT, `${world.name}, ${copy.kind}. ${copy.text}`);
    const outline = chamferPath(0.5, 0.5, WIDTH - 1, HEIGHT - 1, CUT);
    const image = readFileSync(fileURLToPath(new URL(`../../images/world-${world.id}.webp`, import.meta.url))).toString('base64');

    sheet.def(
        `<clipPath id="card"><path d="${outline}"/></clipPath>`,
        `<linearGradient id="veil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${world.ground}" stop-opacity="0"/><stop offset="1" stop-color="${world.ground}"/></linearGradient>`,
        `<linearGradient id="base" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${world.ground}"/><stop offset="1" stop-color="${world.ground2}"/></linearGradient>`,
        `<radialGradient id="ember" cx="${WIDTH}" cy="${HEIGHT}" r="260" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${world.accent}" stop-opacity=".2"/><stop offset="1" stop-color="${world.accent}" stop-opacity="0"/></radialGradient>`,
        `<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
        `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.4 -.35"/></filter>`,
    );
    sheet.style(
        [
            '@keyframes sweep{0%,62%{transform:translateX(-260px) skewX(-18deg)}100%{transform:translateX(560px) skewX(-18deg)}}',
            '@keyframes beat{0%,100%{opacity:.5}50%{opacity:1}}',
            '.sweep{animation:sweep 8s cubic-bezier(.16,1,.3,1) infinite}',
            '.beat{animation:beat 3.2s ease-in-out infinite}',
            REDUCED_MOTION,
        ].join(''),
    );

    const text = sheet.paragraph(copy.text, {
        x: PAD,
        y: IMAGE + 88,
        face: 'text',
        size: 12.6,
        fill: world.ink2,
        maxWidth: WIDTH - 2 * PAD,
        lineHeight: 18,
        maxLines: 3,
    });

    sheet.add(
        '<g clip-path="url(#card)">',
        `<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#base)"/>`,
        `<image href="data:image/webp;base64,${image}" width="${WIDTH}" height="${IMAGE}" preserveAspectRatio="xMidYMin slice"/>`,
        `<rect y="${IMAGE - 96}" width="${WIDTH}" height="97" fill="url(#veil)"/>`,
        `<rect class="sweep" x="0" y="0" width="150" height="${IMAGE}" fill="url(#shine)" transform="translate(-260 0)"/>`,
        `<rect y="${IMAGE}" width="${WIDTH}" height="${HEIGHT - IMAGE}" fill="url(#ember)"/>`,
        `<rect width="${WIDTH}" height="${HEIGHT}" filter="url(#grain)" opacity=".05"/>`,
        '</g>',
        `<rect x="${PAD}" y="${IMAGE + 17}" width="6" height="6" fill="${world.accent}" class="beat"/>`,
        sheet.text(copy.kind.toUpperCase(), { x: PAD + 15, y: IMAGE + 24, face: 'mono', size: 9.6, fill: world.accent, tracking: 0.14 }),
        sheet.text(world.name, { x: PAD - 1, y: IMAGE + 60, face: world.face, size: world.nameSize, fill: world.ink, tracking: world.face === 'display' ? -0.03 : 0 }),
        text.markup,
        `<path d="${outline}" fill="none" stroke="${world.line}" stroke-width="1"/>`,
        // Les deux pans coupés, soulignés dans la couleur du monde
        `<path d="M0.5 ${CUT + 26}V${CUT + 0.5}L${CUT + 0.5} 0.5H${CUT + 26}" fill="none" stroke="${world.accent}" stroke-width="1.5"/>`,
        `<path d="M${WIDTH - 0.5} ${HEIGHT - CUT - 26}V${HEIGHT - CUT - 0.5}L${WIDTH - CUT - 0.5} ${HEIGHT - 0.5}H${WIDTH - CUT - 26}" fill="none" stroke="${world.accent}" stroke-width="1.5"/>`,
    );
    return sheet.render();
};
