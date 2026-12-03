// Tests dans un vrai navigateur (Chromium) avec Playwright.
// Prérequis : npm i -D playwright && npx playwright install chromium
// Sans Playwright installé, ces tests sont ignorés (skip).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pw = await import("playwright").catch(() => null);
const skip = pw ? false : "Playwright non installé";
const lib = readFileSync(new URL("../dist/litha-coffee-loader.umd.js", import.meta.url), "utf8");

let browser;
async function page({ reducedMotion = "no-preference" } = {}) {
  const ctx = await browser.newContext({ reducedMotion });
  const p = await ctx.newPage();
  await p.setContent(`<!doctype html><button id="trigger">ouvrir</button><script>${lib}</script>`);
  await p.focus("#trigger");
  return p;
}

before(async () => { if (pw) browser = await pw.chromium.launch(); });
after(async () => { if (browser) await browser.close(); });

test("ouvre une modale accessible puis la ferme et rend le focus", { skip }, async () => {
  const p = await page();
  await p.evaluate(() => { window.l = new LithaCoffeeLoader().start(30); });
  const dlg = p.locator('[role="dialog"]');
  assert.equal(await dlg.getAttribute("aria-modal"), "true");
  await p.waitForFunction(() => document.querySelector('[role="progressbar"]').getAttribute("aria-valuenow") === "30");
  await p.evaluate(() => l.stop());
  await p.waitForFunction(() => !document.querySelector(".litha-ov"));
  assert.equal(await p.evaluate(() => document.activeElement.id), "trigger");
});

test("100 % déclenche onDone, le café est prêt et Échap ferme", { skip }, async () => {
  const p = await page();
  await p.evaluate(() => { window.done = 0; window.l = new LithaCoffeeLoader({ onDone: () => done++ }).start(0); l.setProgress(100); });
  await p.waitForFunction(() => window.done === 1);
  assert.ok(await p.locator(".litha-card.litha-done").count());
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => !document.querySelector(".litha-ov"));
});

test("la progression ne redescend jamais", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  const v = await p.evaluate(() => { const l = new LithaCoffeeLoader().start(60); l.setProgress(20); return l.progress; });
  assert.equal(v, 60);
});

test("une promesse rejetée affiche l'erreur et rejette track()", { skip }, async () => {
  const p = await page();
  const msg = await p.evaluate(() => new LithaCoffeeLoader().track(Promise.reject(new Error("boom"))).catch((e) => e.message));
  assert.equal(msg, "boom");
  assert.ok(await p.locator(".litha-card.litha-error").count());
});

test("prefers-reduced-motion : aucune animation sur le filet de café", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  await p.evaluate(() => new LithaCoffeeLoader().start(40));
  const anim = await p.evaluate(() => getComputedStyle(document.querySelector(".litha-stream")).animationName);
  assert.equal(anim, "none");
});

test("le son est coupé par défaut et le bouton bascule", { skip }, async () => {
  const p = await page();
  await p.evaluate(() => { window.l = new LithaCoffeeLoader().start(10); });
  const btn = p.locator(".litha-snd");
  assert.equal(await btn.getAttribute("aria-pressed"), "false");
  await btn.click();
  assert.equal(await btn.getAttribute("aria-pressed"), "true");
});

test("fetch() accepte une réponse 204 sans corps", { skip }, async () => {
  const p = await (await browser.newContext()).newPage();
  await p.route("http://test.local/vide", (r) => r.fulfill({ status: 204 }));
  await p.route("http://test.local/", (r) => r.fulfill({ contentType: "text/html", body: `<script>${lib}</script>` }));
  await p.goto("http://test.local/");
  const status = await p.evaluate(() => new LithaCoffeeLoader().fetch("/vide").then((r) => r.status));
  assert.equal(status, 204);
});

test("easter egg : clic sur la machine et touche S ajoutent un sucre", { skip }, async () => {
  const p = await page();
  await p.evaluate(() => { window.n = 0; window.l = new LithaCoffeeLoader({ onSugar: (k) => (n = k) }).start(20); });
  await p.locator(".litha-machine").click();
  await p.keyboard.press("s");
  assert.equal(await p.evaluate(() => n), 2);
  assert.match(await p.locator(".litha-drink").textContent(), /2 sucres/);
});

