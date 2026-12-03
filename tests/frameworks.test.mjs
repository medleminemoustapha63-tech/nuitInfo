// Tests des intégrations React et Vue, dans un vrai navigateur (Playwright).
// React : utilise la vraie bibliothèque React si elle est installée (npm i -D react react-dom), sinon le test est ignoré.
// Vue : un petit Vue simulé suffit (le composable n'utilise que onBeforeUnmount et unref).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(path.join(root, "package.json"));
const pw = await import("playwright").catch(() => null);

let reactPaths = null;
try { reactPaths = { react: require.resolve("react"), client: require.resolve("react-dom/client") }; } catch { /* React absent */ }

// Mini-assembleur CommonJS : regroupe React et ReactDOM pour le navigateur, sans outil de build.
function bundle(entries) {
  const mods = new Map();
  const add = (file) => {
    if (mods.has(file)) return;
    mods.set(file, null);
    const src = readFileSync(file, "utf8");
    const deps = {};
    for (const [, spec] of src.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)) {
      const r = createRequire(file).resolve(spec);
      deps[spec] = r;
      add(r);
    }
    mods.set(file, { src, deps });
  };
  for (const e of Object.values(entries)) add(e);
  const table = [...mods].map(([f, m]) => `${JSON.stringify(f)}: [function (module, exports, require) {\n${m.src}\n}, ${JSON.stringify(m.deps)}]`).join(",\n");
  return `(function () {
var process = { env: { NODE_ENV: "production" } };
var defs = {${table}}, cache = {};
function load(f) { if (cache[f]) return cache[f].exports; var m = cache[f] = { exports: {} }; var d = defs[f];
  d[0].call(m.exports, m, m.exports, function (s) { return load(d[1][s]); }); return m.exports; }
${Object.entries(entries).map(([k, f]) => `window.${k} = load(${JSON.stringify(f)});`).join("\n")}
})();`;
}

const routes = {};
let server, base, browser;

before(async () => {
  if (!pw) return;
  if (reactPaths) {
    routes["/__react.js"] = ["text/javascript", bundle({ __React: reactPaths.react, __ReactDOMClient: reactPaths.client })];
    routes["/__react-shim.js"] = ["text/javascript",
      `const R = window.__React; export default R; export const { useEffect, useRef, useMemo, useState, createElement } = R;`];
    routes["/__react-dom-shim.js"] = ["text/javascript", `export const { createRoot } = window.__ReactDOMClient;`];
  }
  routes["/__vue-shim.js"] = ["text/javascript",
    `window.__unmount = []; export const onBeforeUnmount = (f) => window.__unmount.push(f); export const unref = (v) => (v && "value" in v ? v.value : v);`];
  routes["/"] = ["text/html", `<!doctype html><script type="importmap">{"imports":{"react":"/__react-shim.js","react-dom/client":"/__react-dom-shim.js","vue":"/__vue-shim.js"}}</script>
${reactPaths ? '<script src="/__react.js"></script>' : ""}<div id="root"></div>`];
  server = createServer((req, res) => {
    const u = req.url.split("?")[0];
    if (routes[u]) { res.setHeader("Content-Type", routes[u][0]); return res.end(routes[u][1]); }
    const f = path.join(root, u);
    if (f.startsWith(root) && existsSync(f)) { res.setHeader("Content-Type", "text/javascript"); return res.end(readFileSync(f)); }
    res.statusCode = 404; res.end();
  }).listen(0);
  base = `http://localhost:${server.address().port}`;
  browser = await pw.chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (server) server.close(); });

test("React : <CoffeeLoader> suit les props open et progress", { skip: !pw ? "Playwright absent" : !reactPaths ? "React non installé" : false }, async () => {
  const p = await browser.newPage();
  const errors = []; p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(base + "/");
  await p.evaluate(async () => {
    const { createElement: h, useState } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { CoffeeLoader } = await import("/react/index.js");
    window.done = 0;
    function App() {
      const [state, set] = useState({ open: false, progress: 0 });
      window.setApp = set;
      return h(CoffeeLoader, { open: state.open, progress: state.progress, machine: "moka", autoClose: false, onDone: () => window.done++ });
    }
    createRoot(document.getElementById("root")).render(h(App));
  });
  assert.equal(await p.locator(".litha-ov").count(), 0, "fermé au départ");
  await p.evaluate(() => window.setApp({ open: true, progress: 40 }));
  await p.waitForFunction(() => document.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow") === "40");
  assert.ok(await p.locator('.litha-machine circle').count(), "la machine moka est dessinée");
  await p.evaluate(() => window.setApp({ open: true, progress: 100 }));
  await p.waitForFunction(() => window.done === 1);
  await p.evaluate(() => window.setApp({ open: false, progress: 100 }));
  await p.waitForFunction(() => !document.querySelector(".litha-ov"));
  assert.deepEqual(errors, []);
});

test("React : useLithaLoader suit une promesse et nettoie au démontage", { skip: !pw ? "Playwright absent" : !reactPaths ? "React non installé" : false }, async () => {
  const p = await browser.newPage();
  await p.goto(base + "/");
  const result = await p.evaluate(async () => {
    const { createElement: h } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { useLithaLoader } = await import("/react/index.js");
    let coffee;
    function Page() { coffee = useLithaLoader({ machine: "barista", autoClose: false }); return null; }
    const root = createRoot(document.getElementById("root"));
    root.render(h(Page));
    await new Promise((r) => setTimeout(r, 50));
    const value = await coffee.track(new Promise((r) => setTimeout(() => r("données"), 300)), 300);
    const open = !!document.querySelector(".litha-ov");
    root.unmount();
    await new Promise((r) => setTimeout(r, 400));
    return { value, open, after: !!document.querySelector(".litha-ov") };
  });
  assert.deepEqual(result, { value: "données", open: true, after: false });
});

test("Vue : useLithaLoader ouvre le loader et le détruit au démontage", { skip: !pw ? "Playwright absent" : false }, async () => {
  const p = await browser.newPage();
  await p.goto(base + "/");
  const result = await p.evaluate(async () => {
    const { useLithaLoader } = await import("/vue/index.js");
    const coffee = useLithaLoader({ value: { machine: "siphon", autoClose: false } });
    coffee.start(50);
    const opened = !!document.querySelector(".litha-ov");
    const siphon = !!document.querySelector('.litha-machine ellipse[rx="28"]');
    window.__unmount.forEach((f) => f());
    await new Promise((r) => setTimeout(r, 400));
    return { opened, siphon, after: !!document.querySelector(".litha-ov") };
  });
  assert.deepEqual(result, { opened: true, siphon: true, after: false });
});
