//Detaillierte Seite für den Reiseplan. Zeigt die Tagesübersicht für den ausgewählten Tag an. Wenn der Tag nicht gefunden wird, wird der Benutzer zum ersten Tag weitergeleitet.
import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { DAYS } from '../daten/route';
import Reisedetails from '../komponenten/Reisedetails';
function Reiseplan(): React.JSX.Element {
    const { tagId } = useParams<{ tagId: string }>();
    const tag = DAYS.find((eintrag) => eintrag.id === tagId);

    // Bei Tageswechsel an den Anfang des Panels scrollen
    useEffect(() => {
        document.querySelector('.sidebar')?.scrollTo({ top: 0 });
    }, [tagId]);

    if (!tag) {
        return <Navigate to={`/tag/${DAYS[0].id}`} replace />;
    }
    return <Reisedetails tag={tag} />;
}
export default Reiseplan;
