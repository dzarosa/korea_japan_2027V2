// KI-Anbindung: Google Gemini API laut Modul 05
// Der API-Schlüssel liegt ausschließlich in der .env-Datei und wird nicht im Frontend veröffentlicht.

import type { GeminiInhalt, GeminiRequest, GeminiStreamChunk, Nachricht } from '../typen/ki';
const API_SCHLUESSEL = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
const MODELL = (import.meta.env.VITE_GEMINI_MODEL as string | undefined) ?? 'gemini-3.5-flash-lite';

const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODELL}:streamGenerateContent?alt=sse`;
// Wahr wenn der API-Schlüssel gesetzt ist (in .env), sonst false
export function kiVerfuegbar(): boolean {
    return Boolean(API_SCHLUESSEL);
}
// KI-Modellname ("gemini-3.5-flash-lite"), wie in .env gesetzt oder Standardwert
export function kiModellName(): string {
    return MODELL;
}
// Umwandlung der Nachrichten in das Gemini-Format (Rolle + Textteile)
function zuGeminiInhalte(nachrichten: Nachricht[]): GeminiInhalt[] {
    return nachrichten
        .filter((nachricht) => nachricht.role !== 'system')
        .map((nachricht) => ({
            role: nachricht.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: nachricht.content }],
        }));
}
// Übermittelt die Nachrichten an die Gemini-API und liefert den Textstrom zurück.
export async function stromAntwort(
    nachrichten: Nachricht[],
    systemPrompt: string,
    signal: AbortSignal,
    onToken: (token: string) => void,
): Promise<void> {
    if (!API_SCHLUESSEL) {
        throw new Error(
            'VITE_GEMINI_API_KEY ist nicht gesetzt. Bitte eine .env-Datei anlegen (siehe .env.example).',
        );
    }
    const requestBody: GeminiRequest = {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: zuGeminiInhalte(nachrichten),
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
    };
    const antwort = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': API_SCHLUESSEL,
        },
        body: JSON.stringify(requestBody),
        signal,
    });
    if (!antwort.ok) {
        const fehlerText = await antwort.text();
        throw new Error(`Gemini-API Fehler ${antwort.status}: ${fehlerText.slice(0, 300)}`);
    }
    const reader = antwort.body?.getReader();
    if (!reader) throw new Error('Kein Stream verfügbar.');

    const decoder = new TextDecoder();
    let puffer = '';
    // Zeilenweise lesen, JSON-Pakete parsen und Textteile an onToken weitergeben
    for (; ;) {
        const { done, value } = await reader.read();
        if (done) return;
        puffer += decoder.decode(value, { stream: true });
        const zeilen = puffer.split('\n');
        // Letzte (möglicherweise unvollständige) Zeile im Puffer behalten
        puffer = zeilen.pop() ?? '';
        for (const zeile of zeilen) {
            const bereinigt = zeile.trim();
            if (!bereinigt.startsWith('data:')) continue;
            const nutzlast = bereinigt.slice(5).trim();
            if (!nutzlast || nutzlast === '[DONE]') continue;
            try {
                const parsed = JSON.parse(nutzlast) as GeminiStreamChunk;
                const text = parsed.candidates?.[0]?.content?.parts
                    ?.map((teil) => teil.text ?? '')
                    .join('');
                if (text) onToken(text);
            } catch {
                // Unvollständige JSON-Pakete werden durch den Puffer abgefangen
            }
        }
    }
}
