// Sitzungs-Kontext: verwaltet die Anmeldung komponentenübergreifend (Modul 04).
// Nutzt die bestehende Sitzungsverwaltung aus dem Speicher-Dienst und wird keine zusätzliche Persistenz benötigt, da die Sitzung bereits im lokalen Speicher gespeichert wird.

import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { clearSession, getSession, pruefeLogin, setSession } from '../integrationen/shared';
import type { Session } from '../types';

interface SitzungsKontextWert {
    sitzung: Session;
    angemeldet: boolean;
    istAdmin: boolean;
    anmelden: (name: string, pass: string) => boolean;
    abmelden: () => void;
}

const SitzungsKontext = createContext<SitzungsKontextWert | null>(null);

interface SitzungsProviderProps {
    children: ReactNode;
}

export function SitzungsProvider({ children }: SitzungsProviderProps): React.JSX.Element {
    const [sitzung, setSitzung] = useState<Session>(() => getSession());

    const wert = useMemo<SitzungsKontextWert>(
        () => ({
            sitzung,
            angemeldet: Boolean(sitzung.name),
            istAdmin: sitzung.role === 'admin',
            anmelden: (name: string, pass: string): boolean => {
                const benutzer = pruefeLogin(name, pass);
                if (!benutzer) return false;
                const neu: Session = { name: benutzer.name, role: benutzer.role };
                setSession(neu);
                setSitzung(neu);
                return true;
            },
            abmelden: (): void => {
                clearSession();
                setSitzung({});
            },
        }),
        [sitzung],
    );

    return <SitzungsKontext.Provider value={wert}>{children}</SitzungsKontext.Provider>;
}

/* Zugriff auf die aktuelle Sitzung (Login/Logout) */
export function useSitzung(): SitzungsKontextWert {
    const kontext = useContext(SitzungsKontext);
    if (!kontext) throw new Error('useSitzung muss innerhalb des SitzungsProviders verwendet werden.');
    return kontext;
}