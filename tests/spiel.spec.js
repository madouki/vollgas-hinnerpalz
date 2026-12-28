import { test, expect } from '@playwright/test';
import { wache, lade, los, spule, lage } from './hilfe.js';

test('Neues Spiel startet über das Menü, mit laufender Bildschleife', async ({ page }) => {
  const fehler = await wache(page);
  await lade(page);
  await page.locator('#go').click();
  await expect(page.locator('#hud')).toBeVisible();
  const t = await page.evaluate(() => __spiel.t);
  await page.waitForFunction(t => __spiel.t > t + .3, t, { timeout: 60_000 });
  expect(fehler).toEqual([]);
});

test('Steuerung: laufen, springen, einsteigen, fahren, Karte, Pause', async ({ page }) => {
  const fehler = await wache(page);
  await los(page);
  await spule(page, 1);
  const a = await lage(page);
  await page.keyboard.down('KeyW'); await spule(page, 1.5); await page.keyboard.up('KeyW');
  const b = await lage(page);
  expect(Math.hypot(b.x - a.x, b.z - a.z), 'W läuft').toBeGreaterThan(2);
  await spule(page, 1);
  const y = (await lage(page)).y;
  await page.keyboard.down('Space'); await spule(page, .25); await page.keyboard.up('Space');
  expect((await lage(page)).y, 'Leertaste springt').toBeGreaterThan(y + .3);
  await spule(page, 2);

  // Auto auf eine freie Straße stellen und mit E einsteigen
  await page.evaluate(() => { const G = __spiel, D = G.dbg, s = D.gp.strecken()[1].p[60]; for (const c of [...G.cars]) if (Math.hypot(c.x - s.x, c.z - s.z) < 40) c.x += 500; D.spawnCar('hutzel', s.x, s.z, s.yaw, 'parked'); const P = D.P(); P.x = s.x + Math.cos(s.yaw) * 2.2; P.z = s.z - Math.sin(s.yaw) * 2.2; P.y = D.H(P.x, P.z); });
  await spule(page, .3);
  await page.keyboard.press('KeyE'); await spule(page, .3);
  expect((await lage(page)).auto, 'E steigt ein').toBe('hutzel');
  const c = await lage(page);
  await page.keyboard.down('KeyW'); await spule(page, 2); await page.keyboard.up('KeyW');
  const d = await lage(page);
  expect(Math.hypot(d.x - c.x, d.z - c.z), 'W gibt Gas').toBeGreaterThan(8);
  await page.keyboard.down('KeyS'); await spule(page, 1.5); await page.keyboard.up('KeyS');
  expect((await lage(page)).vf, 'S bremst').toBeLessThan(d.vf);

  await page.keyboard.press('KeyM');
  await expect(page.locator('#karte')).toBeVisible();
  await page.keyboard.press('KeyM');
  await expect(page.locator('#karte')).toBeHidden();
  await page.keyboard.press('KeyP');
  await expect(page.locator('#pause')).toBeVisible();
  await page.keyboard.press('KeyP');
  await expect(page.locator('#pause')).toBeHidden();
  expect(fehler).toEqual([]);
});

