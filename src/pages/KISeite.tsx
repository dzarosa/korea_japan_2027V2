//KI Siete für die Reiseplanung. Zeigt das KI-Briefing, gespeicherte Briefings und den Chatbot an. Wenn der Benutzer nicht angemeldet ist, wird er zur Kosten-Seite weitergeleitet.

import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { kiModellName, kiVerfuegbar } from '../integrationen/ki';
import { useSitzung } from '../funcandreacts/SitzungKontex';
import BriefingGenerator from '../komponenten/ki/BriefingGenerator';
import ChatBox from '../komponenten/ki/ChatBox';
import GespeicherteBriefings from '../komponenten/ki/GespeicherteBriefings';

function KiSeite(): React.JSX.Element {
    const { angemeldet, sitzung } = useSitzung();
    const [aktualisierung, setAktualisierung] = useState<number>(0);
    // Wenn der Benutzer nicht angemeldet ist, wird er zur Kosten-Seite weitergeleitet
    if (!angemeldet) {
        return <Navigate to="/kosten" replace />;
    }
    return (
        <article className="day-content active ki-panel" aria-label="KI-Briefing">
            <header className="day-header">
                <h2>KI-Briefing</h2>
                <p className="day-sub">Dein KI-Reiseassistent für Korea &amp; Japan 2027</p>
                <p className="day-date">Angemeldet als {sitzung.name}</p>
            </header>

            {!kiVerfuegbar() && (
                <p className="ki-fehler" role="alert">
                    Kein KI-API-Schlüssel konfiguriert. Bitte eine Datei <code>.env</code> mit{' '}
                    <code>VITE_GEMINI_API_KEY</code> anlegen (Vorlage: <code>.env.example</code>) und den
                    Entwicklungsserver neu starten.
                </p>
            )}

            <BriefingGenerator onGespeichert={() => setAktualisierung((wert) => wert + 1)} />
            <GespeicherteBriefings key={aktualisierung} aktualisierung={aktualisierung} />
            <ChatBox />

            <p className="ki-quelle">
                <small>
                    KI-Modell: {kiModellName()} (Google Gemini API). Der API-Schlüssel wird sicher über
                    eine Umgebungsvariable (<code>.env</code>) verwaltet und ist nicht im Quellcode
                    enthalten.
                </small>
            </p>
        </article>
    );
}
export default KiSeite;