test("l'écran de la machine affiche une commande pendant l'extraction", { skip }, async () => {
  const p = await page();
  await p.evaluate(() => new LithaCoffeeLoader().start(10));
  assert.match(await p.locator(".litha-code").textContent(), /^\$ /);
});

test("les 14 modèles de machine s'affichent avec écran, voyant et pourcentage", { skip }, async () => {
  const p = await page();
  const models = await p.evaluate(() => LithaCoffeeLoader.machines);
  assert.deepEqual(models, ["classique", "vintage", "barista", "compacte", "automatique", "filtre", "dosettes", "distributeur", "percolateur", "moka", "piston", "pourover", "siphon", "coldbrew"]);
  for (const m of models) {
    const ok = await p.evaluate((m) => {
      const l = new LithaCoffeeLoader({ machine: m }).start(42);
      const c = document.querySelector(".litha-card:last-of-type") || document;
      const r = ["litha-screen", "litha-led", "litha-pct", "litha-code", "litha-machine"].every((k) => document.querySelector(".litha-ov:last-child ." + k));
      l.destroy();
      return r;
    }, m);
    assert.ok(ok, m);
  }
});

test("mode intégré : la machine s'affiche dans la page sans bloquer le clavier", { skip }, async () => {
  const p = await page();
  await p.evaluate(() => {
    const box = document.createElement("div"); box.id = "box"; document.body.append(box);
    const after = document.createElement("button"); after.id = "after"; after.textContent = "après"; document.body.append(after);
    new LithaCoffeeLoader({ inline: true, container: box, closable: false, soundToggle: false }).start(30);
  });
  assert.equal(await p.locator("#box .litha-ov.litha-inline").count(), 1);
  assert.equal(await p.locator('#box [role="group"]').count(), 1);
  assert.equal(await p.evaluate(() => document.activeElement.id), "trigger");
  await p.keyboard.press("Tab");
  assert.equal(await p.evaluate(() => document.activeElement.id), "after");
});

test("valeur inconnue : avertissement dans la console et valeur par défaut", { skip }, async () => {
  const p = await page();
  const warns = []; p.on("console", (m) => m.type() === "warning" && warns.push(m.text()));
  const r = await p.evaluate(() => { const l = new LithaCoffeeLoader({ drink: "mocha", machine: "fusee", lang: "xx" }); return [l.opts.drink, l.opts.machine, l.opts.lang]; });
  assert.deepEqual(r, ["espresso", "classique", "fr"]);
  assert.equal(warns.length, 3);
  assert.match(warns[0], /mocha/);
});

test("set() change le titre tout de suite et redessine la machine en gardant la progression", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  await p.evaluate(() => { window.l = new LithaCoffeeLoader({ autoClose: false }).start(40); });
  await p.evaluate(() => l.set({ title: "Nouveau titre" }));
  assert.equal(await p.locator(".litha-t").textContent(), "Nouveau titre");
  await p.evaluate(() => l.set({ machine: "vintage", drink: "latte" }));
  await p.waitForFunction(() => document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow") === "40");
  assert.equal(await p.locator(".litha-ov").count(), 1, "une seule fenêtre");
  assert.equal(await p.locator(".litha-drink").textContent(), "Latte");
});

test("Web Component : une réouverture repart à zéro et suit la nouvelle progression", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  await p.evaluate(() => {
    LithaCoffeeLoader.defineElement();
    const el = document.createElement("litha-coffee-loader");
    el.setAttribute("open", ""); el.setAttribute("progress", "90");
    document.body.append(el); window.el = el;
  });
  await p.waitForFunction(() => document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow") === "90");
  await p.evaluate(() => el.removeAttribute("open"));
  await p.waitForFunction(() => !document.querySelector(".litha-ov"));
  await p.evaluate(() => { el.setAttribute("open", ""); el.setAttribute("progress", "10"); });
  await p.waitForFunction(() => document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow") === "10");
  await p.evaluate(() => el.setAttribute("machine", "moka"));
  await p.waitForFunction(() => !!document.querySelector('.litha-machine g[transform]'));
});
