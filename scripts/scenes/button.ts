import { REDUCED_MOTION } from '../lib/matter.ts';
import { ATELIER, type Theme } from '../lib/palette.ts';
import { chamferPath, Sheet } from '../lib/sheet.ts';

const HEIGHT = 48;
const PAD = 26;
const CUT = 12;

/** Un bouton du site : plein feu pour l'action principale, en retrait pour les autres */
export const button = (label: string, kind: 'fire' | 'ghost', theme: Theme): string => {
    const tokens = ATELIER[theme];
    const probe = new Sheet(0, 0, label);
    const width = Math.ceil(probe.measure(label, 'textStrong', 15.5) + 2 * PAD);
    const sheet = new Sheet(width, HEIGHT, label);
    const outline = chamferPath(0.5, 0.5, width - 1, HEIGHT - 1, CUT);

    sheet.def(
        `<clipPath id="shape"><path d="${outline}"/></clipPath>`,
        `<linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb27a"/><stop offset=".55" stop-color="#ff7a38"/><stop offset="1" stop-color="#f0601f"/></linearGradient>`,
        `<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    );

    const fire = kind === 'fire';
    if (fire) {
        sheet.style(
            `@keyframes sweep{0%,70%{transform:translateX(-80px) skewX(-18deg)}100%{transform:translateX(${width + 40}px) skewX(-18deg)}}.sweep{animation:sweep 5.5s cubic-bezier(.16,1,.3,1) infinite}${REDUCED_MOTION}`,
        );
    }

    sheet.add(
        '<g clip-path="url(#shape)">',
        `<rect width="${width}" height="${HEIGHT}" fill="${fire ? 'url(#fire)' : tokens.line}"/>`,
        fire ? `<rect class="sweep" width="60" height="${HEIGHT}" fill="url(#shine)" transform="translate(-80 0)"/>` : '',
        '</g>',
        fire ? '' : `<path d="${outline}" fill="none" stroke="${tokens.lineStrong}" stroke-width="1"/>`,
        sheet.text(label, { x: width / 2, y: 29.5, face: 'textStrong', size: 15.5, fill: fire ? '#1c0b02' : tokens.ink, anchor: 'middle' }),
    );
    return sheet.render();
};
