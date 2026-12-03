// Tests sans navigateur : import côté serveur (SSR) et forme du build UMD/CJS.
// Lancer : npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

test("l'import ESM fonctionne sans DOM (SSR) et show() ne plante pas", async () => {
  const mod = await import("../src/index.js");
  assert.equal(typeof mod.default, "function");
  assert.deepEqual(mod.drinks, ["espresso", "lungo", "cappuccino", "latte"]);
  const l = new mod.LithaLoader({ drink: "latte" });
  assert.equal(l.show(), l);
  assert.equal(l.isOpen, false);
});

test("le build CommonJS expose la classe et ses aides", () => {
  const require = createRequire(import.meta.url);
  const L = require("../dist/litha-coffee-loader.cjs");
  assert.equal(typeof L, "function");
  assert.equal(L.LithaLoader, L);
  assert.equal(typeof L.defineElement, "function");
  assert.ok(Array.isArray(L.drinks));
});

test("les options par défaut respectent le cahier des charges", async () => {
  const { LithaLoader } = await import("../src/index.js");
  const l = new LithaLoader();
  assert.equal(l.opts.sound, false, "le son doit être désactivé par défaut");
  assert.equal(l.opts.drink, "espresso");
  assert.equal(l.opts.closable, "done");
});