test('Alle Aufträge lassen sich Schritt für Schritt bis zum Lohn durchlaufen', async ({ page }) => {
  const fehler = await wache(page);
  await los(page);
  const namen = await page.evaluate(() => __spiel.dbg.mis().map(m => m.n));
  expect(namen.length).toBeGreaterThanOrEqual(11);
  for (const [i, name] of namen.entries()) await test.step(name, async () => {
    const vor = fehler.length;
    // Schritte werden mit der eingebauten Überspringen-Funktion abgeschlossen, dazwischen läuft das Spiel weiter
    const r = await page.evaluate(i => {
      const G = __spiel, D = G.dbg, m = D.mis()[i], P = D.P(), geld = G.money; let n = 0, haengt = '';
      G.prog = i; G.heat = 0; for (const c of G.cars) if (c.mode === 'police') c.x += 5000; // Streife aus dem vorigen Auftrag wegschicken
      P.x = m.at[0]; P.z = m.at[1]; P.y = D.H(P.x, P.z); P.hp = 100;
      D.startMis(m);
      while (G.mis && n++ < m.steps.length * 3 + 20) {
        for (let k = 0; k < 45 && G.mis; k++) { if (G.state === 'band') { const b = D.band(); if (b?.x[0]) D.bandHit(b.x[0].k); D.bandStep(1 / 30); } else D.sim(1 / 30); }
        if (G.state === 'band') { for (let k = 0; k < 30 * 120 && G.state === 'band'; k++) { const b = D.band(); if (b?.x[0]) D.bandHit(b.x[0].k); D.bandStep(1 / 30); } if (G.state === 'band') { haengt = 'Fließband endet nicht'; break; } }
        D.view(1 / 30); D.hud();
        if (G.mis) D.misSkip();
      }
      if (G.mis) haengt ||= 'hängt in Schritt ' + G.mis.i + ': ' + JSON.stringify(G.mis.cur)?.slice(0, 120);
      return { haengt, prog: G.prog, lohn: G.money - geld, gescheitert: G.retry === m };
    }, i);
    expect.soft(r.haengt, name).toBe('');
    expect.soft(r.gescheitert, `${name}: unterwegs gescheitert`).toBe(false);
    expect.soft(r.prog, `${name}: als erledigt vermerkt`).toBe(i + 1);
    expect.soft(r.lohn, `${name}: Lohn`).toBeGreaterThan(0);
    expect.soft((await lage(page)).kaputt, `${name}: ungültige Zahlen`).toBe(0);
    expect.soft(fehler.slice(vor), name).toEqual([]);
  });
});

test('Alle Straßenrennen kommen ins Ziel', async ({ page }) => {
  const fehler = await wache(page);
  await los(page);
  const namen = await page.evaluate(() => __spiel.dbg.gp.strecken().map(s => s.n));
  expect(namen.length).toBeGreaterThanOrEqual(6);
  for (const [i, name] of namen.entries()) await test.step(name, async () => {
    const vor = fehler.length;
    const r = await page.evaluate(i => {
      const G = __spiel, D = G.dbg, gp = D.gp, M = D.M, s = gp.strecken()[i];
      const zu = s.p.filter(q => M.inSolid(q.x, q.z, D.H(q.x, q.z) + 1)).length;
      gp.starte(i); gp.lauf().me.auto = 1; // der Computer fährt auch das eigene Auto
      let k = 0; for (; k < 30 * 400 && !gp.lauf()?.me.z; k++) { D.sim(1 / 30); if (k % 300 === 0) { D.view(1 / 30); D.hud(); } }
      const R = gp.lauf(), o = { zu, ziel: !!R?.me.z, zeit: Math.round(R?.t ?? 0), stand: R?.F.map(F => ({ n: F.n, r: F.r, anteil: (F.r * s.p.length + F.i) / (s.r * s.p.length) })) };
      for (let j = 0; j < 30 * 8; j++) if (G.state === 'play') D.sim(1 / 30);
      D.view(1 / 30); o.ende = G.state; return o;
    }, i);
    expect.soft(r.zu, `${name}: Streckenpunkte stecken in Gebäuden`).toBe(0);
    expect.soft(r.ziel, `${name}: Ziel erreicht`).toBe(true);
    expect.soft(r.stand.filter(F => F.anteil < .5).map(F => F.n), `${name}: Gegner bleiben hängen`).toEqual([]);
    expect.soft(r.ende, `${name}: Ergebnis wird gezeigt`).toBe('gpe');
    await page.evaluate(() => { __spiel.dbg.gp.ende(); __spiel.dbg.show('play'); document.getElementById('gpe').hidden = true; });
    expect.soft(fehler.slice(vor), name).toEqual([]);
  });
});

