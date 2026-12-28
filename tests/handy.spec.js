import { test, expect } from '@playwright/test';
import { wache, los, spule, lage } from './hilfe.js';

const LAGEN = {
  'zu Fuß': () => {},
  'am Auftrag': () => { const D = __spiel.dbg, P = D.P(), m = D.mis()[0].at; P.x = m[0]; P.z = m[1]; P.y = D.H(P.x, P.z); },
  'im Auto': () => { const D = __spiel.dbg, s = D.gp.strecken()[1].p[0], c = D.spawnCar('hutzel', s.x, s.z, s.yaw, 'parked'); const P = D.P(); P.x = s.x; P.z = s.z; D.enter(c); },
  'im Rennen': () => { __spiel.dbg.gp.starte(1); },
  'im Flugtaxi': () => { const D = __spiel.dbg; D.gp.ende(); D.ku.los(); D.P().car.y += 30; D.P().car.up = 30; },
};
const knoepfe = page => page.evaluate(() => [...document.querySelectorAll('#touch button')].filter(b => { const s = getComputedStyle(b); return b.offsetWidth && s.visibility !== 'hidden' && +s.opacity > .05 && s.pointerEvents !== 'none'; }).map(b => { const r = b.getBoundingClientRect(); return { n: b.dataset.k, x: r.x, y: r.y, w: r.width, h: r.height, rund: getComputedStyle(b).borderRadius === '50%' }; }));
const mitte = b => [b.x + b.w / 2, b.y + b.h / 2];

for (const [name, viewport] of [['quer', { width: 844, height: 390 }], ['klein quer', { width: 667, height: 375 }], ['hochkant', { width: 390, height: 844 }], ['Tablet quer', { width: 1180, height: 820 }]])
  test.describe('Handy ' + name, () => {
    test.use({ viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    test('Knöpfe liegen frei im Bild und reagieren', async ({ page }, info) => {
      const fehler = await wache(page);
      await los(page);
      await spule(page, 1);
      for (const [l, f] of Object.entries(LAGEN)) await test.step(l, async () => {
        await page.evaluate(f); await spule(page, .4); await page.waitForTimeout(400); // Knöpfe blenden um
        const k = await knoepfe(page);
        await page.screenshot({ path: info.outputPath(l.replace(/\W/g, '-') + '.png') });
        expect.soft(k.length, `${l}: Knöpfe vorhanden`).toBeGreaterThan(1);
        expect.soft(k.filter(b => b.x < 0 || b.y < 0 || b.x + b.w > viewport.width || b.y + b.h > viewport.height).map(b => b.n), `${l}: außerhalb des Bildes`).toEqual([]);
        // zwei runde Knöpfe: Abstand der Mittelpunkte zählt, sonst die Rechtecke
        const eng = k.flatMap((a, i) => k.slice(i + 1).filter(b => { const [ax, ay] = mitte(a), [bx, by] = mitte(b); return a.rund && b.rund ? Math.hypot(ax - bx, ay - by) < (a.w + b.w) / 2 - 1 : Math.abs(ax - bx) < (a.w + b.w) / 2 - 1 && Math.abs(ay - by) < (a.h + b.h) / 2 - 1; }).map(b => `${a.n}/${b.n}`));
        expect.soft(eng, `${l}: überlappen`).toEqual([]);
        expect.soft(k.filter(b => Math.min(b.w, b.h) < 36).map(b => b.n), `${l}: kleiner als 36 px`).toEqual([]);
        // der Hinweis zum Benutzen ist auf dem Handy selbst antippbar und darf keinen Knopf überdecken (außer „Los“, der tut dasselbe)
        const pr = await page.evaluate(() => { const e = document.getElementById('prompt'), r = e.getBoundingClientRect(); return e.textContent && +getComputedStyle(e).opacity > .05 ? { n: e.textContent, x: r.x, y: r.y, w: r.width, h: r.height } : null; });
        if (l === 'am Auftrag') expect.soft(pr, 'Hinweis am Auftrag ist da').toBeTruthy();
        if (pr) expect.soft(k.filter(b => b.n !== 'KeyE' && b.x < pr.x + pr.w - 1 && pr.x < b.x + b.w - 1 && b.y < pr.y + pr.h - 1 && pr.y < b.y + b.h - 1).map(b => b.n), `${l}: Hinweis „${pr.n}“ über Knöpfen`).toEqual([]);
        // liegt etwas anderes über dem Knopf, kommt der Tipp dort nicht an
        const verdeckt = await page.evaluate(k => k.filter(b => document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2)?.closest('button')?.dataset.k !== b.n).map(b => b.n), k);
        expect.soft(verdeckt, `${l}: verdeckt`).toEqual([]);
      });
      await page.evaluate(() => { const D = __spiel.dbg; D.ku.ende(); const m = D.mis()[0].at, P = D.P(); if (P.car) { P.car.y = D.H(P.x, P.z); P.car = null; } P.x = m[0] - 7; P.z = m[1] + 3; P.y = D.H(P.x, P.z); });
      await spule(page, 1);
      const a = await lage(page), cdp = await page.context().newCDPSession(page), x = viewport.width * .2, y = viewport.height * .7;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 50 }] });
      await spule(page, 1.5);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      const b = await lage(page);
      expect(Math.hypot(b.x - a.x, b.z - a.z), 'Stick läuft').toBeGreaterThan(1.5);
      expect(fehler).toEqual([]);
    });
  });
