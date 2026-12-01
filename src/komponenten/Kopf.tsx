// Kopfbereich der Anwendung.

function Kopf(): React.JSX.Element {
    return (
        <header className="header">
            <h1>
                Zwischen Hanok Village &amp; <em>Neonlichter</em>
            </h1>
            <section className="meta" aria-label="Reisezeiträume">
                <p>
                    <strong>Korea:</strong>{' '}
                    <time dateTime="2027-08-17">17.08.2027</time>–
                    <time dateTime="2027-08-24">24.08.2027</time> · Ankunft 17.08. um 17:00 Uhr
                </p>
                <p>
                    <strong>Japan:</strong>{' '}
                    <time dateTime="2027-08-26">26.08.2027</time>–
                    <time dateTime="2027-08-31">31.08.2027</time>
                </p>
            </section>
        </header>
    );
}

export default Kopf;
