// Einstiegspunkt: rendert die App-Komponente in den DOM (Modul 04).
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Web from './web';
import './design.css';

const wurzel = document.getElementById('root');
if (!wurzel) throw new Error('Root-Element #root wurde nicht gefunden.');

createRoot(wurzel).render(
    <StrictMode>
        <Web />
    </StrictMode>,
);