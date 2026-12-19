// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Vites Dateiserver deutet jede Endung `.gz` als HTTP-Komprimierung und setzt
 * `Content-Encoding: gzip`. Browser würden ein `.tar.gz` beim Herunterladen
 * deshalb transparent zu einem TAR entpacken. Für Quellpakete muss `.gz`
 * stattdessen Teil des Dateiformats bleiben.
 *
 * @type {import('vite').Plugin}
 */
const tarGzDownloadHeaders = {
  name: 'tar-gz-download-headers',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const pathname = (req.url ?? '').split(/[?#]/, 1)[0];
      if (/(?:^|\/)downloads\/[^/]+\.tar\.gz$/.test(pathname)) {
        // Nach einer vorherigen Antwort mit `Content-Encoding: gzip` darf Vite
        // nicht per 304 auf den bereits dekodierten Browser-Cache verweisen.
        delete req.headers['if-none-match'];
        delete req.headers['if-modified-since'];
        res.setHeader('Content-Type', 'application/gzip');
        res.setHeader('Content-Encoding', 'identity');
        res.setHeader('Cache-Control', 'no-store');
      }
      next();
    });
  },
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const pathname = (req.url ?? '').split(/[?#]/, 1)[0];
      if (/(?:^|\/)downloads\/[^/]+\.tar\.gz$/.test(pathname)) {
        delete req.headers['if-none-match'];
        delete req.headers['if-modified-since'];
        res.setHeader('Content-Type', 'application/gzip');
        res.setHeader('Content-Encoding', 'identity');
        res.setHeader('Cache-Control', 'no-store');
      }
      next();
    });
  },
};

// Rein statische Ausgabe für GitHub Pages. Kein Adapter, keine Integrationen.
//
// `site` ist die Produktionsadresse: Die Seite wird unter https://paolo-sms.de/
// ausgeliefert (GitHub Pages mit Custom Domain).
//
// `base`: Unter der eigenen Domain bleibt es '/'. Nur für eine lokale Vorschau
// unter einem Unterpfad per Umgebungsvariable SITE_BASE=/<pfad>/ bauen; der
// Deploy-Workflow setzt sie bewusst nicht. Alle Links laufen über
// src/lib/url.ts.
export default defineConfig({
  site: 'https://paolo-sms.de',
  base: process.env.SITE_BASE ?? '/',
  trailingSlash: 'always',
  vite: { plugins: [tarGzDownloadHeaders] },
  // Stylesheet in jede Seite einbetten: GitHub Pages liefert HTML bis zu 10 Minuten aus dem Cache. Ein
  // zwischengespeichertes HTML verwies nach einer Veröffentlichung auf eine gelöschte Datei
  // /_astro/Base.<Hash>.css (404), die Seite erschien ohne Gestaltung. Eingebettet gibt es diese
  // Abhängigkeit nicht.
  build: { format: 'directory', inlineStylesheets: 'always' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
