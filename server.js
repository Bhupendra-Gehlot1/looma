import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// ESM, because package.json declares "type": "module". This used to be CommonJS
// with require(); after the repo was flattened into one package that module
// type applies here too, and `require` would throw at startup.
const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist');
const PORT = Number(process.env.PORT) || 8080;

const app = express();
app.disable('x-powered-by');

// The admin UI edits live site content, so it must not be framed by another
// origin (clickjacking) or have its responses MIME-sniffed. A full CSP is left
// out deliberately: Vite's output and the font package would need a nonce
// setup to get it right, and a wrong CSP breaks the editor.
app.use((_req, res, next) => {
  // Only this app may frame itself: the page editor (/decap/) is shown inside the shell.
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ALB probe. Static-only service, so reachable == healthy; there is no
// database or upstream to check here (looma-service owns that).
app.get('/status', (_req, res) => res.json({ status: 'ok' }));

app.use(express.static(DIST));

/*
 * Client-side routing: every unmatched path is a react-router route, not a 404.
 *
 * Written as middleware rather than `app.get('*')`. Express 5 replaced the old
 * wildcard with a *named* one (`/*splat`) and throws
 * `Missing parameter name at index 1` on the bare `*` — so the previous
 * version of this file crashed on startup. It never showed up locally because
 * express was only installed inside the image, so this served as the SPA
 * fallback exactly nowhere. A terminal middleware needs no pattern at all.
 */
app.use((_req, res) => res.sendFile(path.join(DIST, 'index.html')));

app.listen(PORT, () => console.log(`web-looma listening on :${PORT}`));
