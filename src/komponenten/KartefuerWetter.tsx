// Wetter-Anzeige für einen Reiseort. REST-API: Open-Meteo.
// Behandelt loading (Skeleton), success (Karte) und error.

import { useWetter } from '../funcandreacts/useWetter';
import { wetterBeschreibung, wetterDatumLabel } from '../integrationen/wetter';

interface KartefuerWetterProps {
    ort: string;
    lat: number;
    lng: number;
}

function temperaturBalken(
    min: number,
    max: number,
    wochenMin: number,
    wochenMax: number,
): { left: string; width: string } {
    const spanne = wochenMax - wochenMin;
    if (spanne <= 0) return { left: '0%', width: '100%' };

    const left = ((min - wochenMin) / spanne) * 100;
    const width = Math.max(((max - min) / spanne) * 100, 8);
    return { left: `${left}%`, width: `${Math.min(width, 100 - left)}%` };
}

function KartefuerWetter({ ort, lat, lng }: KartefuerWetterProps): React.JSX.Element {
    const { status, wetter, fehler, neuLaden } = useWetter(ort, lat, lng);

    if (status === 'loading') {
        return (
            <section className="wetter-karte" aria-label={`Wetter für ${ort} wird geladen`}>
                <h3 className="sec-divider">Wetter vor Ort</h3>
                <div className="wetter-skeleton" aria-hidden="true">
                    <span className="sk-hero" />
                    <span className="sk-reihe">
                        {Array.from({ length: 5 }, (_, index) => (
                            <span className="sk-karte" key={index} />
                        ))}
                    </span>
                </div>
                <p className="wetter-hinweis" role="status">Wetterdaten werden geladen …</p>
            </section>
        );
    }

    if (status === 'error' || !wetter) {
        return (
            <section className="wetter-karte" aria-label={`Wetter für ${ort}`}>
                <h3 className="sec-divider">Wetter vor Ort</h3>
                <p className="wetter-fehler" role="alert">
                    Wetterdaten konnten nicht geladen werden{fehler ? `: ${fehler}` : '.'}
                </p>
                <button type="button" className="btn btn-center" onClick={neuLaden}>
                    Erneut versuchen
                </button>
            </section>
        );
    }

    const aktuell = wetterBeschreibung(wetter.aktuell.code);
    const wochenMin = Math.min(...wetter.tage.map((tag) => tag.min));
    const wochenMax = Math.max(...wetter.tage.map((tag) => tag.max));

    return (
        <section className="wetter-karte" aria-label={`Aktuelles Wetter für ${wetter.ort}`}>
            <h3 className="sec-divider">Wetter vor Ort</h3>

            <div className="wetter-aktuell">
                <span className="wetter-icon" aria-hidden="true">
                    {aktuell.icon}
                </span>
                <p className="wetter-temperatur">
                    {Math.round(wetter.aktuell.temperatur)}
                    <span className="wetter-einheit">°C</span>
                </p>
                <div className="wetter-details">
                    <p className="wetter-lage">
                        <strong>{aktuell.text}</strong> in {wetter.ort}
                    </p>
                    <p className="wetter-meta">
                        <span className="wetter-chip">
                            Gefühlt {Math.round(wetter.aktuell.gefuehlt)}°C
                        </span>
                        <span className="wetter-chip">
                            Wind {Math.round(wetter.aktuell.wind)} km/h
                        </span>
                    </p>
                </div>
            </div>

            <ul className="wetter-tage" aria-label="Vorhersage ab heute am Zielort">
                {wetter.tage.map((tag, index) => {
                    const beschreibung = wetterBeschreibung(tag.code);
                    const balken = temperaturBalken(tag.min, tag.max, wochenMin, wochenMax);
                    return (
                        <li
                            key={tag.datum}
                            className={`wetter-tag${index === 0 ? ' heute' : ''}`}
                        >
                            <span className="wt-datum">
                                {index === 0 ? 'Heute' : wetterDatumLabel(tag.datum)}
                            </span>
                            <span
                                className="wt-icon"
                                aria-hidden="true"
                                title={beschreibung.text}
                            >
                                {beschreibung.icon}
                            </span>
                            <span className="sr-only">{beschreibung.text}, </span>
                            <span className="wt-temp">
                                <span className="wt-min">{Math.round(tag.min)}°</span>
                                <span className="wt-max">{Math.round(tag.max)}°</span>
                            </span>
                            <span className="wt-balken" aria-hidden="true">
                                <span
                                    className="wt-balken-fill"
                                    style={{ left: balken.left, width: balken.width }}
                                />
                            </span>
                            <span className="wt-regen">
                                <span className="sr-only">Niederschlagswahrscheinlichkeit: </span>
                                <span aria-hidden="true">💧</span> {tag.regenWahrscheinlichkeit}%
                            </span>
                        </li>
                    );
                })}
            </ul>

            <p className="wetter-quelle">
                <small>
                    Live-Daten:{' '}
                    <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">
                        Open-Meteo API
                    </a>
                </small>
            </p>
        </section>
    );
}

export default KartefuerWetter;
