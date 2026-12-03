// Navigation als vertikale Leiste auf der linken Seite 
// Enthält die Reisetage, die Kostenabrechnung und — nur nach erfolgreichem Login — den Reiter „KI-Briefing"
import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { DAYS } from '../daten/route';
import { useSitzung } from '../funcandreacts/SitzungKontex';

//Hilfsfunktion, um ein Datum im Format "dd.mm.yyyy" in das ISO-Format "yyyy-mm-dd" zu konvertieren
function zuISODatum(datum: string): string {
    const [tag, monat, jahr] = datum.split('.');
    return `${jahr}-${monat}-${tag}`;
}
// Komponente für die Navigation
function Navigation(): React.JSX.Element {
    const { angemeldet } = useSitzung();
    const { pathname } = useLocation();
    const listenRef = useRef<HTMLUListElement>(null);
    // Aktiven Eintrag in der vertikalen Leiste sichtbar halten
    useEffect(() => {
        listenRef.current
            ?.querySelector('.day-btn.active')
            ?.scrollIntoView({ block: 'nearest' });
    }, [pathname]);
    return (
        <nav className="timeline-wrap" aria-label="Reisetage und Kostenabrechnung">
            <ul className="timeline" id="timeline" ref={listenRef}>
                {DAYS.map((tag) => (
                    <li key={tag.id}>
                        <NavLink
                            to={`/tag/${tag.id}`}
                            className={({ isActive }) => `day-btn${isActive ? ' active' : ''}`}
                            aria-label={`${tag.num}, ${tag.date}, ${tag.city}`}
                        >
                            <span className="d-num">{tag.num}</span>
                            <time className="d-date" dateTime={zuISODatum(tag.date)}>
                                {tag.date}
                            </time>
                            <span className="d-city">{tag.city}</span>
                        </NavLink>
                    </li>
                ))}
                <li>
                    <NavLink
                        to="/kosten"
                        className={({ isActive }) => `day-btn cost-tab-btn${isActive ? ' active' : ''}`}
                    >
                        <span className="d-num">€</span>
                        <span className="d-date">Kosten</span>
                        <span className="d-city">Abrechnung</span>
                    </NavLink>
                </li>
                {angemeldet && (
                    <li>
                        <NavLink
                            to="/ki-briefing"
                            className={({ isActive }) => `day-btn ki-tab-btn${isActive ? ' active' : ''}`}
                        >
                            <span className="d-num" aria-hidden="true">✦</span>
                            <span className="d-date">KI-Briefing</span>
                            <span className="d-city">Reise-Assistent</span>
                        </NavLink>
                    </li>
                )}
            </ul>
        </nav>
    );
}
export default Navigation;
