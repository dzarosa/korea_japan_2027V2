/* Vite-Konfiguration für das Porjekt "Korea-Japan-Reise"
Due Angabe "base: ./" sorgt dafür, dass die Pfade relativ sind. Das ist wichtig, damit die Anwendung auch auf GitHub Pages korrekt funktioniert.
Der Entwicklungsserver wird auf Port 3000 gestartet.
 */
import { defineConfig } from 'vite';
export default defineConfig({
    base: '/korea_japan_2027V2/',
    // Konfiguration des Entwicklungsservers
    server: {
        port: 3000,
        open: true,
    },
    // Konfiguration des Produktionsbuilds
    build: {
        outDir: 'dist',

        rollupOptions: {
            onwarn(warning, warn) {

                // Bekannte React-Router-Warnungen unterdrücken
                if (
                    warning.code === 'MODULE_LEVEL_DIRECTIVE' &&
                    warning.message.includes('use client') &&
                    warning.message.includes('react-router')
                ) {
                    return;
                }
                // Alle anderen Warnungen weiterhin anzeigen
                warn(warning);
            },
        },
    },
});