// Admin-Dashboard der Kostenabrechnung (Gruppenabrechnung). Unveränderter Funktionsumfang: Gruppenübersicht, Abrechnung pro Person,
// alle Kosten/Überweisungen verwalten, Einzel-/Gruppenkosten und Überweisungen für beliebige Teilnehmer erfassen.

import { useState } from 'react';
import {
    calcTotals,
    fmt,
    getStatusInfo,
    teilnehmerNamen,
    todayStr,
} from '../../integrationen/shared';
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
import { UeberweisungsFormular } from './BenutzerDashboard';

function AdminDashboard(): React.JSX.Element {
    const { sitzung } = useSitzung();
    const {
        daten,
        ausgabeHinzufuegen,
        gruppenKostenHinzufuegen,
        ausgabeLoeschen,
        ausgabeStatusWechseln,
        ueberweisungHinzufuegen,
        ueberweisungLoeschen,
        ueberweisungStatusWechseln,
    } = useKosten();

    const [tab, setTab] = useState<KostenTab>('overview');
    const [filter, setFilter] = useState<KostenFilter>('all');

    const totals = calcTotals(daten);
    const teilnehmer = teilnehmerNamen();

    const sumByStatus = (status: ExpenseStatus): number =>
        daten.expenses
            .filter((ausgabe) => ausgabe.status === status)
            .reduce((total, ausgabe) => total + ausgabe.amount, 0);

    const gefiltert =
        filter === 'all' ? daten.expenses : daten.expenses.filter((ausgabe) => ausgabe.status === filter);

    return (
        <>
            <DashboardKopf titel="Admin-Dashboard - Gruppenabrechnung" sitzung={sitzung} />
            <SyncAktionen istAdmin={true} />

            <section className="group-totals" aria-labelledby="group-totals-title">
                <h4 id="group-totals-title">Gruppenübersicht</h4>
                <dl className="group-totals-grid">
                    <div className="gt-item">
                        <dd className="gt-val">{fmt(totals.total)}</dd>
                        <dt className="gt-label">Gesamtkosten</dt>
                    </div>
                    <div className="gt-item">
                        <dd className="gt-val total-bar">{fmt(sumByStatus('offen'))}</dd>
                        <dt className="gt-label">Bar vor Ort</dt>
                    </div>
                    <div className="gt-item">
                        <dd className="gt-val total-transfer">{fmt(sumByStatus('offen_überweisung'))}</dd>
                        <dt className="gt-label">Überw. offen</dt>
                    </div>
                    <div className="gt-item">
                        <dd className="gt-val total-paid">{fmt(sumByStatus('bezahlt'))}</dd>
                        <dt className="gt-label">Bezahlt</dt>
                    </div>
                    <div className="gt-item">
                        <dd className="gt-val total-paid">{fmt(sumByStatus('bezahlt_überweisung'))}</dd>
                        <dt className="gt-label">Bezahlt (Überw.)</dt>
                    </div>
                    <div className="gt-item">
                        <dd className="gt-val">{fmt(totals.perPerson)}</dd>
                        <dt className="gt-label">Anteil/Person</dt>
                    </div>
                </dl>
            </section>

            <KostenTabs
                aktiv={tab}
                onWechsel={setTab}
                eintraege={[
                    { id: 'overview', label: 'Personen' },
                    { id: 'allcosts', label: 'Alle Kosten' },
                    { id: 'transfers', label: 'Überweisungen' },
                    { id: 'add', label: 'Hinzufügen' },
                ]}
            />

            {tab === 'overview' && (
                <section className="tab-panel active" aria-label="Abrechnung pro Person">
                    <div className="admin-summary-grid">
                        {teilnehmer.map((name) => {
                            const ausgaben = daten.expenses.filter((ausgabe) => ausgabe.payer === name);
                            const gezahlt = totals.paid[name] ?? 0;
                            const balance = gezahlt - totals.perPerson;
                            const userSumme = (status: ExpenseStatus): number =>
                                ausgaben
                                    .filter((ausgabe) => ausgabe.status === status)
                                    .reduce((total, ausgabe) => total + ausgabe.amount, 0);
                            const gesendet = daten.transfers
                                .filter((transfer) => transfer.from === name)
                                .reduce((total, transfer) => total + transfer.amount, 0);
                            const erhalten = daten.transfers
                                .filter((transfer) => transfer.to === name && transfer.received)
                                .reduce((total, transfer) => total + transfer.amount, 0);
                            return (
                                <article className="admin-user-card" key={name}>
                                    <h4 className="auc-name">{name}</h4>
                                    <p className="auc-role">Reiseteilnehmer · {ausgaben.length} Einträge</p>
                                    <p className="auc-row">
                                        <span>Ausgaben:</span>
                                        <strong>
                                            {fmt(gezahlt)} {daten.currency}
                                        </strong>
                                    </p>
                                    <p className="auc-row">
                                        <span>Anteil:</span>
                                        <strong>
                                            {fmt(totals.perPerson)} {daten.currency}
                                        </strong>
                                    </p>
                                    <p className="auc-row">
                                        <span>Bar vor Ort:</span>
                                        <strong className="warning">
                                            {fmt(userSumme('offen'))} {daten.currency}
                                        </strong>
                                    </p>
                                    <p className="auc-row">
                                        <span>Überw. offen:</span>
                                        <strong className="purple">
                                            {fmt(userSumme('offen_überweisung'))} {daten.currency}
                                        </strong>
                                    </p>
                                    <p className="auc-row">
                                        <span>Bezahlt:</span>
                                        <strong className="positive">
                                            {fmt(userSumme('bezahlt'))} {daten.currency}
                                        </strong>
                                    </p>
                                    <p className="auc-row">
                                        <span>Bezahlt (Überw.):</span>
                                        <strong className="positive">
                                            {fmt(userSumme('bezahlt_überweisung'))} {daten.currency}
                                        </strong>
                                    </p>
                                    <p className="auc-row">
                                        <span>Überw. gesendet:</span>
                                        <strong>
                                            {fmt(gesendet)} {daten.currency}
                                        </strong>
                                    </p>
                                    <p className="auc-row">
                                        <span>Überw. erhalten:</span>
                                        <strong className="positive">
                                            {fmt(erhalten)} {daten.currency}
                                        </strong>
                                    </p>
                                    <p
                                        className={`auc-balance ${balance > 0 ? 'positive' : balance < 0 ? 'negative' : 'neutral'
                                            }`}
                                    >
                                        {balance > 0 ? '+' : ''}
                                        {fmt(balance)} {daten.currency}
                                    </p>
                                </article>
                            );
                        })}
                    </div>

                    <h4 className="section-title">Detaillierte Abrechnung</h4>
                    <div className="cost-table-wrap">
                        <table className="cost-table">
                            <caption className="sr-only">Balance pro Reiseteilnehmer</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Person</th>
                                    <th scope="col">Ausgaben</th>
                                    <th scope="col">Anteil</th>
                                    <th scope="col">Balance</th>
                                    <th scope="col">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {teilnehmer.map((name) => {
                                    const gezahlt = totals.paid[name] ?? 0;
                                    const balance = gezahlt - totals.perPerson;
                                    return (
                                        <tr key={name}>
                                            <td className="payer">{name}</td>
                                            <td className="amount">
                                                {fmt(gezahlt)} {daten.currency}
                                            </td>
                                            <td className="amount">
                                                {fmt(totals.perPerson)} {daten.currency}
                                            </td>
                                            <td
                                                className={`amount ${balance > 0 ? 'positive' : balance < 0 ? 'negative' : ''
                                                    }`}
                                            >
                                                {balance > 0 ? '+' : ''}
                                                {fmt(balance)} {daten.currency}
                                            </td>
                                            <td>
                                                {balance > 0.01 ? (
                                                    <span className="status-badge status-paid">Bekommt {fmt(balance)}</span>
                                                ) : balance < -0.01 ? (
                                                    <span className="status-badge status-open">
                                                        Schuldet {fmt(Math.abs(balance))}
                                                    </span>
                                                ) : (
                                                    <span className="status-badge status-paid">Ausgeglichen</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {tab === 'allcosts' && (
                <section className="tab-panel active" aria-label="Alle Kosten">
                    <FilterLeiste aktiv={filter} onWechsel={setFilter} />
                    <h4 className="section-title">Alle Kosten ({gefiltert.length})</h4>
                    {gefiltert.length === 0 ? (
                        <LeerZustand meldung="Keine Kosten gefunden" />
                    ) : (
                        <div className="cost-table-wrap">
                            <table className="cost-table">
                                <caption className="sr-only">Alle erfassten Gruppenkosten</caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Datum</th>
                                        <th scope="col">Bezeichnung</th>
                                        <th scope="col">Bezahlt von</th>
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
                                                <td className="payer">{ausgabe.payer}</td>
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
                <section className="tab-panel active" aria-label="Alle Überweisungen">
                    <h4 className="section-title">Alle Überweisungen ({daten.transfers.length})</h4>
                    {daten.transfers.length === 0 ? (
                        <LeerZustand meldung="Keine Überweisungen vorhanden" />
                    ) : (
                        <div className="cost-table-wrap">
                            <table className="cost-table">
                                <caption className="sr-only">Alle Gruppenüberweisungen</caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Datum</th>
                                        <th scope="col">Zweck</th>
                                        <th scope="col">Von</th>
                                        <th scope="col">An</th>
                                        <th scope="col">Status</th>
                                        <th scope="col" className="amount">
                                            Betrag
                                        </th>
                                        <th scope="col">Aktionen</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...daten.transfers].reverse().map((transfer) => {
                                        const index = daten.transfers.indexOf(transfer);
                                        return (
                                            <tr key={index} className={transfer.received ? 'transfer-row' : ''}>
                                                <td>{transfer.date}</td>
                                                <td>{transfer.desc}</td>
                                                <td className="payer">{transfer.from}</td>
                                                <td className="payer">{transfer.to}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className={`status-badge ${transfer.received ? 'status-received' : 'status-pending'
                                                            }`}
                                                        aria-label={`Empfangsstatus für ${transfer.desc} ändern`}
                                                        onClick={() => ueberweisungStatusWechseln(index)}
                                                    >
                                                        {transfer.received ? 'Erhalten' : 'Nicht erhalten'}
                                                    </button>
                                                </td>
                                                <td className="amount">
                                                    {fmt(transfer.amount)} {daten.currency}
                                                </td>
                                                <td>
                                                    <div className="table-actions">
                                                        <button
                                                            type="button"
                                                            className="toggle-btn"
                                                            onClick={() => ueberweisungStatusWechseln(index)}
                                                        >
                                                            Status ändern
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="delete-btn"
                                                            aria-label={`Überweisung ${transfer.desc} löschen`}
                                                            onClick={() => ueberweisungLoeschen(index)}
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

            {tab === 'add' && (
                <section className="tab-panel active" aria-label="Neue Gruppeneinträge">
                    <AdminKostenFormular teilnehmer={teilnehmer} onSpeichern={ausgabeHinzufuegen} />
                    <GruppenKostenFormular
                        anzahl={teilnehmer.length}
                        onSpeichern={gruppenKostenHinzufuegen}
                    />
                    <UeberweisungsFormular
                        absenderOptionen={teilnehmer}
                        empfaengerOptionen={teilnehmer}
                        onSpeichern={(beschreibung, betrag, datum, an, erhalten, von) =>
                            ueberweisungHinzufuegen({
                                desc: beschreibung,
                                amount: betrag,
                                from: von ?? '',
                                to: an,
                                received: erhalten,
                                date: datum,
                            })
                        }
                    />
                </section>
            )}
        </>
    );
}

interface AdminKostenFormularProps {
    teilnehmer: string[];
    onSpeichern: (eintrag: {
        desc: string;
        amount: number;
        payer: string;
        status: ExpenseStatus;
        date: string;
    }) => void;
}

/* Formular: Kosten für einen beliebigen Teilnehmer erfassen */
function AdminKostenFormular({
    teilnehmer,
    onSpeichern,
}: AdminKostenFormularProps): React.JSX.Element {
    const [beschreibung, setBeschreibung] = useState<string>('');
    const [betrag, setBetrag] = useState<string>('');
    const [datum, setDatum] = useState<string>(todayStr());
    const [bezahler, setBezahler] = useState<string>('');
    const [status, setStatus] = useState<ExpenseStatus>('offen');

    const speichern = (ereignis: React.FormEvent<HTMLFormElement>): void => {
        ereignis.preventDefault();
        const wert = Number.parseFloat(betrag);
        if (!beschreibung.trim() || !Number.isFinite(wert) || wert <= 0) {
            window.alert('Bitte Bezeichnung und einen gültigen Betrag eingeben.');
            return;
        }
        if (!bezahler) {
            window.alert('Bitte einen Bezahler auswählen.');
            return;
        }
        onSpeichern({
            desc: beschreibung.trim(),
            amount: wert,
            payer: bezahler,
            status,
            date: datum || todayStr(),
        });
        setBeschreibung('');
        setBetrag('');
        setDatum(todayStr());
        setBezahler('');
        setStatus('offen');
    };

    return (
        <section className="form-section">
            <h4>Einzelne Kosten hinzufügen</h4>
            <form onSubmit={speichern}>
                <div className="form-row form-row-4">
                    <label className="sr-only" htmlFor="a-desc">
                        Bezeichnung
                    </label>
                    <input
                        type="text"
                        id="a-desc"
                        placeholder="Bezeichnung (z. B. Hotel, Essen, Ticket)"
                        value={beschreibung}
                        onChange={(e) => setBeschreibung(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="a-amount">
                        Betrag in Euro
                    </label>
                    <input
                        type="number"
                        id="a-amount"
                        placeholder="Betrag (€)"
                        min="0.01"
                        step="0.01"
                        value={betrag}
                        onChange={(e) => setBetrag(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="a-date">
                        Datum
                    </label>
                    <input
                        type="date"
                        id="a-date"
                        value={datum}
                        onChange={(e) => setDatum(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="a-payer">
                        Bezahlt von
                    </label>
                    <select
                        id="a-payer"
                        value={bezahler}
                        onChange={(e) => setBezahler(e.target.value)}
                        required
                    >
                        <option value="">Bezahler wählen</option>
                        {teilnehmer.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="form-row form-row-2 form-submit-wide">
                    <label className="sr-only" htmlFor="a-status">
                        Zahlungsstatus
                    </label>
                    <select
                        id="a-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as ExpenseStatus)}
                    >
                        <option value="offen">Offen - Bar vor Ort</option>
                        <option value="offen_überweisung">Offen - Überweisung</option>
                        <option value="bezahlt">Bezahlt</option>
                        <option value="bezahlt_überweisung">Bezahlt - Überweisung</option>
                    </select>
                    <button type="submit">Kosten speichern</button>
                </div>
            </form>
        </section>
    );
}

interface GruppenKostenFormularProps {
    anzahl: number;
    onSpeichern: (beschreibung: string, betrag: number, status: ExpenseStatus, datum: string) => void;
}

/* Formular: gleiche Kosten für alle Teilnehmer anlegen */
function GruppenKostenFormular({
    anzahl,
    onSpeichern,
}: GruppenKostenFormularProps): React.JSX.Element {
    const [beschreibung, setBeschreibung] = useState<string>('');
    const [betrag, setBetrag] = useState<string>('');
    const [datum, setDatum] = useState<string>(todayStr());
    const [status, setStatus] = useState<ExpenseStatus>('offen');

    const speichern = (ereignis: React.FormEvent<HTMLFormElement>): void => {
        ereignis.preventDefault();
        const wert = Number.parseFloat(betrag);
        if (!beschreibung.trim() || !Number.isFinite(wert) || wert <= 0) {
            window.alert('Bitte Bezeichnung und einen gültigen Betrag eingeben.');
            return;
        }
        onSpeichern(beschreibung.trim(), wert, status, datum || todayStr());
        setBeschreibung('');
        setBetrag('');
        setDatum(todayStr());
        setStatus('offen');
    };

    return (
        <section className="form-section">
            <h4>Gruppenkosten für alle {anzahl} Teilnehmer</h4>
            <form onSubmit={speichern}>
                <div className="form-row form-row-4">
                    <label className="sr-only" htmlFor="g-desc">
                        Bezeichnung
                    </label>
                    <input
                        type="text"
                        id="g-desc"
                        placeholder="Bezeichnung (z. B. Gruppenhotel, Tour)"
                        value={beschreibung}
                        onChange={(e) => setBeschreibung(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="g-amount">
                        Betrag pro Person in Euro
                    </label>
                    <input
                        type="number"
                        id="g-amount"
                        placeholder="Betrag pro Person (€)"
                        min="0.01"
                        step="0.01"
                        value={betrag}
                        onChange={(e) => setBetrag(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="g-date">
                        Datum
                    </label>
                    <input
                        type="date"
                        id="g-date"
                        value={datum}
                        onChange={(e) => setDatum(e.target.value)}
                        required
                    />
                    <label className="sr-only" htmlFor="g-status">
                        Zahlungsstatus
                    </label>
                    <select
                        id="g-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as ExpenseStatus)}
                    >
                        <option value="offen">Offen - Bar vor Ort</option>
                        <option value="offen_überweisung">Offen - Überweisung</option>
                        <option value="bezahlt">Bezahlt</option>
                        <option value="bezahlt_überweisung">Bezahlt - Überweisung</option>
                    </select>
                </div>
                <div className="form-row form-submit">
                    <button type="submit" className="btn-accent">
                        Für alle {anzahl} Teilnehmer hinzufügen
                    </button>
                </div>
            </form>
        </section>
    );
}

export default AdminDashboard;
