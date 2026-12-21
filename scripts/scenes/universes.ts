import { COPY, type Locale } from '../content.ts';
import { REDUCED_MOTION } from '../lib/matter.ts';
import { UNIVERSES, type UniverseId, type UniverseTokens } from '../lib/palette.ts';
import { seeded } from '../lib/random.ts';
import { chamferPath, n, Sheet } from '../lib/sheet.ts';

const WIDTH = 432;
const HEIGHT = 264;
const PAD = 22;
const CUT = 18;

// Le champ d'Andromède, tel que la plateforme le rend après l'avoir reconnu : la galaxie,
// ses deux compagnes, et les coordonnées du centre.
const FIELD = {
    galaxy: { x: 292, y: 84, rx: 74, ry: 21, tilt: -34 },
    companions: [
        { name: 'M 32', x: 303, y: 108, r: 4.5, label: [338, 140] },
        { name: 'M 110', x: 236, y: 64, r: 6.5, label: [150, 62] },
    ],
} as const;

const astroScene = (sheet: Sheet, tokens: UniverseTokens, coordinates: string): string => {
    const random = seeded(4242);
    const { galaxy } = FIELD;

    sheet.def(
        `<radialGradient id="core"><stop offset="0" stop-color="#fff8ec"/><stop offset=".18" stop-color="${tokens.traceHot}" stop-opacity=".85"/><stop offset=".55" stop-color="#8d86c9" stop-opacity=".32"/><stop offset="1" stop-color="#5a62b0" stop-opacity="0"/></radialGradient>`,
        `<radialGradient id="mist"><stop offset="0" stop-color="#3a4290" stop-opacity=".5"/><stop offset="1" stop-color="#3a4290" stop-opacity="0"/></radialGradient>`,
        `<linearGradient id="scan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${tokens.trace}" stop-opacity="0"/><stop offset="1" stop-color="${tokens.trace}" stop-opacity=".22"/></linearGradient>`,
        `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>`,
    );
    sheet.style(
        [
            '@keyframes scan{0%{transform:translateX(-90px)}55%,100%{transform:translateX(450px)}}',
            '@keyframes found-a{0%,24%{opacity:0}32%,90%{opacity:1}100%{opacity:0}}',
            '@keyframes found-b{0%,34%{opacity:0}42%,90%{opacity:1}100%{opacity:0}}',
            '@keyframes found-c{0%,44%{opacity:0}52%,90%{opacity:1}100%{opacity:0}}',
            '@keyframes found-d{0%,56%{opacity:0}64%,90%{opacity:1}100%{opacity:0}}',
            '@keyframes twinkle{0%,100%{opacity:1}50%{opacity:.25}}',
            '.scan{animation:scan 11s linear infinite}',
            '.found{animation-duration:11s;animation-timing-function:ease-out;animation-iteration-count:infinite}',
            '.twinkle{animation:twinkle 4s ease-in-out infinite}',
        ].join(''),
    );

    const stars = Array.from({ length: 120 }, (_, index) => {
        const x = random() * WIDTH;
        const y = random() * HEIGHT;
        const magnitude = random() ** 3;
        const r = 0.35 + magnitude * 1.25;
        const tint = random() > 0.8 ? tokens.traceHot : tokens.ink;
        const twinkle = index % 9 === 0 ? ` class="twinkle" style="animation-delay:${n(random() * 4)}s"` : '';
        return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${tint}" opacity="${n(0.3 + magnitude * 0.7)}"${twinkle}/>`;
    }).join('');

    const rotate = `rotate(${galaxy.tilt} ${galaxy.x} ${galaxy.y})`;
    const nebula = [
        `<ellipse cx="${galaxy.x}" cy="${galaxy.y}" rx="${galaxy.rx * 1.5}" ry="${galaxy.ry * 2.1}" fill="url(#mist)" transform="${rotate}"/>`,
        `<ellipse cx="${galaxy.x}" cy="${galaxy.y}" rx="${galaxy.rx}" ry="${galaxy.ry}" fill="url(#core)" transform="${rotate}" filter="url(#soft)"/>`,
        ...FIELD.companions.map(
            (companion) =>
                `<circle cx="${companion.x}" cy="${companion.y}" r="${companion.r}" fill="${tokens.traceHot}" opacity=".7" filter="url(#soft)"/>`,
        ),
    ].join('');

    const mark = (name: string, at: readonly [number, number], anchor: readonly [number, number], step: string): string => {
        const right = anchor[0] > at[0];
        const elbow = anchor[0] + (right ? -10 : 10);
        return [
            `<g class="found" style="animation-name:found-${step}">`,
            `<path d="M${at[0]} ${at[1]}L${elbow} ${anchor[1]}H${anchor[0]}" fill="none" stroke="${tokens.trace}" stroke-width="1"/>`,
            sheet.text(name, { x: anchor[0] + (right ? 6 : -6), y: anchor[1] + 3.5, face: 'mono', size: 10, fill: tokens.traceHot, anchor: right ? 'start' : 'end', tracking: 0.04 }),
            '</g>',
        ].join('');
    };

    const solved = [
        `<g class="found" style="animation-name:found-a"><ellipse cx="${galaxy.x}" cy="${galaxy.y}" rx="${galaxy.rx + 12}" ry="${galaxy.ry + 9}" fill="none" stroke="${tokens.trace}" stroke-width="1" stroke-dasharray="3 4" transform="${rotate}"/></g>`,
        mark('M 31', [galaxy.x + 62, galaxy.y - 52], [388, 24], 'a'),
        ...FIELD.companions.flatMap((companion, index) => {
            const step = index === 0 ? 'b' : 'c';
            return [
                `<g class="found" style="animation-name:found-${step}"><circle cx="${companion.x}" cy="${companion.y}" r="${companion.r + 5}" fill="none" stroke="${tokens.trace}" stroke-width="1"/></g>`,
                mark(companion.name, [companion.x + (companion.label[0] > companion.x ? companion.r + 5 : -companion.r - 5), companion.y], companion.label, step),
            ];
        }),
        `<g class="found" style="animation-name:found-d">${sheet.text(coordinates, { x: PAD + 22, y: 31, face: 'mono', size: 9.2, fill: tokens.ink3, tracking: 0.04 })}</g>`,
    ].join('');

    return [
        stars,
        nebula,
        `<rect class="scan" x="0" y="0" width="90" height="${HEIGHT}" fill="url(#scan)" transform="translate(-90 0)"/>`,
        `<path class="scan" d="M90 0V${HEIGHT}" stroke="${tokens.trace}" stroke-width="1" opacity=".7" transform="translate(-90 0)"/>`,
        solved,
    ].join('');
};

