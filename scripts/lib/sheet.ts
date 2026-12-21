import { type FaceName, glyphOutline, measure, shape, wrap } from './typesetter.ts';

/** Dégradé vertical d'un texte, entre deux ordonnées du dessin */
export interface TextGradient {
    top: number;
    bottom: number;
    stops: readonly (readonly [offset: number, color: string])[];
}

export interface TextOptions {
    x: number;
    y: number;
    face: FaceName;
    size: number;
    fill: string | TextGradient;
    anchor?: 'start' | 'middle' | 'end';
    /** Interlettrage, en cadratins */
    tracking?: number;
    opacity?: number;
    className?: string;
}

export interface ParagraphOptions extends TextOptions {
    maxWidth: number;
    lineHeight: number;
    maxLines?: number;
}

/** Arrondit une cote pour l'écrire dans le SVG */
export const n = (value: number): string => String(Math.round(value * 100) / 100);

export const escapeXml = (value: string): string =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Plaque à pans coupés (haut gauche, bas droit), comme les plaques usinées du site */
export const chamferPath = (x: number, y: number, width: number, height: number, cut: number): string =>
    `M${n(x + cut)} ${n(y)}H${n(x + width)}V${n(y + height - cut)}L${n(x + width - cut)} ${n(y + height)}H${n(x)}V${n(y + cut)}Z`;

/** Une image SVG : ses définitions, ses styles, son dessin et les glyphes qu'elle emploie */
export class Sheet {
    readonly width: number;
    readonly height: number;
    private readonly label: string;
    private readonly glyphs = new Map<string, string>();
    private readonly defs: string[] = [];
    private readonly styles: string[] = [];
    private readonly body: string[] = [];
    private gradients = 0;

    constructor(width: number, height: number, label: string) {
        this.width = width;
        this.height = height;
        this.label = label;
    }

    def(...markup: string[]): this {
        this.defs.push(...markup);
        return this;
    }

    style(css: string): this {
        this.styles.push(css);
        return this;
    }

    add(...markup: string[]): this {
        this.body.push(...markup);
        return this;
    }

    measure(text: string, face: FaceName, size: number, tracking = 0): number {
        return measure(text, face, size, tracking);
    }

    /** Un texte d'une ligne, en tracés */
    text(text: string, options: TextOptions): string {
        const { x, y, face, size, fill, anchor = 'start', tracking = 0, opacity, className } = options;
        const shaped = shape(text, face, tracking);
        const scale = size / shaped.upem;
        const width = shaped.advance * scale;
        const origin = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;

        const uses = shaped.glyphs
            .map((glyph) => {
                const outline = glyphOutline(face, glyph.id);
                if (!outline) return '';
                const id = `${face}-${glyph.id}`;
                this.glyphs.set(id, outline);
                const dy = glyph.y === 0 ? '' : ` y="${n(glyph.y)}"`;
                return `<use href="#${id}" x="${n(glyph.x)}"${dy}/>`;
            })
            .join('');

        // Un glyphe se dessine dans le repère de sa police (ordonnées vers le haut) : un dégradé posé
        // sur le texte s'exprime dans ce repère.
        let paint: string;
        if (typeof fill === 'string') {
            paint = fill;
        } else {
            const id = `text-fill-${++this.gradients}`;
            const stops = fill.stops.map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`).join('');
            this.defs.push(
                `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n((y - fill.top) / scale)}" x2="0" y2="${n((y - fill.bottom) / scale)}">${stops}</linearGradient>`,
            );
            paint = `url(#${id})`;
        }

        const attributes = [
            `transform="translate(${n(origin)} ${n(y)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})"`,
            `fill="${paint}"`,
            opacity === undefined ? '' : `opacity="${n(opacity)}"`,
            className ? `class="${className}"` : '',
        ]
            .filter(Boolean)
            .join(' ');

        return `<g ${attributes}>${uses}</g>`;
    }

    /** Un texte coupé en lignes ; rend le dessin et la hauteur occupée */
    paragraph(text: string, options: ParagraphOptions): { markup: string; lines: number; height: number } {
        const { maxWidth, lineHeight, maxLines, ...textOptions } = options;
        const lines = wrap(text, options.face, options.size, maxWidth);
        if (maxLines !== undefined && lines.length > maxLines) {
            throw new Error(`« ${text} » demande ${lines.length} lignes, ${maxLines} prévues`);
        }
        const markup = lines
            .map((line, index) => this.text(line, { ...textOptions, y: options.y + index * lineHeight }))
            .join('');
        return { markup, lines: lines.length, height: lines.length * lineHeight };
    }

    render(): string {
        const glyphDefs = [...this.glyphs].map(([id, outline]) => `<path id="${id}" d="${outline}"/>`).join('');
        const css = this.styles.length > 0 ? `<style>${this.styles.join('')}</style>` : '';
        return [
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.width} ${this.height}" width="${this.width}" height="${this.height}" role="img" aria-label="${escapeXml(this.label)}">`,
            `<title>${escapeXml(this.label)}</title>`,
            `<defs>${glyphDefs}${this.defs.join('')}</defs>`,
            css,
            ...this.body,
            '</svg>',
        ].join('');
    }
}
