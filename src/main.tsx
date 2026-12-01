import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './design.css';

const root = document.getElementById('root');
if (!root) throw new Error('Das App-Element fehlt in index.html.');

createRoot(root).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
