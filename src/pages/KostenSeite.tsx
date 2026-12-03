// Seite für die Reisekostenabrechnung. Zeigt je nach Rolle des Benutzers das Admin- oder Benutzer-Dashboard an. Wenn der Benutzer nicht angemeldet ist, wird der Login-Bildschirm angezeigt.
import { useSitzung } from '../funcandreacts/SitzungKontex';
import AdminDashboard from '../komponenten/kosten/AdminDashbord';
import BenutzerDashboard from '../komponenten/kosten/BenutzerDashboard';
import LoginBildschirm from '../komponenten/kosten/Login';

function KostenSeite(): React.JSX.Element {
    const { sitzung, angemeldet, istAdmin } = useSitzung();

    return (
        <article className="day-content active cost-panel" aria-label="Reisekostenabrechnung">
            <section id="cost-app" aria-label="Kostenverwaltung">
                {!angemeldet ? (
                    <LoginBildschirm />
                ) : istAdmin ? (
                    <AdminDashboard key={sitzung.name} />
                ) : (
                    <BenutzerDashboard key={sitzung.name} />
                )}
            </section>
        </article>
    );
}

export default KostenSeite;