import { LOC } from '../daten/route';
import { useBesucht } from '../funcandreacts/BesuchtKontext';
import { useKarten, type KartenAktionen } from '../funcandreacts/KartenKontext';
import { useSitzung } from '../funcandreacts/SitzungKontex';
import KartefuerWetter from './KartefuerWetter';
import { haversine } from './Karte';
import type { ItineraryDay, TransportMode } from '../types';

// Transportmittelbennenung 
const MODE_LABELS: Record<TransportMode, string> = {
    walk: 'Fußweg',
    metro: 'U-Bahn',
    train: 'Zug',
    car: 'Auto/Taxi',
    bus: 'Bus',
    shinkansen: 'Shinkansen',
    plane: 'Flug',
    shuttle: 'Shuttle',
};
// Link für Kakao Maps (Korea) und Google Maps (Japan) generieren
function buildKakaoLink(stopp: string, lat: number, lng: number): string {
    return `https://map.kakao.com/link/to/${encodeURIComponent(stopp)},${lat},${lng}`;
}
function buildGoogleLinkTo(lat: number, lng: number): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=transit`;
}
function buildGoogleLink(stopps: string[]): string {
    const coords = stopps.flatMap((stopp) => {
        const ort = LOC[stopp];
        return ort ? [`${ort.lat},${ort.lng}`] : [];
    });
    if (coords.length < 2) return 'https://www.google.com/maps';
    let url = `https://www.google.com/maps/dir/?api=1&origin=${coords[0]}&destination=${coords.at(
        -1,
    )}&travelmode=transit`;
    if (coords.length > 2) url += `&waypoints=${coords.slice(1, -1).join('|')}`;
    return url;
}
// Format TT.MM.JJJJ in ISO umwandeln 
function zuISODatum(datum: string): string {
    const [tag, monat, jahr] = datum.split('.');
    return `${jahr}-${monat}-${tag}`;
}
interface ReisedetailsProps {
    tag: ItineraryDay;
}
function Reisedetails({ tag }: ReisedetailsProps): React.JSX.Element {
    const { istAdmin } = useSitzung();
    const { istBesucht, besuchtUmschalten } = useBesucht();
    const { aktionen } = useKarten();
    // Gesamtstrecke und Distanzen zwischen den Stopps berechnen
    let gesamtDistanz = 0;
    const distanzen = tag.stops.map((stopp, index) => {
        if (index === 0) return 0;
        const vorher = LOC[tag.stops[index - 1]];
        const aktuell = LOC[stopp];
        if (!vorher || !aktuell) return 0;
        const wert = haversine(vorher, aktuell);
        gesamtDistanz += wert;
        return wert;
    });
    const wetterOrt = LOC[tag.stops[0]];
    return (
        <article className="day-content active" aria-labelledby={`title-${tag.id}`}>
            <header className="day-header">
                <h2 id={`title-${tag.id}`}>{tag.title}</h2>
                <p className="day-sub">{tag.city}</p>
                <p className="day-date">
                    <time dateTime={zuISODatum(tag.date)}>{tag.date}</time> · {tag.num}
                </p>
            </header>
            <ul className="badges" aria-label="Unterkunft">
                <li className="badge badge-hotel">{tag.hotel}</li>
            </ul>

            <section aria-labelledby={`route-title-${tag.id}`}>
                <h3 className="sec-divider" id={`route-title-${tag.id}`}>
                    Route &amp; Sehenswürdigkeiten
                </h3>
                <ol className="route-list">
                    {tag.stops.map((stopp, index) => {
                        const ort = LOC[stopp];
                        const istHotel = ort?.t === 'hotel';
                        const num = istHotel ? 'H' : index + 1;
                        const mode = tag.modes[index - 1];
                        const visited = istBesucht(stopp);
                        return (
                            <li className="route-item" key={stopp}>
                                <span className="route-connector" aria-hidden="true"></span>
                                <span
                                    className={`route-num${istHotel ? ' hotel' : ''}${visited ? ' visited' : ''}`}
                                    aria-hidden="true"
                                >
                                    {num}
                                </span>
                                <section className="route-body" aria-labelledby={`stop-${tag.id}-${index}`}>
                                    <h4 className="route-name" id={`stop-${tag.id}-${index}`}>
                                        {visited && <span className="sr-only">Besucht: </span>}
                                        {stopp}
                                    </h4>
                                    <p className="route-desc">
                                        {tag.det[index] ?? ''}
                                        {distanzen[index] > 0 && <strong> · ca. {distanzen[index]} km</strong>}
                                    </p>
                                    {tag.trans[index] && (
                                        <p className={`transport-tag${mode ? ` t-${mode}` : ''}`}>
                                            {mode ? `${MODE_LABELS[mode]}: ` : ''}
                                            {tag.trans[index]}
                                        </p>
                                    )}
                                    {tag.tim[index] && <p className="route-time">Dauer: {tag.tim[index]}</p>}
                                    <StoppAktionen
                                        stopp={stopp}
                                        tag={tag}
                                        visited={visited}
                                        istHotel={Boolean(istHotel)}
                                        istAdmin={istAdmin}
                                        onBesuchtUmschalten={besuchtUmschalten}
                                    />
                                </section>
                            </li>
                        );
                    })}
                </ol>
            </section>

            <aside className="dist-summary" aria-label="Geschätzte Gesamtstrecke">
                <p>
                    <strong>Gesamtstrecke (Luftlinie):</strong> ca.{' '}
                    {Math.round(gesamtDistanz * 10) / 10} km
                </p>
                <small>Die tatsächliche Route kann abweichen.</small>
            </aside>
            <nav className="actions" aria-label={`Kartenaktionen für ${tag.num}`}>
                {tag.jp && (
                    <a
                        className="btn btn-maps-jp"
                        href={buildGoogleLink(tag.stops)}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Tagesroute in Google Maps öffnen
                    </a>
                )}
                <KarteZentrierenButton aktionen={aktionen} />
            </nav>

            {wetterOrt && <KartefuerWetter ort={tag.stops[0]} lat={wetterOrt.lat} lng={wetterOrt.lng} />}
        </article>
    );
}
interface StoppAktionenProps {
    stopp: string;
    tag: ItineraryDay;
    visited: boolean;
    istHotel: boolean;
    istAdmin: boolean;
    onBesuchtUmschalten: (ort: string) => void;
}
//Aktionsbuttons eines Stopps: Besucht-Markierung (Admin) und Kartenlinks 
function StoppAktionen({
    stopp,
    tag,
    visited,
    istHotel,
    istAdmin,
    onBesuchtUmschalten,
}: StoppAktionenProps): React.JSX.Element {
    const ort = LOC[stopp];
    return (
        <nav className="route-actions" aria-label={`Aktionen für ${stopp}`}>
            {istAdmin && (
                <button
                    type="button"
                    className={`btn visit-btn${visited ? ' is-visited' : ''}`}
                    aria-pressed={visited}
                    onClick={() => onBesuchtUmschalten(stopp)}
                >
                    {visited ? 'Als nicht besucht markieren' : 'Als besucht markieren'}
                </button>
            )}
            {ort && !istHotel && tag.kr && (
                <a
                    className="btn btn-maps-kr"
                    href={buildKakaoLink(stopp, ort.lat, ort.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${stopp} in Kakao Maps öffnen`}
                >
                    Kakao Maps
                </a>
            )}
            {ort && !istHotel && tag.jp && (
                <a
                    className="btn btn-maps-jp"
                    href={buildGoogleLinkTo(ort.lat, ort.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${stopp} in Google Maps öffnen`}
                >
                    Google Maps
                </a>
            )}
        </nav>
    );
}
interface KarteZentrierenButtonProps {
    aktionen: KartenAktionen | null;
}
// Zentriert die Karte erneut auf den ausgewählten Tag
function KarteZentrierenButton({ aktionen }: KarteZentrierenButtonProps): React.JSX.Element {
    return (
        <button type="button" className="btn btn-center" onClick={() => aktionen?.zentrieren()}>
            Karte zentrieren
        </button>
    );
}
export default Reisedetails;