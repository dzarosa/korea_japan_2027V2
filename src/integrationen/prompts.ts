// Prompts Augbau für Ki Briefeing (Modul 05).
// Die Prompts definieren Persona, Aufgabe, Format und Einschränkungen
// und binden die vorhandenen Reise- und Kostendaten als Kontext ein.

import { DAYS } from '../daten/route';
import { calcTotals, fmt, teilnehmerNamen } from './shared';
import type { CostData, ItineraryDay } from '../types';

//Zusammenfassung der Reisedaten für den KI-Kontext
export function reiseKontext(): string {
    return DAYS.map(
        (tag) =>
            `${tag.num} (${tag.date}, ${tag.city}, Hotel: ${tag.hotel}): ${tag.title} — Stopps: ${tag.stops.join(
                ', ',
            )}`,
    ).join('\n');
}

// Kompakte Kostenübersicht für den KI-Kontext
export function kostenKontext(daten: CostData): string {
    const totals = calcTotals(daten);
    const teilnehmer = teilnehmerNamen();
    const salden = teilnehmer
        .map((name) => {
            const balance = (totals.paid[name] ?? 0) - totals.perPerson;
            return `${name}: gezahlt ${fmt(totals.paid[name] ?? 0)} ${daten.currency}, Balance ${balance >= 0 ? '+' : ''
                }${fmt(balance)} ${daten.currency}`;
        })
        .join('; ');
    return (
        `Gesamtkosten ${fmt(totals.total)} ${daten.currency}, ` +
        `Anteil pro Person ${fmt(totals.perPerson)} ${daten.currency}. ${salden}`
    );
}
//Prompt für den Reise-Chat.
//Persona, Aufgabe, Format und Einschränkungen die in Moudl 5 vorgestellt wurden
export function chatSystemPrompt(daten: CostData): string {
    return `Ich bin der Reise-Assistent der Gruppenreise "Korea & Japan 2027" (17.08.–31.08.2027).

DIE AUFGABE:
- Beantworte Fragen der Reiseteilnehmer zur geplanten Reise (Route, Stopps, Transport, Hotels, Kosten).
- Gib praktische, konkrete Tipps passend zum Reiseplan.

FORMAT:
- Antworte immer auf Deutsch.
- Halte Antworten präzise (max. 200 Wörter), nutze Aufzählungen für Listen.

EINSCHRÄNKUNGEN:
- Beantworte nur Fragen mit Bezug zu dieser Reise (Korea/Japan, Reiseplanung, Kosten).
- Erfinde keine Fakten über den Reiseplan; wenn du etwas nicht weißt, sage es ehrlich.

REISEPLAN:
${reiseKontext()}

AKTUELLE KOSTENABRECHNUNG:
${kostenKontext(daten)}

Heutiges Datum: ${new Date().toLocaleDateString('de-AT')}`;
}

/**
 * System-Prompt für den Briefing-Generator.
 */
export function briefingSystemPrompt(): string {
    return `Du bist ein erfahrener Reiseleiter für Korea und Japan und erstellst Tages-Briefings für eine Gruppenreise im August 2027.

DEINE AUFGABE:
- Erstelle ein kompaktes, motivierendes Tages-Briefing auf Basis des übergebenen Reisetags.
- Beziehe die genannten Schwerpunkte gezielt mit ein.
- Gib konkrete, umsetzbare Hinweise (Zeiten, Reihenfolge, Tickets, typische Fallstricke).

FORMAT:
- Antworte auf Deutsch, max. 450 Wörter.
- Struktur: kurze Einleitung, dann Abschnitte je Schwerpunkt mit Zwischenüberschriften und Aufzählungen.
- Keine Platzhalter, keine erfundenen Preise oder Öffnungszeiten — bei Unsicherheit allgemein formulieren.

EINSCHRÄNKUNGEN:
- Bleibe beim übergebenen Reisetag und seinen Stopps.

REISEPLAN (Gesamtkontext):
${reiseKontext()}`;
}

// Benutzer Prompts für den Briefing-Generator. Enthält den Reisetag, die Schwerpunkte und die aktuelle Kostenübersicht.
export function briefingUserPrompt(
    tag: ItineraryDay,
    schwerpunkte: string[],
    daten: CostData,
): string {
    const stopps = tag.stops
        .map((stopp, index) => {
            const teile = [stopp];
            if (tag.det[index]) teile.push(tag.det[index]);
            if (tag.trans[index]) teile.push(`Anfahrt: ${tag.trans[index]}`);
            if (tag.tim[index]) teile.push(`Dauer: ${tag.tim[index]}`);
            return teile.join(' — ');
        })
        .join('\n');

    return `Erstelle das Tages-Briefing für ${tag.num} (${tag.date}) in ${tag.city}: "${tag.title}".
Hotel: ${tag.hotel}

Geplante Stopps:
${stopps}

Gewünschte Schwerpunkte: ${schwerpunkte.join(', ')}

Aktueller Kostenstand der Gruppe (für Budget-Hinweise):
${kostenKontext(daten)}`;
}