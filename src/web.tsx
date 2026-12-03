//Kompontene
import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DAYS } from './daten/route';
import { pruefeEingebetteteDaten } from './integrationen/imp_export';
import { autoSyncOnLoad } from './integrationen/synchro';
import { BesuchtProvider } from './funcandreacts/BesuchtKontext';
import { KartenProvider } from './funcandreacts/KartenKontext';
import { KostenProvider, useKosten } from './funcandreacts/KostenKontext';
import { SitzungsProvider } from './funcandreacts/SitzungKontex';
import Footer from './komponenten/Footer';
import Karte from './komponenten/Karte';
import Kopf from './komponenten/Kopf';
import Navigation from './komponenten/Navigation';
import KiSeite from './pages/KISeite';
import KostenSeite from './pages/KostenSeite';
import Reiseplan from './pages/Reiseplan';
// StartEffekte: Lädt eingebettete Daten oder synchronisiert mit der Cloud beim ersten Laden der App
function StartEffekte(): null {
    const { datenErsetzen } = useKosten();
    useEffect(() => {
        const eingebettet = pruefeEingebetteteDaten();
        if (eingebettet) {
            datenErsetzen(eingebettet);
            return;
        }
        void autoSyncOnLoad().then((cloudDaten) => {
            if (cloudDaten) datenErsetzen(cloudDaten);
        });
    }, [datenErsetzen]);
    return null;
}
//Übergibt der Karte den zur Route passenden Übersicht)
function KartenAnsicht(): React.JSX.Element {
    const { pathname } = useLocation();
    const tagId = pathname.startsWith('/tag/') ? pathname.slice(5) : null;
    const tag = DAYS.find((eintrag) => eintrag.id === tagId) ?? null;
    return <Karte tag={tag} />;
}
function web(): React.JSX.Element {
    return (
        <SitzungsProvider>
            <KostenProvider>
                <BesuchtProvider>
                    <KartenProvider>
                        <HashRouter>
                            <StartEffekte />
                            <Kopf />
                            <main className="layout">
                                <Navigation />
                                <aside
                                    className="sidebar"
                                    id="sidebar"
                                    aria-label="Details zum ausgewählten Reisebereich"
                                >
                                    <Routes>
                                        <Route path="/" element={<Navigate to={`/tag/${DAYS[0].id}`} replace />} />
                                        <Route path="/tag/:tagId" element={<Reiseplan />} />
                                        <Route path="/kosten" element={<KostenSeite />} />
                                        <Route path="/ki-briefing" element={<KiSeite />} />
                                        <Route path="*" element={<Navigate to={`/tag/${DAYS[0].id}`} replace />} />
                                    </Routes>
                                </aside>
                                <KartenAnsicht />
                            </main>
                            <Footer />
                        </HashRouter>
                    </KartenProvider>
                </BesuchtProvider>
            </KostenProvider>
        </SitzungsProvider>
    );
}
export default web;
