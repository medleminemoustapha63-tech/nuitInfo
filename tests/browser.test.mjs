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

test("page() : la machine suit le vrai chargement des images, puis le café est prêt", { skip }, async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
  let n = 0;
  await p.route("http://test.local/img/*", async (r) => { const i = n++; await new Promise((ok) => setTimeout(ok, 300 + i * 250)); r.fulfill({ contentType: "image/png", body: png }); });
  await p.route("http://test.local/lib.js", (r) => r.fulfill({ contentType: "text/javascript", body: lib }));
  const imgs = Array.from({ length: 6 }, (_, i) => `<img src="/img/${i}.png" width="10" height="10">`).join("");
  await p.route("http://test.local/", (r) => r.fulfill({ contentType: "text/html", body:
    `<!doctype html><script src="/lib.js" data-litha-page data-delay="0" data-machine="barista"></script><body>${imgs}</body>` }));
  const seen = [];
  await p.goto("http://test.local/", { waitUntil: "commit" });
  let barista = false;
  for (let i = 0; i < 12; i++) {
    barista = barista || await p.evaluate(() => !!document.querySelector(".litha-machine circle[cx='198']"));
    seen.push(await p.evaluate(() => Number(document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow") || -1)));
    await p.waitForTimeout(150);
  }
  let pret = false;
  for (let t = 0; t < 160 && !pret; t++) { // jusqu'à 8 s, toutes les 50 ms
    pret = await p.evaluate(() => !!document.querySelector(".litha-done"));
    if (!pret) await p.waitForTimeout(50);
  }
  assert.ok(pret, "le café est prêt à la fin du chargement");
  const shown = seen.filter((v) => v >= 0);
  assert.ok(shown.length > 3, "la machine était affichée pendant le chargement");
  assert.ok(Math.max(...shown) > Math.min(...shown), "la progression a monté : " + shown.join(","));
  assert.ok(barista, "machine barista affichée");
  await p.waitForFunction(() => !document.querySelector(".litha-ov"), null, { timeout: 5000 }); // fermeture automatique
  await ctx.close();
});

test("page() : une page rapide n'affiche rien (pas de clignotement)", { skip }, async () => {
  const p = await page();
  const shown = await p.evaluate(async () => {
    const l = LithaCoffeeLoader.page(); // la page est déjà chargée
    await new Promise((r) => setTimeout(r, 500));
    return !!document.querySelector(".litha-ov") || (l && l.isOpen);
  });
  assert.equal(shown, false);
});

test("compteur écologique : octets reçus par fetch() et CO₂ estimé (Sustainable Web Design v4)", { skip }, async () => {
  const p = await (await browser.newContext()).newPage();
  const body = Buffer.alloc(2_000_000, 97); // 2 Mo
  await p.route("http://test.local/gros", (r) => r.fulfill({ status: 200, contentType: "application/octet-stream", body }));
  await p.route("http://test.local/", (r) => r.fulfill({ contentType: "text/html; charset=utf-8", body: `<meta charset="utf-8"><script>${lib}</script>` }));
  await p.goto("http://test.local/");
  const r = await p.evaluate(async () => {
    const l = new LithaCoffeeLoader({ autoClose: false });
    await l.fetch("/gros");
    return { text: document.querySelector(".litha-eco").textContent, fp: l.footprint, unMo: LithaCoffeeLoader.co2FromBytes(1e6) };
  });
  assert.ok(r.fp.bytes >= 2_000_000, "au moins 2 Mo mesurés");
  assert.ok(Math.abs(r.unMo - 0.1482) < 0.0001, "1 Mo ≈ 0,148 g CO₂e");
  assert.match(r.text, /Mo reçus · ≈ 0,\d+ g CO₂e/);
});

test("compteur écologique : rien ne s'affiche sans octets mesurés, et eco: false le masque", { skip }, async () => {
  const p = await page();
  const r = await p.evaluate(() => {
    new LithaCoffeeLoader().start(50);
    const vide = document.querySelector(".litha-eco").textContent;
    const l2 = new LithaCoffeeLoader({ eco: false }).start(10); l2.addBytes(5e6);
    const masque = document.querySelectorAll(".litha-eco")[1].textContent;
    return [vide, masque];
  });
  assert.deepEqual(r, ["", ""]);
});

test("reveal flood : le café recouvre l'écran puis se retire et révèle la page", { skip }, async () => {
  const p = await page();
  await p.evaluate(() => { window.l = new LithaCoffeeLoader({ reveal: "flood", autoClose: false }).start(0); l.setProgress(100); });
  await p.waitForSelector(".litha-card.litha-done");
  await p.evaluate(() => l.hide());
  assert.equal(await p.locator(".litha-flood").count(), 1, "la vague apparaît");
  await p.waitForFunction(() => !document.querySelector(".litha-flood") && !document.querySelector(".litha-ov"), null, { timeout: 4000 });
});

test("reveal flood + animations réduites : simple fermeture, pas de vague", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  await p.evaluate(() => { window.l = new LithaCoffeeLoader({ reveal: "flood", autoClose: false }).start(0); l.setProgress(100); });
  await p.waitForSelector(".litha-card.litha-done");
  await p.evaluate(() => l.hide());
  assert.equal(await p.locator(".litha-flood").count(), 0);
  assert.equal(await p.locator(".litha-ov").count(), 0);
});

test("Web Component : sound=\"false\" coupe le son, et tous les attributs sont lus", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  const r = await p.evaluate(() => {
    LithaCoffeeLoader.defineElement();
    document.body.insertAdjacentHTML("beforeend", `<litha-coffee-loader id="a" sound="false" auto-close="800" show-percent="false"
      closable="true" ready-text="Prêt !" error-text="Raté" eco="false" reveal="flood" humor="false" sugar="false" beans="false"
      code-screen="false" tip-interval="2500" sound-toggle="false"></litha-coffee-loader><litha-coffee-loader id="b" sound></litha-coffee-loader>`);
    const a = document.getElementById("a").loader.opts, b = document.getElementById("b").loader.opts;
    return { a: [a.sound, a.autoClose, a.showPercent, a.closable, a.readyText, a.errorText, a.eco, a.reveal, a.humor, a.sugar, a.beans, a.codeScreen, a.tipInterval, a.soundToggle], b: b.sound };
  });
  assert.deepEqual(r.a, [false, 800, false, true, "Prêt !", "Raté", false, "flood", false, false, false, false, 2500, false]);
  assert.equal(r.b, true, "sound sans valeur = activé");
});

