// Éphémérides à basse précision (formules de l'Astronomical Almanac) : la Lune au degré près,
// le Soleil à la minute près. Assez pour dire le ciel d'un soir.

const RAD = Math.PI / 180;
const DAY = 86_400_000;
const J2000 = Date.UTC(2000, 0, 1, 12);

const sin = (degrees: number): number => Math.sin(degrees * RAD);
const cos = (degrees: number): number => Math.cos(degrees * RAD);
const turn = (degrees: number): number => ((degrees % 360) + 360) % 360;

/** Jours écoulés depuis J2000.0 */
const daysSinceJ2000 = (instant: number): number => (instant - J2000) / DAY;

const sunLongitude = (days: number): number => {
    const anomaly = 357.528 + 0.9856003 * days;
    return turn(280.46 + 0.9856474 * days + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly));
};

/** Hauteur du Soleil sur l'horizon, en degrés */
export const sunAltitude = (instant: number, latitude: number, longitude: number): number => {
    const days = daysSinceJ2000(instant);
    const lambda = sunLongitude(days);
    const obliquity = 23.439 - 0.0000004 * days;
    const rightAscension = Math.atan2(cos(obliquity) * sin(lambda), cos(lambda)) / RAD;
    const declination = Math.asin(sin(obliquity) * sin(lambda)) / RAD;
    const siderealTime = turn(280.46061837 + 360.98564736629 * days + longitude);
    const hourAngle = siderealTime - rightAscension;
    return Math.asin(sin(latitude) * sin(declination) + cos(latitude) * cos(declination) * cos(hourAngle)) / RAD;
};

export type MoonPhase =
    | 'new'
    | 'waxingCrescent'
    | 'firstQuarter'
    | 'waxingGibbous'
    | 'full'
    | 'waningGibbous'
    | 'lastQuarter'
    | 'waningCrescent';

export interface Moon {
    /** Part éclairée du disque, de 0 à 1 */
    illumination: number;
    waxing: boolean;
    phase: MoonPhase;
}

export const moonAt = (instant: number): Moon => {
    const days = daysSinceJ2000(instant);
    const centuries = days / 36525;
    const longitude =
        218.32 +
        481267.881 * centuries +
        6.29 * sin(135.0 + 477198.87 * centuries) -
        1.27 * sin(259.3 - 413335.36 * centuries) +
        0.66 * sin(235.7 + 890534.22 * centuries) +
        0.21 * sin(269.9 + 954397.74 * centuries) -
        0.19 * sin(357.5 + 35999.05 * centuries) -
        0.11 * sin(186.5 + 966404.03 * centuries);
    const latitude =
        5.13 * sin(93.3 + 483202.02 * centuries) +
        0.28 * sin(228.2 + 960400.89 * centuries) -
        0.28 * sin(318.3 + 6003.15 * centuries) -
        0.17 * sin(217.6 - 407332.21 * centuries);

    const apart = turn(longitude - sunLongitude(days));
    const illumination = (1 - cos(latitude) * cos(apart)) / 2;
    const waxing = apart < 180;

    let phase: MoonPhase;
    if (illumination < 0.03) phase = 'new';
    else if (illumination > 0.97) phase = 'full';
    else if (Math.abs(illumination - 0.5) < 0.06) phase = waxing ? 'firstQuarter' : 'lastQuarter';
    else if (illumination < 0.5) phase = waxing ? 'waxingCrescent' : 'waningCrescent';
    else phase = waxing ? 'waxingGibbous' : 'waningGibbous';

    return { illumination, waxing, phase };
};

export interface Night {
    /** Milieu de la nuit, en heure locale : minuit du lieu */
    midnight: number;
    /** Début et fin de la nuit noire (Soleil à plus de 18° sous l'horizon), absents s'il n'y en a pas */
    dusk: number | null;
    dawn: number | null;
    moon: Moon;
}

const localParts = (instant: number, timeZone: string): { year: number; month: number; day: number; hour: number; minute: number } => {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
    }).formatToParts(instant);
    const read = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find((part) => part.type === type)?.value ?? 0);
    return { year: read('year'), month: read('month'), day: read('day'), hour: read('hour'), minute: read('minute') };
};

/** L'instant où il est midi, ce jour-là, à l'heure du lieu */
const localNoon = (instant: number, timeZone: string): number => {
    const { year, month, day } = localParts(instant, timeZone);
    const guess = Date.UTC(year, month - 1, day, 12);
    const shown = localParts(guess, timeZone);
    return guess - ((shown.hour - 12) * 60 + shown.minute) * 60_000;
};

/** La nuit qui vient (ou qui est en cours) : de midi à midi, à l'heure du lieu */
export const nightOf = (instant: number, place: { latitude: number; longitude: number; timeZone: string }): Night => {
    const noon = localNoon(instant, place.timeZone);
    const start = instant < noon ? noon - DAY : noon;
    let dusk: number | null = null;
    let dawn: number | null = null;
    let previous = sunAltitude(start, place.latitude, place.longitude);

    for (let minute = 1; minute <= 1440; minute += 1) {
        const at = start + minute * 60_000;
        const altitude = sunAltitude(at, place.latitude, place.longitude);
        if (previous > -18 && altitude <= -18 && dusk === null) dusk = at;
        if (previous <= -18 && altitude > -18 && dusk !== null) dawn = at;
        previous = altitude;
    }

    const midnight = start + DAY / 2;
    return { midnight, dusk, dawn, moon: moonAt(midnight) };
};

/** L'heure qu'il est, à cet instant, à la pendule du lieu */
export const localClock = (instant: number, timeZone: string): { hour: number; minute: number } => {
    const { hour, minute } = localParts(instant, timeZone);
    return { hour, minute };
};
