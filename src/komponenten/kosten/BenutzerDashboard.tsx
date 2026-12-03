// Benutzer-Dashboard der Kostenabrechnung (Reiseteilnehmer-Ansicht).Unveränderter Funktionsumfang: eigene Kosten erfassen/löschen/Status ändern,
// Überweisungen eintragen, Zusammenfassungen und Filter — als React-Komponente mit kontrollierten Formularen (Modul 04).
import { useState } from 'react';
import { fmt, getStatusInfo, teilnehmerNamen, todayStr } from '../../integrationen/shared';
import { useKosten } from '../../funcandreacts/KostenKontext';
import { useSitzung } from '../../funcandreacts/SitzungKontex';
import type { ExpenseStatus } from '../../types';
import {
    DashboardKopf,
    FilterLeiste,
    KostenTabs,
    LeerZustand,
    SyncAktionen,
    type KostenFilter,
    type KostenTab,
} from './AufbauKosten';

// Summiert die Beträge der Ausgaben mit dem angegebenen Status
function summeStatus(
    ausgaben: { status: ExpenseStatus; amount: number }[],
    status: ExpenseStatus,
): number {
    return ausgaben
        .filter((ausgabe) => ausgabe.status === status)
        .reduce((total, ausgabe) => total + ausgabe.amount, 0);
}
// Hauptkomponente: Benutzer-Dashboard mit Tabs für Übersicht, Kosten und Überweisungen
function BenutzerDashboard(): React.JSX.Element {
    const { sitzung } = useSitzung();
    const {
        daten,
        ausgabeHinzufuegen,
        ausgabeLoeschen,
        ausgabeStatusWechseln,
        ueberweisungHinzufuegen,
        ueberweisungLoeschen,
    } = useKosten();
    // Lokaler State für den aktiven Tab und den Filter für die Kostenliste
    const [tab, setTab] = useState<KostenTab>('overview');
    const [filter, setFilter] = useState<KostenFilter>('all');
    // Der Name des aktuellen Benutzers wird aus der Sitzung abgeleitet, und die eigenen Ausgaben und Überweisungen werden gefiltert
    const meinName = sitzung.name ?? '';
    const meineAusgaben = daten.expenses.filter((ausgabe) => ausgabe.payer === meinName);
    const gesendet = daten.transfers.filter((transfer) => transfer.from === meinName);
    const erhalten = daten.transfers.filter((transfer) => transfer.to === meinName);
    // Berechnungen für die Zusammenfassungs-Karten: Bar, Überweisung offen, Bezahlt, Gesamt
    const bar = summeStatus(meineAusgaben, 'offen');
    const offenUeber = summeStatus(meineAusgaben, 'offen_überweisung');
    const bezahlt = summeStatus(meineAusgaben, 'bezahlt');
    const bezahltUeber = summeStatus(meineAusgaben, 'bezahlt_überweisung');
    const gesamt = meineAusgaben.reduce((total, ausgabe) => total + ausgabe.amount, 0);
    // Gefilterte Liste der eigenen Ausgaben basierend auf dem ausgewählten Filter
    const gefiltert =
        filter === 'all' ? meineAusgaben : meineAusgaben.filter((ausgabe) => ausgabe.status === filter);
    return (
        <>
            <DashboardKopf titel="Meine Kosten" sitzung={sitzung} />
            <SyncAktionen istAdmin={false} />
            <dl className="cost-summary" aria-label="Zusammenfassung meiner Kosten">
                <div className="cost-card">
                    <dt className="label">Gesamt</dt>
                    <dd className="value">
                        {fmt(gesamt)} {daten.currency}
                    </dd>
                </div>
                <div className="cost-card">
                    <dt className="label">Bar vor Ort</dt>
                    <dd className="value warning">
                        {fmt(bar)} {daten.currency}
                    </dd>
                </div>
                <div className="cost-card">
                    <dt className="label">Überweisung offen</dt>
                    <dd className="value purple">
                        {fmt(offenUeber)} {daten.currency}
                    </dd>
                </div>
                <div className="cost-card">
                    <dt className="label">Bezahlt</dt>
                    <dd className="value positive">
                        {fmt(bezahlt)} {daten.currency}
                    </dd>
                </div>
                <div className="cost-card">
                    <dt className="label">Bezahlt (Überw.)</dt>
                    <dd className="value positive">
                        {fmt(bezahltUeber)} {daten.currency}
                    </dd>
                </div>
            </dl>
            <KostenTabs
                aktiv={tab}
                onWechsel={setTab}
                eintraege={[
                    { id: 'overview', label: 'Übersicht' },
                    { id: 'costs', label: 'Meine Kosten' },
                    { id: 'transfers', label: 'Überweisungen' },
                ]}
            />
            {tab === 'overview' && (
                <section className="tab-panel active" aria-label="Neue Einträge und Übersicht">
                    <KostenFormular
                        onSpeichern={(beschreibung, betrag, datum, status) =>
                            ausgabeHinzufuegen({
                                desc: beschreibung,
                                amount: betrag,
                                payer: meinName,
                                status,
                                date: datum,
                            })
                        }
                    />
                    <UeberweisungsFormular
                        empfaengerOptionen={teilnehmerNamen(meinName)}
                        onSpeichern={(beschreibung, betrag, datum, an, erhaltenStatus) =>
                            ueberweisungHinzufuegen({
                                desc: beschreibung,
                                amount: betrag,
                                from: meinName,
                                to: an,
                                received: erhaltenStatus,
                                date: datum,
                            })
                        }
                    />
                    <h4 className="section-title">Zusammenfassung der Kosten</h4>
                    <div className="cost-table-wrap">
                        <table className="cost-table">
                            <caption className="sr-only">Kosten nach Zahlungsstatus</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Status</th>
                                    <th scope="col">Anzahl</th>
                                    <th scope="col" className="amount">
                                        Betrag
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="status-bar">
                                    <td>Bar vor Ort</td>
                                    <td>{meineAusgaben.filter((a) => a.status === 'offen').length}</td>
                                    <td className="amount">
                                        {fmt(bar)} {daten.currency}
                                    </td>
                                </tr>
                                <tr className="status-ueber">
                                    <td>Überweisung offen</td>
                                    <td>{meineAusgaben.filter((a) => a.status === 'offen_überweisung').length}</td>
                                    <td className="amount">
                                        {fmt(offenUeber)} {daten.currency}
                                    </td>
                                </tr>
                                <tr className="status-paid">
                                    <td>Bezahlt</td>
                                    <td>{meineAusgaben.filter((a) => a.status === 'bezahlt').length}</td>
                                    <td className="amount">
                                        {fmt(bezahlt)} {daten.currency}
                                    </td>
                                </tr>
                                <tr className="status-paid">
                                    <td>Bezahlt - Überweisung</td>
                                    <td>{meineAusgaben.filter((a) => a.status === 'bezahlt_überweisung').length}</td>
                                    <td className="amount">
                                        {fmt(bezahltUeber)} {daten.currency}
                                    </td>
                                </tr>
                                <tr className="table-total">
                                    <td>Gesamt</td>
                                    <td>{meineAusgaben.length}</td>
                                    <td className="amount">
                                        {fmt(gesamt)} {daten.currency}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    {(gesendet.length > 0 || erhalten.length > 0) && (
                        <>
                            <h4 className="section-title">Meine Überweisungen</h4>
                            <dl className="cost-summary transfer-summary">
                                <div className="cost-card">
                                    <dt className="label">Gesendet</dt>
                                    <dd className="value">
                                        {fmt(gesendet.reduce((total, t) => total + t.amount, 0))} {daten.currency}
                                    </dd>
                                </div>
                                <div className="cost-card">
                                    <dt className="label">Erhalten</dt>
                                    <dd className="value positive">
                                        {fmt(
                                            erhalten
                                                .filter((t) => t.received)
                                                .reduce((total, t) => total + t.amount, 0),
                                        )}{' '}
                                        {daten.currency}
                                    </dd>
                                </div>
                                <div className="cost-card">
                                    <dt className="label">Ausstehend</dt>
                                    <dd className="value warning">
                                        {fmt(
                                            erhalten
                                                .filter((t) => !t.received)
                                                .reduce((total, t) => total + t.amount, 0),
                                        )}{' '}
                                        {daten.currency}
                                    </dd>
                                </div>
                            </dl>
                        </>
                    )}
                </section>
            )}
            {tab === 'costs' && (
                <section className="tab-panel active" aria-label="Meine erfassten Kosten">
                    <FilterLeiste aktiv={filter} onWechsel={setFilter} />
                    <h4 className="section-title">Meine Kosten ({gefiltert.length})</h4>
                    {gefiltert.length === 0 ? (
                        <LeerZustand meldung="Keine Kosten gefunden" />
                    ) : (
                        <div className="cost-table-wrap">
                            <table className="cost-table">
                                <caption className="sr-only">Meine erfassten Kosten</caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Datum</th>
                                        <th scope="col">Bezeichnung</th>
                                        <th scope="col">Status</th>
                                        <th scope="col" className="amount">
                                            Betrag
                                        </th>
                                        <th scope="col">Aktionen</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...gefiltert].reverse().map((ausgabe) => {
                                        const index = daten.expenses.indexOf(ausgabe);
                                        const status = getStatusInfo(ausgabe.status);
                                        return (
                                            <tr key={index} className={`status-${ausgabe.status}`}>
                                                <td>{ausgabe.date}</td>
                                                <td>{ausgabe.desc}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className={`status-badge ${status.cls}`}
                                                        aria-label={`Status für ${ausgabe.desc} ändern`}
                                                        onClick={() => ausgabeStatusWechseln(index)}
                                                    >
                                                        {status.label}
                                                    </button>
                                                </td>
                                                <td className="amount">
                                                    {fmt(ausgabe.amount)} {daten.currency}
                                                </td>
                                                <td>
                                                    <div className="table-actions">
                                                        <button
                                                            type="button"
                                                            className="toggle-btn"
                                                            onClick={() => ausgabeStatusWechseln(index)}
                                                        >
                                                            Status ändern
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="delete-btn"
                                                            aria-label={`${ausgabe.desc} löschen`}
                                                            onClick={() => ausgabeLoeschen(index)}
                                                        >
                                                            Löschen
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}
            {tab === 'transfers' && (
                <section className="tab-panel active" aria-label="Meine Überweisungen">
                    <h4 className="section-title">Gesendete Überweisungen ({gesendet.length})</h4>
                    {gesendet.length === 0 ? (
                        <LeerZustand meldung="Keine gesendeten Überweisungen" />
                    ) : (
                        <div className="cost-table-wrap">
                            <table className="cost-table">
                                <caption className="sr-only">Gesendete Überweisungen</caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Datum</th>
                                        <th scope="col">Zweck</th>
                                        <th scope="col">An</th>
                                        <th scope="col">Status</th>
                                        <th scope="col" className="amount">
                                            Betrag
                                        </th>
                                        <th scope="col">Aktion</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...gesendet].reverse().map((transfer) => {
                                        const index = daten.transfers.indexOf(transfer);
                                        return (
                                            <tr key={index} className={transfer.received ? 'transfer-row' : ''}>
                                                <td>{transfer.date}</td>
                                                <td>{transfer.desc}</td>
                                                <td className="payer">{transfer.to}</td>
                                                <td>
                                                    <span
                                                        className={`status-badge ${transfer.received ? 'status-received' : 'status-pending'
                                                            }`}
                                                    >
                                                        {transfer.received ? 'Erhalten' : 'Nicht erhalten'}
                                                    </span>
                                                </td>
                                                <td className="amount">
                                                    {fmt(transfer.amount)} {daten.currency}
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="delete-btn"
                                                        aria-label={`Überweisung ${transfer.desc} löschen`}
                                                        onClick={() => ueberweisungLoeschen(index)}
                                                    >
                                                        Löschen
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <h4 className="section-title">Erhaltene Überweisungen ({erhalten.length})</h4>
                    {erhalten.length === 0 ? (
                        <LeerZustand meldung="Keine erhaltenen Überweisungen" />
                    ) : (
                        <div className="cost-table-wrap">
                            <table className="cost-table">
                                <caption className="sr-only">Erhaltene Überweisungen</caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Datum</th>
                                        <th scope="col">Zweck</th>
                                        <th scope="col">Von</th>
                                        <th scope="col">Status</th>
                                        <th scope="col" className="amount">
                                            Betrag
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...erhalten].reverse().map((transfer, index) => (
                                        <tr key={index} className={transfer.received ? 'transfer-row' : ''}>
                                            <td>{transfer.date}</td>
                                            <td>{transfer.desc}</td>
                                            <td className="payer">{transfer.from}</td>
                                            <td>
                                                <span
                                                    className={`status-badge ${transfer.received ? 'status-received' : 'status-pending'
                                                        }`}
                                                >
                                                    {transfer.received ? 'Erhalten' : 'Nicht erhalten'}
                                                </span>
                                            </td>
                                            <td className="amount">
                                                {fmt(transfer.amount)} {daten.currency}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}
        </>
    );
}
// Exportiert die Hauptkomponente für das Benutzer-Dashboard
interface KostenFormularProps {
    onSpeichern: (
        beschreibung: string,
        betrag: number,
        datum: string,
        status: ExpenseStatus,
    ) => void;
}
// Formular: Neue Kosten erfassen (für Benutzer und Admin wiederverwendbar)
export function KostenFormular({ onSpeichern }: KostenFormularProps): React.JSX.Element {
    const [beschreibung, setBeschreibung] = useState<string>('');
    const [betrag, setBetrag] = useState<string>('');
    const [datum, setDatum] = useState<string>(todayStr());
    const [status, setStatus] = useState<ExpenseStatus>('offen');
    // Speichern-Funktion: Validiert die Eingaben und ruft die onSpeichern-Callback-Funktion auf
    const speichern = (ereignis: React.FormEvent<HTMLFormElement>): void => {
        ereignis.preventDefault();
        const wert = Number.parseFloat(betrag);
        if (!beschreibung.trim() || !Number.isFinite(wert) || wert <= 0) {
            window.alert('Bitte Bezeichnung und einen gültigen Betrag eingeben.');
            return;
        }
        onSpeichern(beschreibung.trim(), wert, datum || todayStr(), status);
        setBeschreibung('');
        setBetrag('');
        setDatum(todayStr());
        setStatus('offen');
    };
    return (
        <section className="form-section">
            <h4>Neue Kosten hinzufügen</h4>
            <form onSubmit={speichern}>
                <div className="form-row form-row-4">
                    <label className="sr-only" htmlFor="u-desc">
                        Bezeichnung
                    </label>
                    <input
                        type="text"
                        id="u-desc"
                        placeholder="Bezeichnung (z. B. Hotel, Essen, Ticket)"
                        value={beschreibung}
                        onChange={(e) => setBeschreibung(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="u-amount">
                        Betrag in Euro
                    </label>
                    <input
                        type="number"
                        id="u-amount"
                        placeholder="Betrag (€)"
                        min="0.01"
                        step="0.01"
                        value={betrag}
                        onChange={(e) => setBetrag(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="u-date">
                        Datum
                    </label>
                    <input
                        type="date"
                        id="u-date"
                        value={datum}
                        onChange={(e) => setDatum(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="u-status">
                        Zahlungsstatus
                    </label>
                    <select
                        id="u-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as ExpenseStatus)}
                    >
                        <option value="offen">Offen - Bar vor Ort</option>
                        <option value="offen_überweisung">Offen - Überweisung</option>
                        <option value="bezahlt">Bezahlt</option>
                        <option value="bezahlt_überweisung">Bezahlt - Überweisung</option>
                    </select>
                </div>
                <div className="form-row form-row-2 form-submit">
                    <button type="submit">Kosten speichern</button>
                </div>
            </form>
        </section>
    );
}
// Exportiert die Hauptkomponente für das Benutzer-Dashboard
interface UeberweisungsFormularProps {
    empfaengerOptionen: string[];
    absenderOptionen?: string[];
    onSpeichern: (
        beschreibung: string,
        betrag: number,
        datum: string,
        an: string,
        erhalten: boolean,
        von?: string,
    ) => void;
}
// Formular: Neue Überweisung erfassen (für Benutzer und Admin wiederverwendbar)
export function UeberweisungsFormular({
    empfaengerOptionen,
    absenderOptionen,
    onSpeichern,
}: UeberweisungsFormularProps): React.JSX.Element {
    const praefix = absenderOptionen ? 'at' : 'ut';
    const [beschreibung, setBeschreibung] = useState<string>('');
    const [betrag, setBetrag] = useState<string>('');
    const [datum, setDatum] = useState<string>(todayStr());
    const [von, setVon] = useState<string>('');
    const [an, setAn] = useState<string>(absenderOptionen ? '' : (empfaengerOptionen[0] ?? ''));
    const [erhalten, setErhalten] = useState<string>('pending');
    // Speichern-Funktion: Validiert die Eingaben und ruft die onSpeichern-Callback-Funktion auf
    const speichern = (ereignis: React.FormEvent<HTMLFormElement>): void => {
        ereignis.preventDefault();
        const wert = Number.parseFloat(betrag);
        const empfaenger = absenderOptionen ? an : an || empfaengerOptionen[0];
        if (
            !beschreibung.trim() ||
            !Number.isFinite(wert) ||
            wert <= 0 ||
            !empfaenger ||
            (absenderOptionen && !von)
        ) {
            window.alert('Bitte alle Felder ausfüllen.');
            return;
        }
        if (absenderOptionen && von === empfaenger) {
            window.alert('Absender und Empfänger dürfen nicht identisch sein.');
            return;
        }
        onSpeichern(beschreibung.trim(), wert, datum || todayStr(), empfaenger, erhalten === 'received', von);
        setBeschreibung('');
        setBetrag('');
        setDatum(todayStr());
    };
    return (
        <section className="form-section">
            <h4>Überweisung eintragen</h4>
            <form onSubmit={speichern}>
                <div className="form-row form-row-5">
                    <label className="sr-only" htmlFor={`${praefix}-desc`}>
                        Zweck der Überweisung
                    </label>
                    <input
                        type="text"
                        id={`${praefix}-desc`}
                        placeholder="Zweck der Überweisung"
                        value={beschreibung}
                        onChange={(e) => setBeschreibung(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor={`${praefix}-amount`}>
                        Betrag in Euro
                    </label>
                    <input
                        type="number"
                        id={`${praefix}-amount`}
                        placeholder="Betrag (€)"
                        min="0.01"
                        step="0.01"
                        value={betrag}
                        onChange={(e) => setBetrag(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor={`${praefix}-date`}>
                        Datum
                    </label>
                    <input
                        type="date"
                        id={`${praefix}-date`}
                        value={datum}
                        onChange={(e) => setDatum(e.target.value)}
                        required
                    />
                    {absenderOptionen && (
                        <>
                            <label className="sr-only" htmlFor={`${praefix}-from`}>
                                Absender
                            </label>
                            <select
                                id={`${praefix}-from`}
                                value={von}
                                onChange={(e) => setVon(e.target.value)}
                                required
                            >
                                <option value="">Absender wählen</option>
                                {absenderOptionen.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </>
                    )}
                    <label className="sr-only" htmlFor={`${praefix}-to`}>
                        Empfänger
                    </label>
                    <select
                        id={`${praefix}-to`}
                        value={an}
                        onChange={(e) => setAn(e.target.value)}
                        required
                    >
                        {absenderOptionen && <option value="">Empfänger wählen</option>}
                        {empfaengerOptionen.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                    <label className="sr-only" htmlFor={`${praefix}-status`}>
                        Empfangsstatus
                    </label>
                    <select
                        id={`${praefix}-status`}
                        value={erhalten}
                        onChange={(e) => setErhalten(e.target.value)}
                    >
                        <option value="pending">Nicht erhalten</option>
                        <option value="received">Erhalten</option>
                    </select>
                </div>
                <div className="form-row form-row-2 form-submit">
                    <button type="submit" className="btn-info">
                        Überweisung speichern
                    </button>
                </div>
            </form>
        </section>
    );
}
export default BenutzerDashboard;