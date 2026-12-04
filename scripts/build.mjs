// Génère dist/litha-coffee-loader.umd.js à partir de src/index.js (aucune dépendance).
// Usage : npm run build
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const src = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");

// Allègement du fichier publié (src/index.js reste lisible) :
// retire les commentaires sur des lignes entières et l'indentation, inutiles au navigateur.
// L'indentation à l'intérieur des gabarits SVG/CSS ne change pas le rendu.
function compact(code) {
  const out = [];
  let inBlock = false, keep = false;
  for (const line of code.split("\n")) {
    const t = line.trim();
    if (keep) { out.push(t); if (t.includes("*/")) keep = false; continue; } // en-tête de licence conservé
    if (inBlock) { if (t.includes("*/")) inBlock = false; continue; }
    if (t.startsWith("/*!")) { out.push(t); keep = !t.includes("*/"); continue; }
    if (t.startsWith("/*")) { if (!t.includes("*/")) inBlock = true; continue; }
    if (t.startsWith("//") || t === "") continue;
    out.push(t);
  }
  return out.join("\n");
}
const body = compact(src)
  .replace(/^export default .*$/m, "")
  .replace(/^export (class|function|const) /gm, "$1 ");

const umd = `(function (root, factory) {
  if (typeof define === "function" && define.amd) define([], factory);
  else if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LithaCoffeeLoader = factory();
})(typeof self !== "undefined" ? self : this, function () {
"use strict";
${body}
LithaLoader.LithaLoader = LithaLoader;
LithaLoader.defineElement = defineElement;
LithaLoader.drinks = drinks;
LithaLoader.machines = machines;
LithaLoader.machinePreview = machinePreview;
LithaLoader.co2FromBytes = co2FromBytes;
LithaLoader.SWD = SWD;
// Mode « sans code » : balise script du fichier avec l'attribut data-litha-page (et data-machine, data-drink, data-delay, data-min)
if (typeof document !== "undefined" && document.currentScript && document.currentScript.hasAttribute("data-litha-page")) {
  var d = document.currentScript.dataset;
  LithaLoader.page({ machine: d.machine || undefined, drink: d.drink || undefined, lang: d.lang || undefined, delay: d.delay ? Number(d.delay) : undefined, minDuration: d.min ? Number(d.min) : undefined, reveal: d.reveal || undefined, eco: d.eco ? d.eco !== "false" : undefined });
}
return LithaLoader;
});
`;

if (umd.includes("</script")) throw new Error("dist contient </script : impossible à intégrer dans une page");
mkdirSync(new URL("../dist/", import.meta.url), { recursive: true });
writeFileSync(new URL("../dist/litha-coffee-loader.umd.js", import.meta.url), umd);
// même contenu en .cjs pour require() (le paquet est "type": "module")
writeFileSync(new URL("../dist/litha-coffee-loader.cjs", import.meta.url), umd);
console.log("dist/litha-coffee-loader.umd.js + .cjs générés (" + (Buffer.byteLength(umd) / 1024).toFixed(1) + " Ko, source " + (Buffer.byteLength(src) / 1024).toFixed(1) + " Ko)");
