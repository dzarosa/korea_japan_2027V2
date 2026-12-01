// Open-Meteo-Anbindung für das aktuelle Wetter und eine Fünf-Tage-Vorschau.

export interface WetterTag {
    datum: string;
    min: number;
    max: number;
    code: number;
    regenWahrscheinlichkeit: number;
}

export interface WetterDaten {
    ort: string;
    aktuell: {
        temperatur: number;
        gefuehlt: number;
        wind: number;
        code: number;
    };
    tage: WetterTag[];
}

interface OpenMeteoAntwort {
    current?: {
        temperature_2m?: number;
        apparent_temperature?: number;
        weather_code?: number;
        wind_speed_10m?: number;
    };
    daily?: {
        time?: string[];
        weather_code?: number[];
        temperature_2m_min?: number[];
        temperature_2m_max?: number[];
        precipitation_probability_max?: Array<number | null>;
    };
    error?: boolean;
    reason?: string;
}

export interface WetterBeschreibung {
    icon: string;
    text: string;
}

const API_URL = 'https://api.open-meteo.com/v1/forecast';

function istZahl(wert: unknown): wert is number {
    return typeof wert === 'number' && Number.isFinite(wert);
}

function pruefeKoordinaten(lat: number, lng: number): void {
    if (!istZahl(lat) || lat < -90 || lat > 90 || !istZahl(lng) || lng < -180 || lng > 180) {
        throw new Error('Die Koordinaten für die Wetterabfrage sind ungültig.');
    }
}

export async function ladeWetter(
    ort: string,
    lat: number,
    lng: number,
    signal?: AbortSignal,
): Promise<WetterDaten> {
    pruefeKoordinaten(lat, lng);

    const parameter = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lng),
        current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        timezone: 'auto',
        forecast_days: '5',
    });
    const antwort = await fetch(`${API_URL}?${parameter.toString()}`, { signal });

    if (!antwort.ok) {
        throw new Error(`Open-Meteo antwortet mit Status ${antwort.status}.`);
    }

    const daten = (await antwort.json()) as OpenMeteoAntwort;
    if (daten.error) {
        throw new Error(daten.reason ?? 'Open-Meteo konnte die Anfrage nicht verarbeiten.');
    }

    const aktuell = daten.current;
    const taeglich = daten.daily;
    if (
        !aktuell ||
        !istZahl(aktuell.temperature_2m) ||
        !istZahl(aktuell.apparent_temperature) ||
        !istZahl(aktuell.weather_code) ||
        !istZahl(aktuell.wind_speed_10m) ||
        !taeglich?.time ||
        !taeglich.weather_code ||
        !taeglich.temperature_2m_min ||
        !taeglich.temperature_2m_max ||
        !taeglich.precipitation_probability_max
    ) {
        throw new Error('Open-Meteo hat unvollständige Wetterdaten geliefert.');
    }

    const tage = taeglich.time.slice(0, 5).map((datum, index): WetterTag => {
        const code = taeglich.weather_code?.[index];
        const min = taeglich.temperature_2m_min?.[index];
        const max = taeglich.temperature_2m_max?.[index];
        const regen = taeglich.precipitation_probability_max?.[index];

        if (!istZahl(code) || !istZahl(min) || !istZahl(max)) {
            throw new Error('Open-Meteo hat unvollständige Tagesdaten geliefert.');
        }

        return {
            datum,
            code,
            min,
            max,
            regenWahrscheinlichkeit: istZahl(regen) ? Math.round(regen) : 0,
        };
    });

    if (tage.length === 0) {
        throw new Error('Open-Meteo hat keine Vorhersage geliefert.');
    }

    return {
        ort,
        aktuell: {
            temperatur: aktuell.temperature_2m,
            gefuehlt: aktuell.apparent_temperature,
            wind: aktuell.wind_speed_10m,
            code: aktuell.weather_code,
        },
        tage,
    };
}

export function wetterBeschreibung(code: number): WetterBeschreibung {
    if (code === 0) return { icon: '☀️', text: 'Klar' };
    if (code === 1) return { icon: '🌤️', text: 'Überwiegend klar' };
    if (code === 2) return { icon: '⛅', text: 'Teilweise bewölkt' };
    if (code === 3) return { icon: '☁️', text: 'Bewölkt' };
    if (code === 45 || code === 48) return { icon: '🌫️', text: 'Nebel' };
    if (code >= 51 && code <= 57) return { icon: '🌦️', text: 'Nieselregen' };
    if (code >= 61 && code <= 67) return { icon: '🌧️', text: 'Regen' };
    if (code >= 71 && code <= 77) return { icon: '🌨️', text: 'Schnee' };
    if (code >= 80 && code <= 82) return { icon: '🌦️', text: 'Regenschauer' };
    if (code === 85 || code === 86) return { icon: '🌨️', text: 'Schneeschauer' };
    if (code >= 95) return { icon: '⛈️', text: 'Gewitter' };
    return { icon: '🌡️', text: 'Unbekannte Wetterlage' };
}

export function wetterDatumLabel(datum: string): string {
    const teile = datum.split('-').map(Number);
    if (teile.length !== 3 || teile.some((teil) => !Number.isInteger(teil))) return datum;

    const [jahr, monat, tag] = teile;
    const wert = new Date(Date.UTC(jahr, monat - 1, tag));
    if (Number.isNaN(wert.getTime())) return datum;

    return new Intl.DateTimeFormat('de-DE', {
        weekday: 'short',
        day: '2-digit',
        month: '2-digit',
        timeZone: 'UTC',
    }).format(wert);
}
