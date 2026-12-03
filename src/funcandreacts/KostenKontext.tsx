// Kosten-Kontext: Verwaltet zentral die Ausgaben, Überweisungen und Synchronisation der Reisekosten.
// Die Berechnungslogik bleibt in den Komponenten.
// Änderungen erfolgen ohne direkte Veränderung der bestehenden Daten (Immutabilität, Modul 04).

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { exportJSON, importJSON, saveFileWithData } from '../integrationen/imp_export';
import { pullFromCloud, pushToCloud } from '../integrationen/synchro';
import {
    getCostData,
    getSession,
    getSyncStatus,
    nextStatus,
    saveCostData,
    teilnehmerNamen,
} from '../integrationen/shared';
import type { CostData, Expense, ExpenseStatus, SyncStatus, Transfer } from '../types';
interface KostenKontextWert {
    daten: CostData;
    syncStatus: SyncStatus;
    ausgabeHinzufuegen: (eintrag: Expense) => void;
    gruppenKostenHinzufuegen: (beschreibung: string, betrag: number, status: ExpenseStatus, datum: string) => void;
    ausgabeLoeschen: (index: number) => void;
    ausgabeStatusWechseln: (index: number) => void;
    ueberweisungHinzufuegen: (eintrag: Transfer) => void;
    ueberweisungLoeschen: (index: number) => void;
    ueberweisungStatusWechseln: (index: number) => void;
    datenErsetzen: (daten: CostData) => void;
    syncHochladen: () => Promise<void>;
    syncHerunterladen: () => Promise<void>;
    backupSpeichern: () => void;
    jsonExportieren: () => void;
    jsonImportieren: () => void;
}
const KostenKontext = createContext<KostenKontextWert | null>(null);

interface KostenProviderProps {
    children: ReactNode;
}
export function KostenProvider({ children }: KostenProviderProps): React.JSX.Element {
    const [daten, setDaten] = useState<CostData>(() => getCostData());
    const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => getSyncStatus());

    // Speichert neue Daten persistent und aktualisiert den State
    const datenErsetzen = useCallback((naechste: CostData): void => {
        saveCostData(naechste);
        setDaten(naechste);
    }, []);
    const ausgabeHinzufuegen = useCallback(
        (eintrag: Expense): void => {
            datenErsetzen({ ...daten, expenses: [...daten.expenses, eintrag] });
        },
        [daten, datenErsetzen],
    );
    const gruppenKostenHinzufuegen = useCallback(
        (beschreibung: string, betrag: number, status: ExpenseStatus, datum: string): void => {
            const neu = teilnehmerNamen().map((name) => ({
                desc: `${beschreibung} (${name})`,
                amount: betrag,
                payer: name,
                status,
                date: datum,
            }));
            datenErsetzen({ ...daten, expenses: [...daten.expenses, ...neu] });
        },
        [daten, datenErsetzen],
    );
    const ausgabeLoeschen = useCallback(
        (index: number): void => {
            if (!window.confirm('Diese Kosten wirklich löschen?')) return;
            if (index < 0 || index >= daten.expenses.length) return;
            datenErsetzen({
                ...daten,
                expenses: daten.expenses.filter((_, position) => position !== index),
            });
        },
        [daten, datenErsetzen],
    );
    const ausgabeStatusWechseln = useCallback(
        (index: number): void => {
            const eintrag = daten.expenses[index];
            if (!eintrag) return;
            datenErsetzen({
                ...daten,
                expenses: daten.expenses.map((e, position) =>
                    position === index ? { ...e, status: nextStatus(e.status) } : e,
                ),
            });
        },
        [daten, datenErsetzen],
    );
    const ueberweisungHinzufuegen = useCallback(
        (eintrag: Transfer): void => {
            datenErsetzen({ ...daten, transfers: [...daten.transfers, eintrag] });
        },
        [daten, datenErsetzen],
    );
    const ueberweisungLoeschen = useCallback(
        (index: number): void => {
            if (!window.confirm('Diese Überweisung wirklich löschen?')) return;
            if (index < 0 || index >= daten.transfers.length) return;
            datenErsetzen({
                ...daten,
                transfers: daten.transfers.filter((_, position) => position !== index),
            });
        },
        [daten, datenErsetzen],
    );
    const ueberweisungStatusWechseln = useCallback(
        (index: number): void => {
            const eintrag = daten.transfers[index];
            if (!eintrag) return;
            datenErsetzen({
                ...daten,
                transfers: daten.transfers.map((t, position) =>
                    position === index ? { ...t, received: !t.received } : t,
                ),
            });
        },
        [daten, datenErsetzen],
    );
    const syncHochladen = useCallback(async (): Promise<void> => {
        try {
            const meldung = await pushToCloud();
            setDaten(getCostData());
            setSyncStatus(getSyncStatus());
            window.alert(meldung);
        } catch (error) {
            if (error instanceof Error && error.message !== 'abgebrochen') {
                window.alert(error.message);
            }
        }
    }, []);
    const syncHerunterladen = useCallback(async (): Promise<void> => {
        try {
            const neu = await pullFromCloud();
            setDaten(neu);
            setSyncStatus(getSyncStatus());
        } catch (error) {
            window.alert(
                `Cloud-Daten konnten nicht geladen werden: ${error instanceof Error ? error.message : 'Unbekannter Fehler'
                }`,
            );
        }
    }, []);
    const backupSpeichern = useCallback((): void => {
        saveFileWithData();
    }, []);
    const jsonExportieren = useCallback((): void => {
        exportJSON();
    }, []);
    const jsonImportieren = useCallback((): void => {
        importJSON((neu) => setDaten(neu));
    }, []);
    const wert = useMemo<KostenKontextWert>(
        () => ({
            daten,
            syncStatus,
            ausgabeHinzufuegen,
            gruppenKostenHinzufuegen,
            ausgabeLoeschen,
            ausgabeStatusWechseln,
            ueberweisungHinzufuegen,
            ueberweisungLoeschen,
            ueberweisungStatusWechseln,
            datenErsetzen,
            syncHochladen,
            syncHerunterladen,
            backupSpeichern,
            jsonExportieren,
            jsonImportieren,
        }),
        [
            daten,
            syncStatus,
            ausgabeHinzufuegen,
            gruppenKostenHinzufuegen,
            ausgabeLoeschen,
            ausgabeStatusWechseln,
            ueberweisungHinzufuegen,
            ueberweisungLoeschen,
            ueberweisungStatusWechseln,
            datenErsetzen,
            syncHochladen,
            syncHerunterladen,
            backupSpeichern,
            jsonExportieren,
            jsonImportieren,
        ],
    );
    return <KostenKontext.Provider value={wert}>{children}</KostenKontext.Provider>;
}
// Zugriff auf die Kostendaten und ihre Aktionen
export function useKosten(): KostenKontextWert {
    const kontext = useContext(KostenKontext);
    if (!kontext) throw new Error('useKosten muss innerhalb des KostenProviders verwendet werden.');
    return kontext;
}
// Hilfsfunktion für Formulare: aktueller Benutzername aus der Sitzung
export function aktuellerBenutzer(): string {
    return getSession().name ?? '';
}