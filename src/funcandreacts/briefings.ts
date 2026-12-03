// Briefing-Generator (Modul 05) - React für gespeicherte Briefings
import { useCallback, useState } from 'react';
import { BRIEFING_KEY, readJSON } from '../integrationen/shared';
import type { GespeichertesBriefing } from '../typen/ki';
// Fucandreacts-Hook zum Verwalten von gespeicherten Briefings im Local Storage
interface UseBriefingsErgebnis {
    briefings: GespeichertesBriefing[];
    speichern: (briefing: Omit<GespeichertesBriefing, 'id' | 'erstelltAm'>) => void;
    loeschen: (id: string) => void;
}
// Lädt gespeicherte Briefings aus dem Local Storage
function laden(): GespeichertesBriefing[] {
    const wert = readJSON<unknown>(BRIEFING_KEY, []);
    return Array.isArray(wert) ? (wert as GespeichertesBriefing[]) : [];
}
// React-Hook zum Verwalten von gespeicherten Briefings im Local Storage
export function useBriefings(): UseBriefingsErgebnis {
    const [briefings, setBriefings] = useState<GespeichertesBriefing[]>(laden);

    const speichern = useCallback(
        (briefing: Omit<GespeichertesBriefing, 'id' | 'erstelltAm'>): void => {
            setBriefings((vorher) => {
                const neu: GespeichertesBriefing = {
                    ...briefing,
                    id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                    erstelltAm: Date.now(),
                };
                // Neue Briefings werden am Anfang der Liste eingefügt, ältere werden entfernt, um die maximale Anzahl zu begrenzen
                const naechste = [neu, ...vorher].slice(0, 20);
                localStorage.setItem(BRIEFING_KEY, JSON.stringify(naechste));
                return naechste;
            });
        },
        [],
    );
    // Löscht ein gespeichertes Briefing anhand seiner ID
    const loeschen = useCallback((id: string): void => {
        setBriefings((vorher) => {
            const naechste = vorher.filter((briefing) => briefing.id !== id);
            localStorage.setItem(BRIEFING_KEY, JSON.stringify(naechste));
            return naechste;
        });
    }, []);
    return { briefings, speichern, loeschen };
}
