import type { Tokens } from './palette.ts';
import { chamferPath, n, type Sheet } from './sheet.ts';

interface PlateOptions {
    cut?: number;
    /** Foyer de la lueur : là où la matière chauffe */
    glow?: { x: number; y: number; radius: number; opacity?: number };
    grid?: number;
}

/**
 * La matière d'une plaque de l'atelier : fond, lueur, quadrillage de la planche et grain.
 * Rend le fond (à poser en premier) et le cadre (à poser en dernier).
 */
export const plate = (sheet: Sheet, tokens: Tokens, options: PlateOptions = {}): { ground: string; frame: string } => {
    const { cut = 22, glow, grid = 32 } = options;
    const { width, height } = sheet;
    const outline = chamferPath(0.5, 0.5, width - 1, height - 1, cut);
    const grainTone = tokens.grain > 0.06 ? 1 : 0;

    sheet.def(
        `<clipPath id="plate"><path d="${outline}"/></clipPath>`,
    );
    sheet.def(
        `<linearGradient id="plate-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tokens.ground2}"/><stop offset=".55" stop-color="${tokens.ground}"/></linearGradient>`,
    );
    sheet.def(
        `<pattern id="board" width="${grid}" height="${grid}" patternUnits="userSpaceOnUse"><path d="M${grid} 0H0V${grid}" fill="none" stroke="${tokens.board}" stroke-width="1"/></pattern>`,
    );
    sheet.def(
        `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 ${grainTone} 0 0 0 0 ${grainTone} 0 0 0 0 ${grainTone} 0 0 0 1.4 -.35"/></filter>`,
    );
    if (glow) {
        sheet.def(
            `<radialGradient id="glow" cx="${n(glow.x)}" cy="${n(glow.y)}" r="${n(glow.radius)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${tokens.traceGlow}"/><stop offset="1" stop-color="${tokens.traceGlow}" stop-opacity="0"/></radialGradient>`,
        );
    }

    const ground = [
        '<g clip-path="url(#plate)">',
        `<rect width="${width}" height="${height}" fill="url(#plate-fill)"/>`,
        `<rect width="${width}" height="${height}" fill="url(#board)"/>`,
        glow ? `<rect width="${width}" height="${height}" fill="url(#glow)" opacity="${n(glow.opacity ?? 0.5)}"/>` : '',
        `<rect width="${width}" height="${height}" filter="url(#grain)" opacity="${tokens.grain}"/>`,
        '</g>',
    ].join('');

    const frame = `<path d="${outline}" fill="none" stroke="${tokens.lineStrong}" stroke-width="1"/>`;

    return { ground, frame };
};

/** Respect du réglage « réduire les animations » : tout s'arrête, sur un état lisible */
export const REDUCED_MOTION = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
