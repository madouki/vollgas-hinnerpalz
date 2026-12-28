import { expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const DREI = fileURLToPath(new URL('./node_modules/three/', import.meta.url));

// Sammelt alles, was im Spiel nie passieren darf: Ausnahmen, console.error, Shaderfehler, fehlende Dateien
export async function wache(page) {
  const f = page.fehler = [];
  page.on('pageerror', e => f.push('Ausnahme: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error' || /THREE\.WebGLProgram|Shader Error/.test(m.text())) f.push('Konsole: ' + m.text().slice(0, 400)); });
  page.on('response', r => { if (r.status() >= 400) f.push(`HTTP ${r.status()}: ${r.url()}`); });
  page.on('requestfailed', r => { if (!/ERR_ABORTED/.test(r.failure()?.errorText)) f.push(`Nicht geladen: ${r.url()} (${r.failure()?.errorText})`); });
  // three.js kommt aus dem npm-Paket statt von jsDelivr, Schriften entfallen: Der Test braucht kein Netz
  await page.route('https://cdn.jsdelivr.net/npm/three@*/**', async r => {
    const [, v, datei] = r.request().url().match(/three@([\d.]+)\/([^?]+)/);
    const da = JSON.parse(await readFile(DREI + 'package.json', 'utf8')).version;
    if (v !== da) { f.push(`Das Spiel nutzt three ${v}, der Test hat ${da}. Bitte tests/package.json angleichen.`); return r.abort(); }
    try { await r.fulfill({ body: await readFile(DREI + datei), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }); } catch { await r.fulfill({ status: 404 }); }
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ body: '', contentType: 'text/css' }));
  return f;
}

export async function lade(page) {
  await page.goto('index.html');
  // bricht das Laden mit einem Fehler ab, gleich den Grund nennen statt auf die Zeitgrenze zu warten
  await expect.poll(async () => page.fehler.length ? 'FEHLER' : String(await page.evaluate(() => window.__spiel?.state)), { timeout: 180_000 }).toMatch(/title|FEHLER/);
  expect(page.fehler, 'Das Spiel lädt ohne Fehler').toEqual([]);
}

// Spiel starten und die Bildschleife anhalten: Ab hier stellt der Test die Uhr
export async function los(page) {
  await lade(page);
  await page.evaluate(() => {
    // fester Zufall: Verkehr und Gegner verhalten sich bei jedem Durchlauf gleich
    let a = 20261228; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    __spiel.start(null); __spiel.hold = true; __spiel.ruhe = true; });
}

export const spule = (page, sek, bild = true) => page.evaluate(([s, b]) => {
  const G = __spiel, D = G.dbg;
  for (let i = 0; i < Math.round(s * 30); i++) { if (G.state === 'play') D.sim(1 / 30); else if (G.state === 'band') D.bandStep(1 / 30); }
  if (b) { D.view(1 / 30); D.hud(); }
}, [sek, bild]);

export const lage = page => page.evaluate(() => {
  const G = __spiel, D = G.dbg, P = D.P(), n = Number.isFinite;
  return { state: G.state, x: P.x, y: P.y, z: P.z, v: P.v, auto: P.car?.k ?? null, vf: P.car?.vf ?? 0, unter: D.H(P.x, P.z) - P.y,
    kaputt: [P.x, P.y, P.z, P.hp, G.money, D.ren && D.cam.position.x, D.cam.position.y, D.cam.position.z].concat(G.cars.flatMap(c => [c.x, c.y, c.z, c.yaw, c.hp]), G.peds.flatMap(p => [p.x, p.z])).filter(v => !n(v)).length };
});
