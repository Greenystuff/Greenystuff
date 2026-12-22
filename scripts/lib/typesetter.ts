import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as hb from 'harfbuzzjs';

// Les polices de codecrafted.fr, sous licence SIL OFL 1.1. Une image de README ne charge aucune
// police : chaque texte est composé ici (crénage compris) puis posé en tracés.
const FACES = {
    display: { file: 'BricolageGrotesque.ttf', variations: { wght: 700, opsz: 96 } },
    displaySoft: { file: 'BricolageGrotesque.ttf', variations: { wght: 500, opsz: 48 } },
    text: { file: 'InstrumentSans.ttf', variations: { wght: 400 } },
    textStrong: { file: 'InstrumentSans.ttf', variations: { wght: 600 } },
    mono: { file: 'JetBrainsMono.ttf', variations: { wght: 500 } },
    spacy: { file: 'Exo2.ttf', variations: { wght: 700 } },
    salaunes: { file: 'Besley.ttf', variations: { wght: 800 } },
} as const satisfies Record<string, { file: string; variations: Record<string, number> }>;

export type FaceName = keyof typeof FACES;

interface LoadedFace {
    font: hb.Font;
    upem: number;
}

export interface ShapedGlyph {
    id: number;
    x: number;
    y: number;
}

export interface ShapedText {
    glyphs: ShapedGlyph[];
    /** Chasse totale, en unités de la police */
    advance: number;
    upem: number;
}

const loaded = new Map<FaceName, LoadedFace>();
const outlines = new Map<string, string>();

const loadFace = (name: FaceName): LoadedFace => {
    const known = loaded.get(name);
    if (known) return known;

    const spec = FACES[name];
    const data = readFileSync(fileURLToPath(new URL(`../../fonts/${spec.file}`, import.meta.url)));
    const face = new hb.Face(new hb.Blob(new Uint8Array(data)));
    const font = new hb.Font(face);
    font.setVariations(Object.entries(spec.variations).map(([tag, value]) => new hb.Variation(tag, value)));

    const entry = { font, upem: face.upem };
    loaded.set(name, entry);
    return entry;
};

// Les espaces insécables se composent comme des espaces : seule la coupe des lignes les distingue
const NO_BREAK_SPACES = /[\u00a0\u202f]/g;

/** Compose un texte : glyphes et positions, en unités de la police */
export const shape = (text: string, faceName: FaceName, tracking = 0): ShapedText => {
    const { font, upem } = loadFace(faceName);
    const buffer = new hb.Buffer();
    buffer.addText(text.replace(NO_BREAK_SPACES, ' '));
    buffer.guessSegmentProperties();
    hb.shape(font, buffer);

    const infos = buffer.getGlyphInfos();
    const positions = buffer.getGlyphPositions();
    const glyphs: ShapedGlyph[] = [];
    let cursor = 0;

    infos.forEach((info, index) => {
        const position = positions[index];
        if (!position) return;
        if (info.codepoint === 0) {
            throw new Error(`Glyphe absent de la police « ${faceName} » dans « ${text} » (caractère ${info.cluster})`);
        }
        glyphs.push({ id: info.codepoint, x: cursor + position.xOffset, y: position.yOffset });
        cursor += position.xAdvance + tracking * upem;
    });

    // L'interlettrage ne s'ajoute pas après le dernier glyphe
    return { glyphs, advance: glyphs.length > 0 ? cursor - tracking * upem : 0, upem };
};

/** Largeur d'un texte composé, en unités du dessin */
export const measure = (text: string, faceName: FaceName, size: number, tracking = 0): number => {
    const shaped = shape(text, faceName, tracking);
    return (shaped.advance * size) / shaped.upem;
};

/** Tracé d'un glyphe en unités de la police (axe des ordonnées vers le haut), vide pour une espace */
export const glyphOutline = (faceName: FaceName, glyphId: number): string => {
    const key = `${faceName}:${glyphId}`;
    const known = outlines.get(key);
    if (known !== undefined) return known;

    const path = loadFace(faceName)
        .font.glyphToPath(glyphId)
        .replace(/-?\d+\.\d+/g, (value) => String(Math.round(Number(value))));
    outlines.set(key, path);
    return path;
};

/** Coupe un texte en lignes qui tiennent dans une largeur, sans jamais couper sur une espace insécable */
export const wrap = (text: string, faceName: FaceName, size: number, maxWidth: number): string[] => {
    const lines: string[] = [];
    let line = '';

    for (const word of text.split(' ')) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && measure(candidate, faceName, size) > maxWidth) {
            lines.push(line);
            line = word;
        } else {
            line = candidate;
        }
    }
    if (line) lines.push(line);
    return lines;
};
