// Leaflet-Karte der Reiseroute (unveränderte Kartenlogik aus dem bisherigen
// Zeigt Marker und Routenlinien des ausgewählten Tages; ohne Tagesauswahl
// wird die Gesamtübersicht gezeigt

import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LOC } from '../daten/route';
import { useBesucht } from '../funcandreacts/BesuchtKontext';
import { useKarten } from '../funcandreacts/KartenKontext';
import type { ItineraryDay, LocationPoint, TransportMode } from '../types';
// Farben und Bezeichnungen für Transportmittel
const MODE_COLORS: Record<TransportMode, string> = {
    walk: '#27ae60',
    metro: '#2980b9',
    train: '#8e44ad',
    car: '#e74c3c',
    bus: '#f39c12',
    shinkansen: '#e84393',
    plane: '#00cec9',
    shuttle: '#636e72',
};
// Diverse Farben für die Ortstypen auf der Karte
const MARKER_COLORS: Record<string, string> = {
    hotel: '#d35400', airport: '#e74c3c', station: '#8e44ad', temple: '#27ae60',
    palace: '#f39c12', museum: '#2980b9', park: '#27ae60', beach: '#3478b9',
    shopping: '#c2387b', viewpoint: '#8e44ad', culture: '#147d70', food: '#b85d12',
    nature: '#238b45', memorial: '#626c76', castle: '#a93226', amusement: '#c44b52',
    spa: '#008b8b', activity: '#9a7610', transport: '#5b4dc4', fortress: '#59636b',
    hike: '#008c72', street: '#b03a2e', nightlife: '#2d3436', market: '#a9523b',
};

