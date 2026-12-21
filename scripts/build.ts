import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COPY, GITHUB_LOGIN, LOCALES, OBSERVER, WORLDS } from './content.ts';
import { nightOf } from './lib/almanac.ts';
import { loadContributions } from './lib/github.ts';
import { THEMES } from './lib/palette.ts';
import { bench } from './scenes/bench.ts';
import { button } from './scenes/button.ts';
import { hero } from './scenes/hero.ts';
import { partner } from './scenes/partner.ts';
import { siteLink } from './scenes/siteLink.ts';
import { sky } from './scenes/sky.ts';
import { universeCard } from './scenes/universes.ts';
import { worldCard } from './scenes/worlds.ts';

// Fabrique les images du README dans assets/. Les textes y sont des tracés : aucune police,
// aucun service tiers, rien à charger au moment où la page s'affiche.
//
//   node scripts/build.ts            relève les contributions (GITHUB_TOKEN) puis dessine
//   node scripts/build.ts --offline  dessine à partir du dernier relevé (data/contributions.json)

const ASSETS = fileURLToPath(new URL('../assets/', import.meta.url));

const write = (name: string, svg: string): void => {
    writeFileSync(`${ASSETS}${name}`, svg);
    console.log(`${name.padEnd(30)} ${(svg.length / 1024).toFixed(1).padStart(7)} Ko`);
};

mkdirSync(`${ASSETS}en`, { recursive: true });

const offline = process.argv.includes('--offline');
const now = Date.now();
const year = await loadContributions(GITHUB_LOGIN, offline ? undefined : process.env.GITHUB_TOKEN);
const night = nightOf(now, OBSERVER);

// Le français à la racine d'assets/, l'anglais dans assets/en/
for (const locale of LOCALES) {
    const folder = locale === 'fr' ? '' : `${locale}/`;

    for (const theme of THEMES) {
        write(`${folder}hero-${theme}.svg`, hero(theme, locale));
        write(`${folder}sky-${theme}.svg`, sky(theme, locale, year, night, now));
        write(`${folder}bench-${theme}.svg`, bench(theme, locale));
        write(`${folder}partner-${theme}.svg`, partner(theme, locale));
    }
    for (const world of WORLDS) {
        write(`${folder}world-${world.id}.svg`, worldCard(world, locale));
    }
    write(`${folder}universe-astro.svg`, universeCard('astro', locale));
    write(`${folder}universe-peche.svg`, universeCard('peche', locale));
    write(`${folder}button-write.svg`, button(COPY[locale].write, 'fire', 'dark'));
}

for (const theme of THEMES) {
    write(`site-link-${theme}.svg`, siteLink('codecrafted.fr', theme));
    write(`button-site-${theme}.svg`, button('codecrafted.fr', 'ghost', theme));
    write(`button-linkedin-${theme}.svg`, button('LinkedIn', 'ghost', theme));
}
