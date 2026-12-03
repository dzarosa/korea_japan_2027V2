//Login für die Kostenabrechnung. Es gibt zwei Möglichkeiten: Anmeldung als Reiseteilnehmer oder als Administrator. Die Anmeldung erfolgt über die Funktion `anmelden` aus dem Sitzungskontext.

import { useState } from 'react';
import { USERS } from '../../integrationen/shared';
import { useSitzung } from '../../funcandreacts/SitzungKontex';

// Hilfsfunktion, um die Initialen eines Namens zu extrahieren. Sie nimmt den ersten Buchstaben jedes Teils des Namens und gibt die ersten beiden Buchstaben zurück.
function initialen(name: string): string {
    return name
        .split(' ')
        .map((teil) => teil[0])
        .join('')
        .substring(0, 2);
}
// Komponente für den Login-Bildschirm. Sie bietet die Möglichkeit, sich entweder als Reiseteilnehmer oder als Administrator anzumelden.
function Login(): React.JSX.Element {
    const { anmelden } = useSitzung();
    const [ausgewaehlt, setAusgewaehlt] = useState<string | null>(null);
    const [adminOffen, setAdminOffen] = useState<boolean>(false);
    const [passwort, setPasswort] = useState<string>('');
    const [adminName, setAdminName] = useState<string>('Administrator');
    const [adminPasswort, setAdminPasswort] = useState<string>('');
    const [fehler, setFehler] = useState<boolean>(false);
    // Filtert die Benutzerliste, um nur die Benutzer mit der Rolle 'user' zu erhalten.
    const benutzer = USERS.filter((user) => user.role === 'user');

    //Login des Teilnehmers
    const userLogin = (ereignis: React.FormEvent<HTMLFormElement>): void => {
        ereignis.preventDefault();
        if (!ausgewaehlt) return;
        if (!anmelden(ausgewaehlt, passwort)) {
            setFehler(true);
            return;
        }
        setFehler(false);
    };
    //Login des Administrators
    const adminLogin = (ereignis: React.FormEvent<HTMLFormElement>): void => {
        ereignis.preventDefault();
        if (!anmelden(adminName, adminPasswort)) {
            setFehler(true);
            return;
        }
        setFehler(false);
    };
    return (
        <section className="cost-login-wrap" aria-labelledby="login-title">
            <p className="cost-empty-icon" aria-hidden="true">
                🔐
            </p>
            <h3 id="login-title">Kostenabrechnung - Anmeldung</h3>
            <p>Wähle deinen Namen aus der Liste oder melde dich an.</p>
            <div className="login-grid">
                {benutzer.map((user) => (
                    <button
                        key={user.name}
                        type="button"
                        className="login-user-btn"
                        onClick={() => {
                            setAusgewaehlt(user.name);
                            setAdminOffen(false);
                            setFehler(false);
                            setPasswort('');
                        }}
                    >
                        <span className="lu-avatar" aria-hidden="true">
                            {initialen(user.name)}
                        </span>
                        <span className="lu-copy">
                            <span className="lu-name">{user.name}</span>
                            <span className="lu-role">Reiseteilnehmer</span>
                        </span>
                    </button>
                ))}
                <button
                    type="button"
                    className="login-user-btn admin-login-btn"
                    aria-controls="admin-login-form"
                    aria-expanded={adminOffen}
                    onClick={() => {
                        setAdminOffen((offen) => !offen);
                        setAusgewaehlt(null);
                        setFehler(false);
                    }}
                >
                    <span className="lu-avatar admin-avatar" aria-hidden="true">
                        A
                    </span>
                    <span className="lu-copy">
                        <span className="lu-name">Administrator</span>
                        <span className="lu-role">Admin-Zugang</span>
                    </span>
                </button>
            </div>

            <form id="admin-login-form" className="login-form" onSubmit={adminLogin} hidden={!adminOffen}>
                <label className="sr-only" htmlFor="login-name">
                    Benutzername
                </label>
                <input
                    type="text"
                    id="login-name"
                    autoComplete="username"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    required
                />
                <label className="sr-only" htmlFor="login-pass">
                    Passwort
                </label>
                <input
                    type="password"
                    id="login-pass"
                    autoComplete="current-password"
                    placeholder="Passwort"
                    value={adminPasswort}
                    onChange={(e) => setAdminPasswort(e.target.value)}
                    required
                />
                <output className="login-error" role="alert" hidden={!fehler}>
                    Benutzername oder Passwort falsch.
                </output>
                <button type="submit">Anmelden</button>
            </form>

            <form
                id="user-login-form"
                className="login-form"
                onSubmit={userLogin}
                hidden={ausgewaehlt === null}
            >
                <label className="sr-only" htmlFor="login-name-user">
                    Benutzername
                </label>
                <input type="text" id="login-name-user" autoComplete="username" value={ausgewaehlt ?? ''} readOnly />
                <label className="sr-only" htmlFor="login-pass-user">
                    Passwort
                </label>
                <input
                    type="password"
                    id="login-pass-user"
                    autoComplete="current-password"
                    placeholder="Passwort"
                    value={passwort}
                    onChange={(e) => setPasswort(e.target.value)}
                    required
                />
                <output className="login-error" role="alert" hidden={!fehler}>
                    Passwort falsch.
                </output>
                <button type="submit">Anmelden</button>
                <button
                    type="button"
                    className="login-toggle"
                    onClick={() => {
                        setAusgewaehlt(null);
                        setFehler(false);
                    }}
                >
                    Zurück zur Liste
                </button>
            </form>
        </section>
    );
}

export default Login;