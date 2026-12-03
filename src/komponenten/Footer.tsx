//Footer für die Webseite mit Reisedaten und Zusammenfassung der Reiseinformationen

import { useState } from 'react';
import { DAYS } from '../daten/route';
import type { TripSummary } from '../types';
//SUmmerie der Reisedaten berechnen: Anzahl der Tage, geplante Stationen und Routenabschnitte
function getTripSummary(): TripSummary {
    const stops = DAYS.reduce((total, day) => total + day.stops.length, 0);
    const cities = new Set(DAYS.map((day) => day.city)).size;
    return { days: DAYS.length, stops, cities };
}
//Reisedaten in lesbare Form bringen: "X Reisetage · Y geplante Stationen · Z Routenabschnitte"
function formatTripSummary(summary: TripSummary): string {
    return `${summary.days} Reisetage · ${summary.stops} geplante Stationen · ${summary.cities} Routenabschnitte`;
}
//Footer-Komponente mit Reisedaten und Zusammenfassung der Reiseinformationen
function Footer(): React.JSX.Element {
    const [sichtbar, setSichtbar] = useState<boolean>(false);
    return (
        <footer className="esa-footer">
            <p>Korea &amp; Japan 2027 - Reiseplan &amp; Reisekostenabrechnung</p>
            <button
                type="button"
                id="summary-toggle"
                aria-expanded={sichtbar}
                aria-controls="trip-summary"
                onClick={() => setSichtbar((vorher) => !vorher)}
            >
                {sichtbar ? 'Reiseübersicht ausblenden' : 'Reiseübersicht anzeigen'}
            </button>
            <output id="trip-summary" aria-live="polite" hidden={!sichtbar}>
                {sichtbar ? formatTripSummary(getTripSummary()) : ''}
            </output>
        </footer>
    );
}
export default Footer;