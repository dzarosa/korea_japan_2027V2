// Gespeicherte KI-Briefings: Liste aller abgelegten Tages-Briefings
import { useState } from 'react';
import { useBriefings } from '../../funcandreacts/briefings';
interface GespeicherteBriefingsProps {
    aktualisierung: number;
    // Wird in der Elternkomponente als key verwendet, damit die Liste nach dem Speichern neu lädt
}
function GespeicherteBriefings({ aktualisierung }: GespeicherteBriefingsProps): React.JSX.Element {
    // Briefings-Liste und Lösch-Funktion aus dem funcandreacts holen
    const { briefings, loeschen } = useBriefings();
    // Offen-Status für das Aufklappen einzelner Briefings
    const [offen, setOffen] = useState<string | null>(null);
    // Kopier-Status, um anzuzeigen, welches Briefing zuletzt in die Zwischenablage kopiert wurde
    const [kopiert, setKopiert] = useState<string | null>(null);
    // key={aktualisierung} in der Elternkomponente lädt die Liste nach dem Speichern neu
    void aktualisierung;
    // Kopier-Funktion für die Zwischenablage
    const kopieren = async (id: string, text: string): Promise<void> => {
        try {
            await navigator.clipboard.writeText(text);
            setKopiert(id);
        } catch {
            window.alert('Kopieren in die Zwischenablage ist fehlgeschlagen.');
        }
    };
    return (
        <section className="ki-gespeichert" aria-label="Gespeicherte Briefings">
            <h3 className="sec-divider">Gespeicherte Briefings ({briefings.length})</h3>
            {briefings.length === 0 ? (
                <p className="ki-leer">
                    Noch keine Briefings gespeichert. Generiere oben ein Tages-Briefing und lege es hier ab.
                </p>
            ) : (
                <ul className="ki-briefing-liste">
                    {briefings.map((briefing) => {
                        const istOffen = offen === briefing.id;
                        return (
                            <li key={briefing.id} className="ki-briefing-eintrag">
                                <button
                                    type="button"
                                    className="ki-briefing-titel"
                                    aria-expanded={istOffen}
                                    aria-controls={`briefing-${briefing.id}`}
                                    onClick={() => setOffen(istOffen ? null : briefing.id)}
                                >
                                    <span>{briefing.titel}</span>
                                    <small>
                                        {new Date(briefing.erstelltAm).toLocaleString('de-DE')} ·{' '}
                                        {briefing.schwerpunkte.join(', ')}
                                    </small>
                                </button>
                                {istOffen && (
                                    <div className="ki-briefing-inhalt" id={`briefing-${briefing.id}`}>
                                        <p className="ki-ausgabe-text">{briefing.text}</p>
                                        <div className="ki-aktionen">
                                            <button
                                                type="button"
                                                className="btn btn-center"
                                                onClick={() => void kopieren(briefing.id, briefing.text)}
                                            >
                                                {kopiert === briefing.id ? 'Kopiert ✓' : 'Kopieren'}
                                            </button>
                                            <button
                                                type="button"
                                                className="delete-btn"
                                                aria-label={`Briefing ${briefing.titel} löschen`}
                                                onClick={() => loeschen(briefing.id)}
                                            >
                                                Löschen
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
export default GespeicherteBriefings;