const wave = (y: number, amplitude: number, period: number): string => {
    let d = `M${-period} ${y}`;
    for (let x = -period; x < WIDTH + period; x += period) {
        d += `q${n(period / 4)} ${n(-amplitude)} ${n(period / 2)} 0t${n(period / 2)} 0`;
    }
    return d;
};

const pecheScene = (sheet: Sheet, tokens: UniverseTokens): string => {
    const horizon = 92;
    const float = { x: 318, y: 134 };

    sheet.def(
        `<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tokens.ground2}"/><stop offset=".62" stop-color="${tokens.plateHi}"/><stop offset="1" stop-color="#2f6f66"/></linearGradient>`,
        `<radialGradient id="sun" cx="150" cy="${horizon}" r="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${tokens.traceHot}" stop-opacity=".6"/><stop offset=".35" stop-color="${tokens.trace}" stop-opacity=".22"/><stop offset="1" stop-color="${tokens.trace}" stop-opacity="0"/></radialGradient>`,
        `<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17494b"/><stop offset=".35" stop-color="${tokens.plate}"/><stop offset="1" stop-color="${tokens.ground}"/></linearGradient>`,
        `<linearGradient id="glint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tokens.traceHot}" stop-opacity=".5"/><stop offset="1" stop-color="${tokens.traceHot}" stop-opacity="0"/></linearGradient>`,
        `<filter id="haze" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>`,
        `<clipPath id="below"><rect y="${horizon}" width="${WIDTH}" height="${HEIGHT - horizon}"/></clipPath>`,
    );
    sheet.style(
        [
            '@keyframes drift{to{transform:translateX(var(--shift))}}',
            '@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}',
            '@keyframes ring{0%{transform:scale(.25);opacity:.9}100%{transform:scale(1);opacity:0}}',
            '.drift{animation:drift var(--time) linear infinite}',
            '.bob{animation:bob 3.4s ease-in-out infinite}',
            `.ring{transform-origin:${float.x}px ${float.y + 9}px;animation:ring 4.2s ease-out infinite}`,
        ].join(''),
    );

    const waves = [
        { y: horizon + 12, amplitude: 1.2, period: 44, time: 16, opacity: 0.35 },
        { y: horizon + 30, amplitude: 1.8, period: 62, time: 13, opacity: 0.4 },
        { y: horizon + 54, amplitude: 2.4, period: 84, time: 11, opacity: 0.34 },
        { y: horizon + 84, amplitude: 3, period: 112, time: 9, opacity: 0.26 },
        { y: horizon + 120, amplitude: 3.6, period: 140, time: 8, opacity: 0.2 },
    ]
        .map(
            (line) =>
                `<path class="drift" d="${wave(line.y, line.amplitude, line.period)}" fill="none" stroke="${tokens.traceInk}" stroke-width="1" opacity="${line.opacity}" style="--shift:${line.period}px;--time:${line.time}s"/>`,
        )
        .join('');

    // La rive d'en face : une ligne d'arbres dans la brume
    const random = seeded(77);
    let bank = `M0 ${horizon}`;
    for (let x = 0; x <= WIDTH; x += 9) {
        const rise = 5 + random() * 9 + (x > 250 ? 6 * Math.sin((x - 250) / 40) ** 2 : 0);
        bank += `L${x} ${n(horizon - rise)}`;
    }
    bank += `L${WIDTH} ${horizon}Z`;

    const rig = [
        `<path d="M${WIDTH} 6Q${float.x + 60} ${float.y - 70} ${float.x} ${float.y - 13}" fill="none" stroke="${tokens.ink2}" stroke-width=".8" opacity=".55"/>`,
        `<g clip-path="url(#below)"><ellipse class="ring" cx="${float.x}" cy="${float.y + 9}" rx="44" ry="8" fill="none" stroke="${tokens.traceHot}" stroke-width="1"/><ellipse class="ring" cx="${float.x}" cy="${float.y + 9}" rx="44" ry="8" fill="none" stroke="${tokens.traceHot}" stroke-width="1" style="animation-delay:2.1s"/></g>`,
        '<g class="bob">',
        `<path d="M${float.x} ${float.y - 13}V${float.y - 4}" stroke="${tokens.ink}" stroke-width="1.2"/>`,
        `<path d="M${float.x - 4.5} ${float.y + 2}a4.5 6.5 0 0 1 9 0z" fill="#ff7a4a"/>`,
        `<path d="M${float.x - 4.5} ${float.y + 2}a4.5 7.5 0 0 0 9 0z" fill="${tokens.ink}"/>`,
        '</g>',
    ].join('');

    return [
        `<rect width="${WIDTH}" height="${horizon}" fill="url(#dawn)"/>`,
        `<rect width="${WIDTH}" height="${horizon}" fill="url(#sun)"/>`,
        `<rect y="${horizon}" width="${WIDTH}" height="${HEIGHT - horizon}" fill="url(#water)"/>`,
        `<path d="M132 ${horizon}h36l40 ${HEIGHT - horizon}h-116z" fill="url(#glint)" opacity=".2" filter="url(#haze)"/>`,
        `<path d="${bank}" fill="${tokens.ground2}" opacity=".92"/>`,
        waves,
        rig,
    ].join('');
};

