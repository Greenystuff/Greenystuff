import { REDUCED_MOTION } from '../lib/matter.ts';
import { ATELIER, type Theme } from '../lib/palette.ts';
import { n, Sheet } from '../lib/sheet.ts';

const HEIGHT = 46;
const SIZE = 25;
const BASELINE = 28;
const ARROW = 11;
const GAP = 12;

/** L'adresse du site, seule sur sa ligne : le titre de la page de liens, souligné d'une piste en lumière */
export const siteLink = (address: string, theme: Theme): string => {
    const tokens = ATELIER[theme];
    const probe = new Sheet(0, 0, address);
    const textWidth = probe.measure(address, 'display', SIZE, -0.02);
    const width = Math.ceil(textWidth + GAP + ARROW + 4);
    const sheet = new Sheet(width, HEIGHT, address);
    const rule = BASELINE + 11;
    const arrowX = textWidth + GAP;
    const arrowY = BASELINE - 16;

    sheet.def(`<filter id="halo" x="-20%" y="-400%" width="140%" height="900%"><feGaussianBlur stdDeviation="2.4"/></filter>`);
    sheet.style(
        [
            `@keyframes run{from{stroke-dashoffset:40}to{stroke-dashoffset:${n(-width)}}}`,
            '.pulse{fill:none;stroke-linecap:round;animation:run 3.8s linear 0.6s infinite backwards}',
            REDUCED_MOTION,
        ].join(''),
    );

    const track = `M1 ${rule}H${width - 1}`;
    sheet.add(
        sheet.text(address, { x: 0, y: BASELINE, face: 'display', size: SIZE, fill: tokens.ink, tracking: -0.02 }),
        `<path d="M${n(arrowX)} ${arrowY + ARROW}L${n(arrowX + ARROW)} ${arrowY}M${n(arrowX + 3)} ${arrowY}H${n(arrowX + ARROW)}V${arrowY + ARROW - 3}" fill="none" stroke="${tokens.trace}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        `<path d="${track}" stroke="${tokens.trace}" stroke-width="1.5" opacity=".45"/>`,
        `<path class="pulse" d="${track}" stroke="${tokens.trace}" stroke-width="3" filter="url(#halo)" stroke-dasharray="40 ${width + 40}" stroke-dashoffset="${n(-width * 0.35)}"/>`,
        `<path class="pulse" d="${track}" stroke="${tokens.traceHot}" stroke-width="1.5" stroke-dasharray="40 ${width + 40}" stroke-dashoffset="${n(-width * 0.35)}"/>`,
    );
    return sheet.render();
};