test("Web Component : propriétés JavaScript et méthodes sur l'élément", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  const r = await p.evaluate(() => {
    LithaCoffeeLoader.defineElement();
    const el = document.createElement("litha-coffee-loader");
    document.body.append(el);
    el.drink = "latte"; el.autoClose = 900; el.sound = false; el.showPercent = false;
    const attrs = [el.getAttribute("drink"), el.getAttribute("auto-close"), el.getAttribute("sound"), el.drink, el.autoClose, el.showPercent];
    const opts = [el.loader.opts.drink, el.loader.opts.autoClose, el.loader.opts.showPercent];
    const same = el.start(0) === el;
    el.setProgress(40);
    return { attrs, opts, same, open: el.open, hasDone: typeof el.done, hasFail: typeof el.fail, hasSet: typeof el.set };
  });
  assert.deepEqual(r.attrs, ["latte", "900", "false", "latte", 900, false]);
  assert.deepEqual(r.opts, ["latte", 900, false]);
  assert.ok(r.same && r.open, "start() renvoie l'élément et pose l'attribut open");
  assert.deepEqual([r.hasDone, r.hasFail, r.hasSet], ["function", "function", "function"]);
  await p.evaluate(() => document.querySelector("litha-coffee-loader").done());
  await p.waitForSelector(".litha-card.litha-done");
  await p.evaluate(() => document.querySelector("litha-coffee-loader").stop());
  assert.equal(await p.evaluate(() => document.querySelector("litha-coffee-loader").open), false);
});

test("Web Component : les couleurs --litha-* posées en CSS sur l'élément sont appliquées", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  const accent = await p.evaluate(() => {
    LithaCoffeeLoader.defineElement();
    document.head.insertAdjacentHTML("beforeend", "<style>litha-coffee-loader{--litha-accent:#ff0000;--litha-body:#123456}</style>");
    document.body.insertAdjacentHTML("beforeend", '<litha-coffee-loader open progress="30"></litha-coffee-loader>');
    const card = document.querySelector(".litha-card");
    return [getComputedStyle(card).getPropertyValue("--litha-accent").trim(), getComputedStyle(card).getPropertyValue("--litha-body").trim()];
  });
  assert.deepEqual(accent, ["#ff0000", "#123456"]);
});

test("Web Component : inline affiche la machine dans l'élément", { skip }, async () => {
  const p = await page({ reducedMotion: "reduce" });
  const inside = await p.evaluate(() => {
    LithaCoffeeLoader.defineElement();
    document.body.insertAdjacentHTML("beforeend", '<litha-coffee-loader inline open progress="50"></litha-coffee-loader>');
    return !!document.querySelector("litha-coffee-loader .litha-card");
  });
  assert.ok(inside);
});
