// Karten-Kontext: macht die Leaflet-Kartenaktionen (flyTo, zentrieren)
// für Komponenten außerhalb der Karte verfügbar.

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
export interface KartenAktionen {
    flyTo: (lat: number, lng: number, zoom: number) => void;
    zentrieren: () => void;
}
interface KartenKontextWert {
    aktionen: KartenAktionen | null;
    registriere: (aktionen: KartenAktionen) => void;
}
const KartenKontext = createContext<KartenKontextWert | null>(null);

interface KartenProviderProps {
    children: ReactNode;
}
export function KartenProvider({ children }: KartenProviderProps): React.JSX.Element {
    const [aktionen, setAktionen] = useState<KartenAktionen | null>(null);

    const registriere = useCallback((neu: KartenAktionen): void => {
        setAktionen(neu);
    }, []);

    const wert = useMemo<KartenKontextWert>(() => ({ aktionen, registriere }), [aktionen, registriere]);

    return <KartenKontext.Provider value={wert}>{children}</KartenKontext.Provider>;
}
// Zugriff auf die Kartenaktionen
export function useKarten(): KartenKontextWert {
    const kontext = useContext(KartenKontext);
    if (!kontext) throw new Error('useKarten muss innerhalb des KartenProviders verwendet werden.');
    return kontext;
}