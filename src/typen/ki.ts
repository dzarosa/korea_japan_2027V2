// Typen für die KI-Integration laut Modul 05
// Rollen in einer Konversation
export type Rolle = 'system' | 'user' | 'assistant';

// Einzelne Nachricht im Gesprächsverlauf
export interface Nachricht {
    role: Rolle;
    content: string;
}
// Gemini-Request: ein Inhaltsblock mit Rolle und Textteilen
export interface GeminiInhalt {
    role: 'user' | 'model';
    parts: { text: string }[];
}
// Request für die Gemini-API
export interface GeminiRequest {
    systemInstruction?: { parts: { text: string }[] };
    contents: GeminiInhalt[];
    generationConfig?: {
        temperature?: number;
        maxOutputTokens?: number;
    };
}
// Datenpaket für die Gemini-API-Antwort
export interface GeminiStreamChunk {
    candidates?: {
        content?: {
            parts?: { text?: string }[];
        };
    }[];
}

// Ein gespeichertes KI-Briefing zu einem Reisetag
export interface GespeichertesBriefing {
    id: string;
    tagId: string;
    titel: string;
    schwerpunkte: string[];
    text: string;
    erstelltAm: number;
}
