import { useState } from 'react';
import { DAYS, LOC } from './daten/route';
import WetterKarte from './komponenten/KartefuerWetter';
import Kopf from './komponenten/Kopf';

function isoDatum(datum: string): string {
    return datum.split('.').reverse().join('-');
}

export default function App(): React.JSX.Element {
    const [tagIndex, setTagIndex] = useState(0);
    const tag = DAYS[tagIndex];
    const wetterOrt = tag.stops[0];
    const wetterPunkt = LOC[wetterOrt];

    return (
        <>
            <Kopf />
            <nav className="timeline-wrap" aria-label="Reisetage">
                <ul className="timeline">
                    {DAYS.map((reisetag, index) => (
                        <li key={reisetag.id}>
                            <button
                                type="button"
                                className={index === tagIndex ? 'day-btn active' : 'day-btn'}
                                aria-current={index === tagIndex ? 'true' : undefined}
                                onClick={() => setTagIndex(index)}
                            >
                                <span className="d-num">{reisetag.num}</span>
                                <time className="d-date" dateTime={isoDatum(reisetag.date)}>
                                    {reisetag.date}
                                </time>
                                <span className="d-city">{reisetag.city}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
            <main className="day-content active reise-inhalt">
                <header className="day-header">
                    <p className="day-sub">{tag.city}</p>
                    <h2>{tag.title}</h2>
                    <time className="day-date" dateTime={isoDatum(tag.date)}>{tag.date}</time>
                </header>
                <div className="reise-details">
                    <section aria-labelledby="route-titel">
                        <h3 className="sec-divider" id="route-titel">Tagesroute</h3>
                        <ol className="route-list">
                            {tag.stops.map((ort, index) => (
                                <li className="route-item" key={`${tag.id}-${index}`}>
                                    <span className="route-connector" aria-hidden="true" />
                                    <span
                                        className={ort === tag.hotel ? 'route-num hotel' : 'route-num'}
                                        aria-hidden="true"
                                    >
                                        {index + 1}
                                    </span>
                                    <div className="route-body">
                                        <h4 className="route-name">{ort}</h4>
                                        <p className="route-desc">{tag.det[index]}</p>
                                        {tag.trans[index] && (
                                            <p className="route-time">
                                                {[tag.trans[index], tag.tim[index]].filter(Boolean).join(' · ')}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>
                    {wetterPunkt && (
                        <WetterKarte
                            key={wetterOrt}
                            ort={wetterOrt}
                            lat={wetterPunkt.lat}
                            lng={wetterPunkt.lng}
                        />
                    )}
                </div>
            </main>
        </>
    );
}
