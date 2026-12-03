// Besucht-Kontext: verwaltet die als „besucht" markierten Orte
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { getVisitedData, saveVisitedData } from '../integrationen/shared';
import type { VisitedData } from '../types';
interface BesuchtKontextWert {
    besucht: VisitedData;
    istBesucht: (ort: string) => boolean;
    besuchtUmschalten: (ort: string) => void;
}
const BesuchtKontext = createContext<BesuchtKontextWert | null>(null);
interface BesuchtProviderProps {
    children: ReactNode;
}
export function BesuchtProvider({ children }: BesuchtProviderProps): React.JSX.Element {
    const [besucht, setBesucht] = useState<VisitedData>(() => getVisitedData());

    const besuchtUmschalten = useCallback((ort: string): void => {
        setBesucht((vorher) => {
            const naechste = { ...vorher, [ort]: !vorher[ort] };
            saveVisitedData(naechste);
            return naechste;
        });
    }, []);

    const wert = useMemo<BesuchtKontextWert>(
        () => ({
            besucht,
            istBesucht: (ort: string): boolean => besucht[ort] === true,
            besuchtUmschalten,
        }),
        [besucht, besuchtUmschalten],
    );
    return <BesuchtKontext.Provider value={wert}>{children}</BesuchtKontext.Provider>;
}
//Besucht-Kontext-Hook: ermöglicht den Zugriff auf den Kontextwert innerhalb von Komponenten
export function useBesucht(): BesuchtKontextWert {
    const kontext = useContext(BesuchtKontext);
    if (!kontext) throw new Error('useBesucht muss innerhalb des BesuchtProviders verwendet werden.');
    return kontext;
}