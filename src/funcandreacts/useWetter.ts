// Lädt Wetterdaten von Open-Meteo und behandelt die drei Zustände
// loading, success und error aus Modul 04.

import { useCallback, useEffect, useRef, useState } from 'react';
import { ladeWetter } from '../integrationen/wetter';
import type { WetterDaten } from '../integrationen/wetter';

export type Ladestatus = 'loading' | 'success' | 'error';

interface UseWetterErgebnis {
    status: Ladestatus;
    wetter: WetterDaten | null;
    fehler: string | null;
    neuLaden: () => void;
}

// Lädt das Wetter für einen Ort und bricht veraltete Anfragen ab.
export function useWetter(ort: string, lat: number, lng: number): UseWetterErgebnis {
    const [status, setStatus] = useState<Ladestatus>('loading');
    const [wetter, setWetter] = useState<WetterDaten | null>(null);
    const [fehler, setFehler] = useState<string | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const laden = useCallback((): void => {
        abortRef.current?.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        setStatus('loading');
        setFehler(null);

        ladeWetter(ort, lat, lng, controller.signal)
            .then((daten) => {
                if (controller.signal.aborted) return;
                setWetter(daten);
                setStatus('success');
            })
            .catch((err: unknown) => {
                if (controller.signal.aborted) return;
                setFehler(
                    err instanceof Error ? err.message : 'Wetter konnte nicht geladen werden.',
                );
                setStatus('error');
            });
    }, [ort, lat, lng]);

    useEffect(() => {
        laden();
        return () => abortRef.current?.abort();
    }, [laden]);

    return { status, wetter, fehler, neuLaden: laden };
}
