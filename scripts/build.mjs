// Génère dist/litha-coffee-loader.umd.js à partir de src/index.js (aucune dépendance).
// Usage : npm run build
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const src = readFileSync(new URL("../src/index.js", import.meta.url), "utf8");
const body = src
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
return LithaLoader;
});
`;

mkdirSync(new URL("../dist/", import.meta.url), { recursive: true });
writeFileSync(new URL("../dist/litha-coffee-loader.umd.js", import.meta.url), umd);
// même contenu en .cjs pour require() (le paquet est "type": "module")
writeFileSync(new URL("../dist/litha-coffee-loader.cjs", import.meta.url), umd);
console.log("dist/litha-coffee-loader.umd.js + .cjs générés (" + (Buffer.byteLength(umd) / 1024).toFixed(1) + " Ko)");
