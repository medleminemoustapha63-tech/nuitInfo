// Application Node.js (Express) qui utilise le paquet npm @hamewi/litha-coffee-loader.
// Le serveur fournit une API volontairement lente ; la page web affiche la machine à café
// pendant ces vrais chargements.
//
// Lancer : npm install, puis npm start, puis ouvrir http://localhost:3000

import express from "express";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

// 1. Le composant installé par npm est servi au navigateur depuis node_modules.
//    require.resolve trouve le fichier du paquet, peu importe où npm l'a installé.
const lithaDist = path.dirname(require.resolve("@hamewi/litha-coffee-loader"));
app.use("/vendor/litha", express.static(lithaDist));

// 2. Les pages de l'application
app.use(express.static(path.join(here, "public")));

// ---------- Données de démonstration : l'offre Litha Espresso ----------
const PRODUITS = [
  { nom: "Machine automatique avec broyeur", famille: "Machines", detail: "Café en grains moulu à chaque tasse" },
  { nom: "Machine à espresso professionnelle", famille: "Machines", detail: "Pour les espaces de convivialité" },
  { nom: "Distributeur de boissons chaudes", famille: "Machines", detail: "Café, chocolat, thé, en libre-service" },
  { nom: "Café en grains torréfié artisanalement", famille: "Cafés", detail: "Torréfaction aux granulés de bois" },
  { nom: "Café transporté par voilier-cargo", famille: "Cafés", detail: "Producteurs rémunérés équitablement" },
  { nom: "Thés et chocolats", famille: "Boissons chaudes", detail: "Emballages biosourcés" },
  { nom: "Fontaine à eau", famille: "Eau", detail: "Eau filtrée, plate ou pétillante" },
  { nom: "Coin snacking", famille: "Snacking", detail: "Encas pour les pauses de l'équipe" },
  { nom: "Aménagement d'espace café", famille: "Services", detail: "Conception de l'espace de convivialité" },
  { nom: "Maintenance des équipements", famille: "Services", detail: "Entretien et dépannage sur site" },
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clampDelay = (v, def) => Math.min(Math.max(Number(v) || def, 200), 15000);

// ---------- API ----------

// Progression RÉELLE : la réponse annonce sa taille (Content-Length) puis arrive par morceaux.
// Côté navigateur, loader.fetch() mesure les octets reçus et remplit le verre en conséquence.
app.get("/api/produits", async (req, res) => {
  const delay = clampDelay(req.query.delai, 5000);
  const corps = Buffer.from(JSON.stringify({ produits: PRODUITS, genereLe: new Date().toISOString() }));
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Length", String(corps.length));
  res.setHeader("Cache-Control", "no-store");
  const morceaux = 25;
  const taille = Math.ceil(corps.length / morceaux);
  for (let i = 0; i < corps.length; i += taille) {
    if (res.destroyed) return; // le navigateur a abandonné
    res.write(corps.subarray(i, i + taille));
    await wait(delay / morceaux);
  }
  res.end();
});

// Durée INCONNUE : pas de taille annoncée, la réponse arrive d'un coup après un délai.
// Côté navigateur, le loader avance seul puis se termine quand la réponse arrive.
app.get("/api/rapport", async (req, res) => {
  const delay = clampDelay(req.query.delai, 3500);
  await wait(delay);
  const parFamille = {};
  for (const p of PRODUITS) parFamille[p.famille] = (parFamille[p.famille] || 0) + 1;
  res.json({ titre: "Rapport de l'espace café", produits: PRODUITS.length, parFamille, duree: delay });
});

// ERREUR serveur : pour montrer que la fenêtre affiche un échec et reste fermable.
app.get("/api/erreur", async (req, res) => {
  await wait(1500);
  res.status(500).json({ erreur: "La machine du serveur s'est grippée." });
});

app.listen(PORT, () => {
  console.log(`☕ Litha Café (Node.js + Express) : http://localhost:${PORT}`);
  console.log(`   Composant servi depuis : ${lithaDist}`);
});
