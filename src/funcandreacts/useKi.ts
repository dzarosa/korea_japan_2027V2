// KI-Logik mit Streaming, Loading-State und Error Handling (Modul 05). Wird vom Reise-Chat und vom
// Briefing-Generator gemeinsam genutzt.
import { useCallback, useRef, useState } from 'react';
import { stromAntwort } from '../integrationen/ki';
import type { Nachricht } from '../typen/ki';
interface UseKIOptionen {
    systemPrompt?: string;
    maxNachrichten?: number; // Kontext begrenzen, um Kosten zu sparen
}
interface UseKIErgebnis {
    nachrichten: Nachricht[];
    isStreaming: boolean;
    fehler: string | null;
    sendeNachricht: (inhalt: string) => Promise<void>;
    abbrechen: () => void;
    zuruecksetzen: () => void;
}
export function useKI(optionen: UseKIOptionen = {}): UseKIErgebnis {
    const { systemPrompt = '', maxNachrichten = 20 } = optionen;

    const [nachrichten, setNachrichten] = useState<Nachricht[]>([]);
    const [isStreaming, setIsStreaming] = useState<boolean>(false);
    const [fehler, setFehler] = useState<string | null>(null);
    const abortRef = useRef<AbortController | null>(null);
    const sendeNachricht = useCallback(
        async (inhalt: string): Promise<void> => {
            if (!inhalt.trim() || isStreaming) return;
            // Benutzernachricht zum Verlauf hinzufügen
            const benutzerNachricht: Nachricht = { role: 'user', content: inhalt };
            const verlauf = [...nachrichten, benutzerNachricht].slice(-maxNachrichten);
            setNachrichten([...verlauf, { role: 'assistant', content: '' }]);
            setFehler(null);
            setIsStreaming(true);

            const controller = new AbortController();
            abortRef.current = controller;

            try {
                await stromAntwort(verlauf, systemPrompt, controller.signal, (token) => {
                    // Funktionale Form: jeder Token wird an die letzte Nachricht angehängt
                    setNachrichten((vorher) => {
                        const aktuell = [...vorher];
                        const letzte = aktuell[aktuell.length - 1];
                        if (!letzte || letzte.role !== 'assistant') return vorher;
                        aktuell[aktuell.length - 1] = { ...letzte, content: letzte.content + token };
                        return aktuell;
                    });
                });
            } catch (err) {
                if (err instanceof DOMException && err.name === 'AbortError') {
                    // Benutzer hat abgebrochen — bisheriger Text bleibt erhalten
                } else {
                    setFehler(err instanceof Error ? err.message : 'Unbekannter Fehler bei der KI-Anfrage.');
                }
            } finally {
                setIsStreaming(false);
                abortRef.current = null;
            }
        },
        [isStreaming, nachrichten, maxNachrichten, systemPrompt],
    );
    const abbrechen = useCallback((): void => {
        abortRef.current?.abort();
    }, []);
    const zuruecksetzen = useCallback((): void => {
        abortRef.current?.abort();
        setNachrichten([]);
        setFehler(null);
        setIsStreaming(false);
    }, []);
    return { nachrichten, isStreaming, fehler, sendeNachricht, abbrechen, zuruecksetzen };
}