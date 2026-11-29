// Google-Drive-Synchronisation über den Google-Apps-Script-Endpunkt.
// Unveränderte Fachlogik aus dem bisherigen Projekt (JSONP wegen CORS),

import {
    GAS_URL,
    errorMessage,
    getCostData,
    getSession,
    normaliseCostData,
    saveCostData,
    setSyncStatus,
} from './shared';
import type { CostData } from '../types';

/**
 * Daten über JSONP aus Google Apps Script laden.
 * Vermeidet den CORS-Fehler beim direkten fetch().
 */
export function readCloudData(): Promise<CostData> {
    return new Promise((resolve, reject) => {
        const callback = `cloudCb_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const target = window as unknown as Record<string, unknown>;
        const script = document.createElement('script');
        let completed = false;

        const finish = (error?: Error, data?: unknown): void => {
            if (completed) return;
            completed = true;
            window.clearTimeout(timeout);
            script.remove();
            delete target[callback];
            if (error) {
                reject(error);
            } else {
                resolve(normaliseCostData(data));
            }
        };

        const timeout = window.setTimeout(() => {
            finish(new Error('Zeitüberschreitung beim Laden von Google Apps Script.'));
        }, 15000);

        target[callback] = (data: unknown) => {
            finish(undefined, data);
        };

        script.onerror = () => {
            finish(new Error('Google Apps Script nicht erreichbar.'));
        };

        script.src = `${GAS_URL}?callback=${encodeURIComponent(callback)}&t=${Date.now()}`;
        document.head.appendChild(script);
    });
}

// Führt zwei Listen zusammen und vermeidet Duplikate
function mergeRecords<T extends object>(local: T[], cloud: T[], keys: (keyof T)[]): T[] {
    const result = [...local];
    const fingerprint = (item: T): string => keys.map((key) => String(item[key] ?? '')).join('|');
    const seen = new Set(result.map(fingerprint));
    cloud.forEach((item) => {
        const key = fingerprint(item);
        if (!seen.has(key)) {
            result.push(item);
            seen.add(key);
        }
    });
    return result;
}

// Prüft beim Start, ob Cloud-Daten vorhanden sind
export async function autoSyncOnLoad(): Promise<CostData | null> {
    try {
        const cloudData = await readCloudData();
        const localData = getCostData();

        if ((cloudData.lastModified ?? 0) <= (localData.lastModified ?? 0)) {
            return null;
        }

        const message =
            'Neuere Daten in Google Drive gefunden.\n\n' +
            'Sollen die lokalen Daten aktualisiert werden?';

        if (window.confirm(message)) {
            saveCostData(cloudData);
            setSyncStatus({ lastSync: Date.now(), source: 'cloud' });
            return cloudData;
        }
        return null;
    } catch (error) {
        console.info('Automatische Synchronisation nicht verfügbar.', error);
        return null;
    }
}

/* Lädt lokale Daten in Google Drive hoch */
export async function pushToCloud(): Promise<string> {
    const data = getCostData();
    data.lastModified = Date.now();
    data.modifiedBy = getSession().name ?? 'Unbekannt';
    saveCostData(data);

    const counts = `${data.expenses.length} Kosten, ${data.transfers.length} Überweisungen`;
    if (!window.confirm(`In Google Drive speichern?\n\nEnthält: ${counts}\n\nOK = Hochladen`)) {
        throw new Error('abgebrochen');
    }

    try {
        await fetch(`${GAS_URL}?t=${Date.now()}`, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: JSON.stringify(data),
            cache: 'no-store',
        });
        setSyncStatus({ lastSync: Date.now(), source: 'local' });
        return 'Daten wurden an Google Drive gesendet.';
    } catch (error) {
        // Fallback für Fälle, in denen fetch durch CORS blockiert wird
        const payload = new Blob([JSON.stringify(data)], { type: 'text/plain;charset=UTF-8' });
        if (!navigator.sendBeacon(`${GAS_URL}?t=${Date.now()}`, payload)) {
            throw new Error(`Verbindung zu Google Apps Script fehlgeschlagen: ${errorMessage(error)}`);
        }
        setSyncStatus({ lastSync: Date.now(), source: 'local' });
        return 'Daten wurden per Fallback an Google Drive gesendet.';
    }
}

/* Lädt Daten aus Google Drive und bietet Ersetzen oder Zusammenführen an */
export async function pullFromCloud(): Promise<CostData> {
    const cloudData = await readCloudData();
    const localData = getCostData();

    const cloudDate = cloudData.lastModified
        ? new Date(cloudData.lastModified).toLocaleString('de-DE')
        : 'unbekannt';

    const replace = window.confirm(
        `Cloud-Daten vom ${cloudDate} laden?\n\n` +
        `Cloud: ${cloudData.expenses.length} Kosten, ` +
        `${cloudData.transfers.length} Überweisungen\n` +
        `Lokal: ${localData.expenses.length} Kosten, ` +
        `${localData.transfers.length} Überweisungen\n\n` +
        'OK = Cloud ersetzt lokale Daten\n' +
        'Abbrechen = Daten zusammenführen',
    );

    const merged: CostData = replace
        ? cloudData
        : {
            expenses: mergeRecords(localData.expenses, cloudData.expenses, [
                'desc',
                'amount',
                'payer',
                'date',
            ]),
            transfers: mergeRecords(localData.transfers, cloudData.transfers, [
                'desc',
                'amount',
                'from',
                'to',
                'date',
            ]),
            currency: cloudData.currency || localData.currency,
            lastModified: Date.now(),
            modifiedBy: getSession().name ?? 'Unbekannt',
        };

    saveCostData(merged);
    setSyncStatus({ lastSync: Date.now(), source: 'cloud' });
    return merged;
}