/** La carte d'un univers : une scène vivante, puis son nom et ce qu'on y fait */
export const universeCard = (id: UniverseId, locale: Locale): string => {
    const tokens = UNIVERSES[id];
    const card = COPY[locale].universes[id];
    const sheet = new Sheet(WIDTH, HEIGHT, `${card.name} : ${card.text}`);
    const outline = chamferPath(0.5, 0.5, WIDTH - 1, HEIGHT - 1, CUT);

    sheet.def(
        `<clipPath id="card"><path d="${outline}"/></clipPath>`,
        `<linearGradient id="night" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tokens.plate}"/><stop offset=".6" stop-color="${tokens.ground}"/></linearGradient>`,
        `<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tokens.ground}" stop-opacity="0"/><stop offset=".7" stop-color="${tokens.ground}" stop-opacity=".88"/></linearGradient>`,
        `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.4 -.35"/></filter>`,
    );
    sheet.style('@keyframes beat{0%,100%{opacity:.5}50%{opacity:1}}.beat{animation:beat 3.2s ease-in-out infinite}');

    const scene = id === 'astro' ? astroScene(sheet, tokens, COPY[locale].field) : pecheScene(sheet, tokens);
    sheet.style(REDUCED_MOTION);

    const text = sheet.paragraph(card.text, {
        x: PAD,
        y: HEIGHT - 42,
        face: 'text',
        size: 12.8,
        fill: tokens.ink2,
        maxWidth: 300,
        lineHeight: 18,
        maxLines: 2,
    });

    sheet.add(
        '<g clip-path="url(#card)">',
        `<rect width="${WIDTH}" height="${HEIGHT}" fill="url(#night)"/>`,
        scene,
        `<rect y="${HEIGHT - 150}" width="${WIDTH}" height="150" fill="url(#foot)"/>`,
        `<rect width="${WIDTH}" height="${HEIGHT}" filter="url(#grain)" opacity=".05"/>`,
        '</g>',
        `<rect x="${PAD}" y="${HEIGHT - 105}" width="6" height="6" fill="${tokens.trace}" class="beat"/>`,
        sheet.text(card.label.toUpperCase(), { x: PAD + 15, y: HEIGHT - 98, face: 'mono', size: 9.6, fill: tokens.traceInk, tracking: 0.14 }),
        sheet.text(card.name, { x: PAD - 1, y: HEIGHT - 62, face: 'display', size: 30, fill: tokens.ink, tracking: -0.03 }),
        text.markup,
        `<path d="${outline}" fill="none" stroke="${tokens.lineStrong}" stroke-width="1"/>`,
        `<path d="M0.5 ${CUT + 26}V${CUT + 0.5}L${CUT + 0.5} 0.5H${CUT + 26}" fill="none" stroke="${tokens.trace}" stroke-width="1.5"/>`,
        `<path d="M${WIDTH - 0.5} ${HEIGHT - CUT - 26}V${HEIGHT - CUT - 0.5}L${WIDTH - CUT - 0.5} ${HEIGHT - 0.5}H${WIDTH - CUT - 26}" fill="none" stroke="${tokens.trace}" stroke-width="1.5"/>`,
    );
    return sheet.render();
};
