// Reise-Chat: Chatbox-Komponente mit useKI (Modul 05, AI-UX-Patterns).
// Mit Streaming-Anzeige, Typing-Indikator, Abbrechen-Button, Zeichenzählung
// und automatischem Scrollen. Der System-Prompt enthält den Reiseplan und
// die aktuelle Kostenabrechnung als Kontext.
import { useEffect, useRef, useState } from 'react';
import { useKI } from '../../funcandreacts/useKi';
import { useKosten } from '../../funcandreacts/KostenKontext';
import { chatSystemPrompt } from '../../integrationen/prompts';
import type { Nachricht } from '../../typen/ki';
const MAX_ZEICHEN = 500;
function ChatBox(): React.JSX.Element {
    const { daten } = useKosten();
    const [eingabe, setEingabe] = useState<string>('');
    const verlaufRef = useRef<HTMLDivElement | null>(null);
    // System-Prompt wird einmalig mit Reise- und Kostenkontext erstellt
    const systemPromptRef = useRef<string>('');
    if (!systemPromptRef.current) {
        systemPromptRef.current = chatSystemPrompt(daten);
    }
    const { nachrichten, isStreaming, fehler, sendeNachricht, abbrechen, zuruecksetzen } = useKI({
        systemPrompt: systemPromptRef.current,
        maxNachrichten: 20,
    });
    // Bei neuen Nachrichten automatisch nach unten scrollen
    useEffect(() => {
        verlaufRef.current?.lastElementChild?.scrollIntoView({ block: 'end' });
    }, [nachrichten]);

    const handleSenden = async (): Promise<void> => {
        if (!eingabe.trim() || isStreaming) return;
        const text = eingabe;
        setEingabe('');
        await sendeNachricht(text);
    };
    return (
        <section className="ki-chatbox" aria-label="Reise-Chat mit der KI">
            <h3 className="sec-divider">Bitte frage den Reise-Assistenten</h3>
            <p className="ki-hinweis">
                Der Assistent kennt den kompletten Reiseplan und den aktuellen Kostenstand.
            </p>
            <div className="ki-verlauf" ref={verlaufRef} aria-live="polite">
                {nachrichten.length === 0 && (
                    <p className="ki-leer">
                        Stell eine Frage zur Reise, z.&nbsp;B. „Was muss ich für Tag 7 in Hiroshima
                        beachten?“ oder „Wie hoch ist mein aktueller Kostenanteil?“
                    </p>
                )}
                {nachrichten.map((nachricht, index) => (
                    <NachrichtBlase key={index} nachricht={nachricht} />
                ))}
                {isStreaming && nachrichten.at(-1)?.content === '' && <TypingIndikator />}
                {fehler && (
                    <p className="ki-fehler" role="alert">
                        {fehler}
                    </p>
                )}
            </div>
            <div className="ki-eingabe-bereich">
                <label className="sr-only" htmlFor="ki-chat-eingabe">
                    Nachricht an den Reise-Assistenten
                </label>
                <input
                    id="ki-chat-eingabe"
                    type="text"
                    value={eingabe}
                    maxLength={MAX_ZEICHEN}
                    onChange={(e) => setEingabe(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            void handleSenden();
                        }
                    }}
                    placeholder="Nachricht eingeben …"
                    disabled={isStreaming}
                />
                <span className="ki-zeichenzaehler" aria-live="polite">
                    {eingabe.length}/{MAX_ZEICHEN}
                </span>
                {isStreaming ? (
                    <button type="button" className="btn btn-center" onClick={abbrechen}>
                        Abbrechen
                    </button>
                ) : (
                    <button
                        type="button"
                        className="btn btn-accent"
                        onClick={() => void handleSenden()}
                        disabled={!eingabe.trim()}
                    >
                        Senden
                    </button>
                )}
                <button type="button" className="btn btn-center" onClick={zuruecksetzen}>
                    Neu
                </button>
            </div>
        </section>
    );
}
interface NachrichtBlaseProps {
    nachricht: Nachricht;
}
// Einzelne Chat-Nachricht
function NachrichtBlase({ nachricht }: NachrichtBlaseProps): React.JSX.Element | null {
    if (nachricht.role === 'system') return null;
    const istBenutzer = nachricht.role === 'user';
    if (!nachricht.content) return null;
    return (
        <div className={`ki-blase ${istBenutzer ? 'ki-blase-user' : 'ki-blase-ki'}`}>
            <p className="ki-blase-rolle">{istBenutzer ? 'Du' : 'Reise-Assistent'}</p>
            <p className="ki-blase-text">{nachricht.content}</p>
        </div>
    );
}
//Beim KI-Typing-Indikator werden drei animierte Punkte angezeigt, um zu signalisieren, dass die KI gerade antwortet.
function TypingIndikator(): React.JSX.Element {
    return (
        <div className="ki-typing" role="status" aria-label="Der Reise-Assistent schreibt">
            <span></span>
            <span></span>
            <span></span>
        </div>
    );
}
export default ChatBox;