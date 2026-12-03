// Datei-Export/-Import der Reisedaten (Backup als HTML mit eingebetteten Daten. Fachlogik unverändert aus dem bisherigen Projekt (ESA 1) übernommen.
import { errorMessage, getCostData, normaliseCostData, saveCostData, todayStr } from './shared';
import type { CostData } from '../types';

/* Lädt eine Datei im Browser herunter */
function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
//Speichert die aktuelle HTML-Seite inkl.Daten
export function saveFileWithData(): void {
    const data = getCostData();
    let html = `<!DOCTYPE html>\n${document.documentElement.outerHTML}`;
    html = html.replace(/<script>window\.__EMBEDDED_DATA__=.*?<\/script>\s*/g, '');
    const dataScript = `<script>window.__EMBEDDED_DATA__=${JSON.stringify(data)};<\/script>`;
    html = html.replace('<head>', `<head>\n${dataScript}`);
    downloadBlob(
        new Blob([html], { type: 'text/html' }),
        'Korea_Japan_Reiseplan_2027_MIT_DATEN.html',
    );
    window.alert('Datei wurde gespeichert.');
}
// Exportiert die Kostendaten als JSON-Datei
export function exportJSON(): void {
    const blob = new Blob([JSON.stringify(getCostData(), null, 2)], {
        type: 'application/json',
    });
    downloadBlob(blob, `Reisedaten_Export_${todayStr()}.json`);
}
//Importiert eine JSON-Datei und überschreibt die Daten
export function importJSON(onImported: (data: CostData) => void): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.addEventListener(
        'change',
        () => {
            const file = input.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                try {
                    const data = normaliseCostData(JSON.parse(String(reader.result)));
                    if (
                        window.confirm('Daten importieren? Bestehende lokale Daten werden überschrieben.')
                    ) {
                        saveCostData(data);
                        window.alert('Daten erfolgreich importiert.');
                        onImported(data);
                    }
                } catch (error) {
                    window.alert(`Ungültige JSON-Datei: ${errorMessage(error)}`);
                }
            });
            reader.readAsText(file);
        },
        { once: true },
    );
    input.click();
}
//Prüfen, ob eine gespeicherte HTML-Datei die eingebetteten Reisedaten enthält und diese laden
export function pruefeEingebetteteDaten(): CostData | null {
    const embeddedData = window.__EMBEDDED_DATA__;
    if (
        embeddedData &&
        window.confirm('Eingebettete Reisedaten laden? Lokale Daten werden überschrieben.')
    ) {
        saveCostData(embeddedData);
        return normaliseCostData(embeddedData);
    }
    return null;
}