//Definierte Marker-Icons für die Stopps auf der Karte
function getIcon(type: string, num: string | number, visited: boolean): L.DivIcon {
    const color = visited ? '#218838' : MARKER_COLORS[type] ?? '#2c7873';
    const check = visited
        ? '<span class="sr-only">besucht</span><span aria-hidden="true">✓</span>'
        : '';
    return L.divIcon({
        className: 'custom-marker',
        html: `<span class="map-marker" style="--marker-color:${color}">${num}${check}</span>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
    });
}
// HTML-Entities escapen, um XSS zu verhindern
function esc(value: unknown): string {
    const entities: Record<string, string> = {
        '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;',
    };
    return String(value ?? '').replace(/[<>&"']/g, (character) => entities[character]);
}
// Berechnet die Luftlinien-Distanz zwischen zwei Punkten in km
export function haversine(a: LocationPoint, b: LocationPoint): number {
    const radius = 6371;
    const dLat = ((b.lat - a.lat) * Math.PI) / 180;
    const dLng = ((b.lng - a.lng) * Math.PI) / 180;
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return Math.round(radius * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)) * 10) / 10;
}
interface KarteProps {
    tag: ItineraryDay | null;
}
function Karte({ tag }: KarteProps): React.JSX.Element {
    const containerRef = useRef<HTMLElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const layerRef = useRef<{ linien: L.Polyline[]; marker: L.Marker[] }>({
        linien: [],
        marker: [],
    });
    const { besucht } = useBesucht();
    const { registriere } = useKarten();
    // Karte initialisieren
    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;
        const karte = L.map(containerRef.current, { zoomControl: false }).setView([36.5, 128.5], 6);
        L.control.zoom({ position: 'bottomright' }).addTo(karte);
        L.tileLayer('https://tile.openstreetmap.de/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxZoom: 19,
        }).addTo(karte);
        mapRef.current = karte;
        return () => {
            karte.remove();
            mapRef.current = null;
        };
    }, []);
    // Kartenaktionen für andere Komponenten
    useEffect(() => {
        registriere({
            flyTo: (lat: number, lng: number, zoom: number): void => {
                const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                mapRef.current?.flyTo([lat, lng], zoom, { duration: reducedMotion ? 0 : 1.2 });
            },
            zentrieren: (): void => {
                const karte = mapRef.current;
                if (!karte || !tag) return;
                const grenzen = tag.stops
                    .map((stopp) => LOC[stopp])
                    .filter((ort): ort is LocationPoint => Boolean(ort))
                    .map((ort) => [ort.lat, ort.lng] as [number, number]);
                if (grenzen.length > 0) karte.fitBounds(grenzen, { padding: [60, 60], maxZoom: 14 });
            },
        });
    }, [registriere, tag]);
    // Markerierung und Linien für die Stopps des ausgewählten Tages
    useEffect(() => {
        const karte = mapRef.current;
        if (!karte) return;
        layerRef.current.linien.forEach((linie) => karte.removeLayer(linie));
        layerRef.current.marker.forEach((marker) => karte.removeLayer(marker));
        layerRef.current = { linien: [], marker: [] };
        // Ohne Tagesauswahl (Kosten / KI): Gesamtübersicht
        if (!tag) {
            karte.setView([35.68, 139.76], 5);
            return;
        }
        const grenzen: [number, number][] = [];
        // Marker für alle Stopps des Tages
        tag.stops.forEach((stopp, index) => {
            const ort = LOC[stopp];
            if (!ort) return;
            grenzen.push([ort.lat, ort.lng]);
            const istHotel = ort.t === 'hotel';
            const num = istHotel ? 'H' : index + 1;
            const visited = besucht[stopp] === true;
            const marker = L.marker([ort.lat, ort.lng], {
                icon: getIcon(ort.t, num, visited),
                keyboard: true,
                title: stopp,
                alt: `Kartenmarker für ${stopp}`,
            })
                .addTo(karte)
                .bindPopup(
                    `<strong>${esc(stopp)}</strong>${visited ? ' - besucht' : ''}<br><small>${esc(
                        ort.t.toUpperCase(),
                    )}</small><p>${esc(tag.det[index] ?? '')}</p>`,
                );
            layerRef.current.marker.push(marker);
        });
        // Verbindungslinien zwischen den Stopps
        for (let index = 0; index < tag.stops.length - 1; index += 1) {
            const a = LOC[tag.stops[index]];
            const b = LOC[tag.stops[index + 1]];
            if (!a || !b) continue;
            const mode = tag.modes[index] ?? 'walk';
            const linie = L.polyline(
                [
                    [a.lat, a.lng],
                    [b.lat, b.lng],
                ],
                {
                    color: MODE_COLORS[mode],
                    weight: 4,
                    opacity: 0.85,
                    dashArray: mode === 'walk' ? '8,6' : undefined,
                },
            ).addTo(karte);
            layerRef.current.linien.push(linie);
        }
        if (grenzen.length > 0) karte.fitBounds(grenzen, { padding: [60, 60], maxZoom: 14 });
    }, [tag, besucht]);
    return (
        <section className="map-wrap" aria-labelledby="map-title">
            <h2 className="sr-only" id="map-title">
                Interaktive Karte der Reiseroute
            </h2>
            <section id="map" aria-label="Kartenansicht" ref={containerRef} />
            <StadtButtons />
            <aside className="legend" aria-labelledby="legend-title">
                <h3 className="sr-only" id="legend-title">
                    Verkehrsmittel
                </h3>
                <ul>
                    <li className="legend-item">
                        <span className="legend-line legend-walk" aria-hidden="true"></span>Fußweg
                    </li>
                    <li className="legend-item">
                        <span className="legend-line legend-metro" aria-hidden="true"></span>U-Bahn
                    </li>
                    <li className="legend-item">
                        <span className="legend-line legend-train" aria-hidden="true"></span>Shinkansen / Bahn
                    </li>
                    <li className="legend-item">
                        <span className="legend-line legend-car" aria-hidden="true"></span>Auto / Taxi
                    </li>
                    <li className="legend-item">
                        <span className="legend-line legend-bus" aria-hidden="true"></span>Bus / Shuttle
                    </li>
                    <li className="legend-item">
                        <span className="legend-line legend-plane" aria-hidden="true"></span>Flug
                    </li>
                </ul>
            </aside>
        </section>
    );
}
//Schnellzugriff über der Karte
function StadtButtons(): React.JSX.Element {
    const { aktionen } = useKarten();
    const ziele: { name: string; lat: number; lng: number; zoom: number }[] = [
        { name: 'Seoul', lat: 37.57, lng: 126.98, zoom: 12 },
        { name: 'Busan', lat: 35.18, lng: 129.08, zoom: 12 },
        { name: 'Osaka', lat: 34.67, lng: 135.5, zoom: 12 },
        { name: 'Tokio', lat: 35.68, lng: 139.76, zoom: 11 },
    ];
    return (
        <nav className="map-overlay" aria-label="Karte auf eine Stadt zentrieren">
            {ziele.map((ziel) => (
                <button
                    key={ziel.name}
                    type="button"
                    onClick={() => aktionen?.flyTo(ziel.lat, ziel.lng, ziel.zoom)}
                >
                    {ziel.name}
                </button>
            ))}
        </nav>
    );
}
export default Karte;