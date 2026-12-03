//Aufbau der Kostenabrechnung. Enthält die Kopfzeile, Tabs, Filterleiste, Leerzustand und Sync-Aktionen.

import { useState } from 'react';
import { syncStatusText } from '../../integrationen/shared';
import { useKosten } from '../../funcandreacts/KostenKontext';
import { useSitzung } from '../../funcandreacts/SitzungKontex';
import type { Session } from '../../types';
// Typdefinitionen für Tabs und Filter in der Kostenabrechnung
export type KostenTab = 'overview' | 'costs' | 'transfers' | 'allcosts' | 'add';
export type KostenFilter = 'all' | 'offen' | 'offen_überweisung' | 'bezahlt' | 'bezahlt_überweisung';
interface TabEintrag {
    id: KostenTab;
    label: string;
}
interface DashboardKopfProps {
    titel: string;
    sitzung: Session;
}
// Kopfzeile der Kostenabrechnung mit Titel, Benutzerinformationen und Abmelde-Button
export function DashboardKopf({ titel, sitzung }: DashboardKopfProps): React.JSX.Element {
    const { abmelden } = useSitzung();
    return (
        <header className="cost-topbar">
            <h3>{titel}</h3>
            <p className="session-actions">
                <span className={`user-chip${sitzung.role === 'admin' ? ' admin-chip' : ''}`}>
                    {sitzung.name}
                </span>
                <button type="button" className="logout-btn" onClick={abmelden}>
                    Abmelden
                </button>
            </p>
        </header>
    );
}

interface KostenTabsProps {
    eintraege: TabEintrag[];
    aktiv: KostenTab;
    onWechsel: (tab: KostenTab) => void;
}

/* Tab-Leiste innerhalb der Kostenabrechnung */
export function KostenTabs({ eintraege, aktiv, onWechsel }: KostenTabsProps): React.JSX.Element {
    return (
        <nav className="cost-tabs" aria-label="Bereiche der Kostenabrechnung">
            {eintraege.map((eintrag) => (
                <button
                    key={eintrag.id}
                    type="button"
                    className={`cost-tab${aktiv === eintrag.id ? ' active' : ''}`}
                    aria-pressed={aktiv === eintrag.id}
                    onClick={() => onWechsel(eintrag.id)}
                >
                    {eintrag.label}
                </button>
            ))}
        </nav>
    );
}
// Filteroptionen für die Kostenabrechnung
const FILTER: { id: KostenFilter; label: string }[] = [
    { id: 'all', label: 'Alle' },
    { id: 'offen', label: 'Bar vor Ort' },
    { id: 'offen_überweisung', label: 'Überweisung offen' },
    { id: 'bezahlt', label: 'Bezahlt' },
    { id: 'bezahlt_überweisung', label: 'Bezahlt (Überw.)' },
];
// Filter-Leiste für die Kostenabrechnung, um die Einträge nach Zahlungsstatus zu filtern
interface FilterLeisteProps {
    aktiv: KostenFilter;
    onWechsel: (filter: KostenFilter) => void;
}
// Einheitliche Komponente für die Filterleiste in der Kostenabrechnung
export function FilterLeiste({ aktiv, onWechsel }: FilterLeisteProps): React.JSX.Element {
    return (
        <nav className="filter-bar" aria-label="Kosten nach Status filtern">
            {FILTER.map((filter) => (
                <button
                    key={filter.id}
                    type="button"
                    className={`filter-btn${aktiv === filter.id ? ' active' : ''}`}
                    aria-pressed={aktiv === filter.id}
                    onClick={() => onWechsel(filter.id)}
                >
                    {filter.label}
                </button>
            ))}
        </nav>
    );
}
interface LeerZustandProps {
    meldung: string;
}

export function LeerZustand({ meldung }: LeerZustandProps): React.JSX.Element {
    return (
        <section className="cost-empty">
            <h4>{meldung}</h4>
        </section>
    );
}
interface SyncAktionenProps {
    istAdmin: boolean;
}
// Buttons für Cloud-Sync, Backup und JSON-Export/-Import (Admin)
export function SyncAktionen({ istAdmin }: SyncAktionenProps): React.JSX.Element {
    const { syncStatus, syncHochladen, syncHerunterladen, backupSpeichern, jsonExportieren, jsonImportieren } =
        useKosten();
    const [beschaeftigt, setBeschaeftigt] = useState<'hoch' | 'runter' | null>(null);
    const hochladen = async (): Promise<void> => {
        setBeschaeftigt('hoch');
        try {
            await syncHochladen();
        } finally {
            setBeschaeftigt(null);
        }
    };
    const herunterladen = async (): Promise<void> => {
        setBeschaeftigt('runter');
        try {
            await syncHerunterladen();
        } finally {
            setBeschaeftigt(null);
        }
    };
    const statusText = syncStatusText(syncStatus);
    return (
        <>
            <nav className="sync-actions" aria-label="Datensicherung und Synchronisation">
                <button
                    type="button"
                    id="sync-btn"
                    className="btn btn-cloud-save"
                    disabled={beschaeftigt !== null}
                    onClick={() => void hochladen()}
                >
                    {beschaeftigt === 'hoch' ? 'Speichere ...' : 'In Google Drive speichern'}
                </button>
                <button
                    type="button"
                    id="sync-pull-btn"
                    className="btn btn-cloud-load"
                    disabled={beschaeftigt !== null}
                    onClick={() => void herunterladen()}
                >
                    {beschaeftigt === 'runter' ? 'Lade ...' : 'Aus Google Drive laden'}
                </button>
                <button type="button" className="btn btn-center" onClick={backupSpeichern}>
                    Als Datei speichern (Backup)
                </button>
                {istAdmin && (
                    <>
                        <button type="button" className="btn btn-center" onClick={jsonExportieren}>
                            JSON exportieren
                        </button>
                        <button type="button" className="btn btn-center" onClick={jsonImportieren}>
                            JSON importieren
                        </button>
                    </>
                )}
            </nav>
            {statusText && <small className="sync-status">{statusText}</small>}
        </>
    );
}