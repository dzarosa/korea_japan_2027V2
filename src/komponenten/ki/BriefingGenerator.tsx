// Briefing-Generator: Generiert ein kompaktes Tages-Briefing auf Basis des Reiseplans und der aktuellen Kostenabrechnung.
import { useMemo, useState } from 'react';
import { DAYS } from '../../daten/route';
import { briefingSystemPrompt, briefingUserPrompt } from '../../integrationen/prompts';
import { useBriefings } from '../../funcandreacts/briefings';
import { useKI } from '../../funcandreacts/useKi';
import { useKosten } from '../../funcandreacts/KostenKontext';
const SCHWERPUNKTE = [
    'Essen & Cafés',
    'Transport & Logistik',
    'Budget-Tipps',
    'Wetter & Packliste',
] as const;
// Typisierung für die Schwerpunkte
interface BriefingGeneratorProps {
    onGespeichert: () => void;
}
// Hauptkomponente für den Briefing-Generator
function BriefingGenerator({ onGespeichert }: BriefingGeneratorProps): React.JSX.Element {
    const { daten } = useKosten();
    const { speichern } = useBriefings();

    const [tagId, setTagId] = useState<string>(DAYS[0].id);
    const [schwerpunkte, setSchwerpunkte] = useState<string[]>([...SCHWERPUNKTE]);
    const [kopiert, setKopiert] = useState<boolean>(false);
    const [gespeichert, setGespeichert] = useState<boolean>(false);

    const systemPrompt = useMemo(() => briefingSystemPrompt(), []);
    const { nachrichten, isStreaming, fehler, sendeNachricht, abbrechen, zuruecksetzen } = useKI({
        systemPrompt,
        maxNachrichten: 4,
    });
    // Der ausgewählte Tag und das aktuelle Briefing-Text werden aus den Nachrichten abgeleitet
    const ausgewaehlterTag = DAYS.find((tag) => tag.id === tagId) ?? DAYS[0];
    const briefingText = nachrichten.at(-1)?.role === 'assistant' ? nachrichten.at(-1)?.content ?? '' : '';
    // Umschalten der Schwerpunkte (Checkboxen)
    const schwerpunktUmschalten = (wert: string): void => {
        setSchwerpunkte((vorher) =>
            vorher.includes(wert) ? vorher.filter((eintrag) => eintrag !== wert) : [...vorher, wert],
        );
    };
    // Generiert das Briefing, indem eine Nachricht an die KI gesendet wird
    const generieren = async (): Promise<void> => {
        if (isStreaming || schwerpunkte.length === 0) return;
        setGespeichert(false);
        setKopiert(false);
        zuruecksetzen();
        // Kleine Verzögerung, damit der Reset-State greift
        await sendeNachricht(briefingUserPrompt(ausgewaehlterTag, schwerpunkte, daten));
    };
    // Kopiert das generierte Briefing in die Zwischenablage
    const kopieren = async (): Promise<void> => {
        try {
            await navigator.clipboard.writeText(briefingText);
            setKopiert(true);
        } catch {
            window.alert('Kopieren in die Zwischenablage ist fehlgeschlagen.');
        }
    };
    // Speichert das generierte Briefing über den useBriefings-Hook
    const briefingSpeichern = (): void => {
        if (!briefingText) return;
        speichern({
            tagId: ausgewaehlterTag.id,
            titel: `${ausgewaehlterTag.num} · ${ausgewaehlterTag.city} — ${ausgewaehlterTag.title}`,
            schwerpunkte,
            text: briefingText,
        });
        setGespeichert(true);
        onGespeichert();
    };
    return (
        <section className="ki-briefing-generator" aria-label="Tages-Briefing generieren">
            <h3 className="sec-divider">Tages-Briefing generieren</h3>
            <p className="ki-hinweis">
                Wähle einen Reisetag und Schwerpunkte — die KI erstellt ein kompaktes Briefing auf
                Basis des echten Reiseplans und des aktuellen Kostenstands.
            </p>
            <div className="ki-auswahl">
                <label htmlFor="ki-tag-select">Reisetag</label>
                <select
                    id="ki-tag-select"
                    value={tagId}
                    onChange={(e) => {
                        setTagId(e.target.value);
                        zuruecksetzen();
                    }}
                    disabled={isStreaming}
                >
                    {DAYS.map((tag) => (
                        <option key={tag.id} value={tag.id}>
                            {tag.num} · {tag.date} · {tag.city} — {tag.title}
                        </option>
                    ))}
                </select>
            </div>
            <fieldset className="ki-schwerpunkte">
                <legend>Schwerpunkte</legend>
                {SCHWERPUNKTE.map((punkt) => (
                    <label key={punkt} className="ki-check">
                        <input
                            type="checkbox"
                            checked={schwerpunkte.includes(punkt)}
                            onChange={() => schwerpunktUmschalten(punkt)}
                            disabled={isStreaming}
                        />
                        {punkt}
                    </label>
                ))}
            </fieldset>
            <div className="ki-aktionen">
                {isStreaming ? (
                    <button type="button" className="btn btn-center" onClick={abbrechen}>
                        Generieren abbrechen
                    </button>
                ) : (
                    <button
                        type="button"
                        className="btn btn-accent"
                        onClick={() => void generieren()}
                        disabled={schwerpunkte.length === 0}
                    >
                        Briefing generieren
                    </button>
                )}
            </div>
            {fehler && (
                <p className="ki-fehler" role="alert">
                    {fehler}
                </p>
            )}
            {(briefingText || isStreaming) && (
                <article className="ki-ausgabe" aria-live="polite" aria-label="Generiertes Tages-Briefing">
                    <h4>
                        Briefing: {ausgewaehlterTag.num} · {ausgewaehlterTag.city}
                    </h4>
                    <p className="ki-ausgabe-text">
                        {briefingText}
                        {isStreaming && <span className="ki-cursor" aria-hidden="true"></span>}
                    </p>
                    {!isStreaming && briefingText && (
                        <div className="ki-aktionen">
                            <button type="button" className="btn btn-center" onClick={() => void kopieren()}>
                                {kopiert ? 'Kopiert ✓' : 'In Zwischenablage kopieren'}
                            </button>
                            <button
                                type="button"
                                className="btn btn-info"
                                onClick={briefingSpeichern}
                                disabled={gespeichert}
                            >
                                {gespeichert ? 'Gespeichert ✓' : 'Briefing speichern'}
                            </button>
                        </div>
                    )}
                </article>
            )}
        </section>
    );
}
export default BriefingGenerator;