test('Parcours, Drohnen und Wandelauto starten und laufen', async ({ page }) => {
  const fehler = await wache(page);
  await los(page);
  await page.evaluate(() => document.getElementById('flug').onclick());
  const n = await page.locator('#mil button').count();
  expect(n).toBeGreaterThanOrEqual(10);
  for (let i = 0; i < n; i++) {
    const name = await page.locator('#mil button b').nth(i).textContent();
    await test.step(name, async () => {
      const vor = fehler.length;
      await page.evaluate(i => document.querySelectorAll('#mil button')[i].onclick(), i);
      await page.keyboard.down('KeyW'); await spule(page, 5); await page.keyboard.up('KeyW');
      const l = await lage(page);
      expect.soft(l.kaputt, `${name}: ungültige Zahlen`).toBe(0);
      expect.soft(l.unter, `${name}: unter dem Boden`).toBeLessThan(2);
      expect.soft(fehler.slice(vor), name).toEqual([]);
    });
  }
});

test('Alle Orte lassen sich besuchen, alle Aufträge sind erreichbar', async ({ page }) => {
  const fehler = await wache(page);
  await los(page);
  const r = await page.evaluate(() => {
    const G = __spiel, D = G.dbg, P = D.P(), schlecht = [], weg = [];
    for (const [k, l] of Object.entries(D.LM)) {
      const o = Array.isArray(l[0]) ? l[0] : l; // Wege bestehen aus mehreren Punkten
      P.x = o[0]; P.z = o[1]; P.y = D.H(P.x, P.z); P.vy = 0; P.hp = 100;
      for (let i = 0; i < 10; i++) D.sim(1 / 30);
      D.view(1 / 30); D.hud();
      if (![P.x, P.y, P.z].every(Number.isFinite) || D.H(P.x, P.z) - P.y > 2) schlecht.push(k);
    }
    const s = D.mis()[0].at;
    for (const m of D.mis()) {
      if (D.M.inSolid(m.at[0], m.at[1], D.H(...m.at) + 1)) weg.push(m.n + ': Start steckt in einem Gebäude');
      if (m !== D.mis()[0]) { const w = D.M.route(...s, ...m.at), e = w?.at(-1); if (!e || Math.hypot(e.x - m.at[0], e.z - m.at[1]) > 60) weg.push(m.n + ': Navi findet keinen Weg'); }
    }
    return { orte: Object.keys(D.LM).length, schlecht, weg };
  });
  expect(r.orte).toBeGreaterThan(90);
  expect.soft(r.schlecht, 'Orte ohne festen Boden').toEqual([]);
  expect.soft(r.weg).toEqual([]);
  expect(fehler).toEqual([]);
});

test('Drei Minuten freies Spiel bei Tag, Nacht und Regen', async ({ page }) => {
  const fehler = await wache(page);
  await los(page);
  for (const [h, regen] of [[12, 0], [23, 0], [18, 1]]) {
    await page.evaluate(([h, r]) => { __spiel.hour = h; __spiel.rw = r; __spiel.rain = r; __spiel.rainT = 999; __spiel.ruhe = false; }, [h, regen]);
    for (let i = 0; i < 6; i++) { await spule(page, 10); expect((await lage(page)).kaputt).toBe(0); }
  }
  expect(fehler).toEqual([]);
});

test('Spielstand übersteht das Neuladen', async ({ page }) => {
  const fehler = await wache(page);
  await los(page);
  await page.evaluate(() => { const G = __spiel; G.prog = 2; G.money = 5; G.dbg.misWeg(); G.money = 777; G.dbg.misWeg(); });
  await lade(page);
  await expect(page.locator('#go')).toHaveText('Weiterfahren');
  await page.locator('#go').click();
  expect(await page.evaluate(() => [__spiel.prog, __spiel.money])).toEqual([4, 777]);
  expect(fehler).toEqual([]);
});

for (const [q, name] of [[0, 'Schön'], [1, 'Ausgewogen'], [2, 'Schnell']])
  test(`Grafikstufe ${name} zeichnet ohne Fehler`, async ({ page }) => {
    const fehler = await wache(page);
    await page.addInitScript(q => localStorage.setItem('vw-grafik', String(q)), q);
    await los(page);
    expect(await page.evaluate(() => __spiel.q)).toBe(q);
    for (const h of [12, 23]) { await page.evaluate(h => { __spiel.hour = h; }, h); await spule(page, .2); }
    expect(fehler).toEqual([]);
  });
