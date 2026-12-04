# litha-coffee-loader ☕

> Faites couler le café, pas les performances !

Un indicateur de chargement en forme de **machine à café Litha Espresso**. Il s'ouvre dans une fenêtre modale, la machine remplit un verre au rythme du chargement, et quand tout est chargé, le café est prêt et la fenêtre peut se fermer.

Défi Litha Espresso Chartres, Nuit de l'Info 2026.

**Démo en ligne :** <https://litha-coffee-loader-chi.vercel.app/>
(page d'accueil, vitrine clients, application employé / administrateur et démo technique)

**Code source :** <https://github.com/medleminemoustapha63-tech/nuitInfo>

## Points forts

- **Zéro dépendance** : un seul fichier de 66 Ko (19 Ko compressé), allégé à la publication.
- **Performant** : le verre, la jauge et la fenêtre sont animés avec `transform` et `opacity` (GPU) ; seuls de petits détails (filet de café, voyant) animent `stroke-dashoffset` et `fill`. Une seule feuille de style injectée, et toute animation s'arrête quand la fenêtre est fermée.
- **14 machines à café** au choix, toutes avec les mêmes animations :
  - *espresso* : `classique`, `vintage` (levier), `barista` (machine de bar), `compacte` (capsules), `automatique` (avec broyeur) ;
  - *électriques* : `filtre` (cafetière filtre), `dosettes`, `distributeur` (machine de bureau), `percolateur` ;
  - *manuelles* : `moka` (cafetière italienne qui verse), `piston` (French press qui verse), `pourover` (filtre à la main et bouilloire), `siphon` (siphon à balancier) ;
  - *du monde* : `coldbrew` (tour goutte-à-goutte).
  Pour les méthodes manuelles, une petite ardoise de café affiche le pourcentage.
- **4 boissons** : `espresso`, `lungo`, `cappuccino` (mousse de lait), `latte` (lait, café, mousse).
- **Vraie progression** : `setProgress()`, suivi de promesses, ou `fetch()` qui mesure les octets reçus.
- **Gère les erreurs** : promesse rejetée, réponse HTTP en erreur ou réseau coupé : la fenêtre affiche un message d'échec et peut toujours être fermée (bouton, croix, Échap). L'utilisateur n'est jamais bloqué.
- **Mode durée inconnue** : la jauge avance seule de plus en plus lentement, puis se termine quand la tâche finit.
- **Étapes de préparation** (mouture, tassage, extraction, crema), **anecdotes RSE Litha** et **messages humoristiques** pendant l'attente.
- **Effets visuels** : filet de café, grains qui tombent dans la machine, mousse de lait, vapeur quand le café est prêt.
- **Écran-terminal** : pendant l'extraction, l'écran de la machine affiche des commandes de développeur (`$ npm run brew`, `$ git pull --beans`…).
- **Easter egg du sucre** : cliquez sur la machine (ou touche **S**) pour faire tomber un sucre dans le verre. Le barista commente à chaque sucre.
- **Ambiance sonore facultative**, **désactivée par défaut** : bruit d'extraction et « ding » final, synthétisés en Web Audio (aucun fichier audio). Bouton 🔇/🔊 dans la fenêtre.
- **Le café révèle le site** (`reveal: "flood"`) : à la fin, le café déborde, recouvre l'écran, puis se retire et découvre la page. Animé uniquement avec `transform` ; simple fondu si l'utilisateur demande moins d'animations. Activé par défaut avec `LithaLoader.page()`.
- **Compteur d'empreinte écologique** (`eco`, activé par défaut) : sous le verre, « 2,4 Mo reçus · ≈ 0,36 g CO₂e ». Les octets sont **mesurés** (flux de `fetch()`, Resource Timing pendant `page()`, ou `addBytes()`), puis convertis avec le [Sustainable Web Design Model v4](https://sustainablewebdesign.org/estimating-digital-emissions/) : 0,3 kWh par Go (0,194 opérationnel + 0,106 intrinsèque) × 494 g CO₂e par kWh (moyenne mondiale), soit ≈ 0,15 g par Mo. Rien ne s'affiche tant qu'aucun octet n'est mesuré : le chiffre n'est jamais inventé.
- **Testé automatiquement** : 30 tests, sous Node.js et dans un vrai navigateur (Playwright), y compris avec la vraie bibliothèque React.
- **Accessible** : `role="dialog"`, `role="progressbar"`, annonces `aria-live`, focus gardé dans la fenêtre, Échap pour fermer, respect de `prefers-reduced-motion`.
- **Aux couleurs de Litha Espresso** par défaut : le vert du logo `#165C2E` pour la machine et les boutons, l'ocre `#C5831A` pour l'écran, le crème `#FEF6EC` pour la fenêtre, relevés sur [litha-espresso.fr](https://www.litha-espresso.fr/).
- **Personnalisable** : couleurs, textes, langue (fr / en), fermeture automatique.
- Fonctionne avec **JavaScript pur**, en **Web Component**, avec des **intégrations officielles React et Vue** (`/react`, `/vue`) et un exemple Angular.

## Installation

```bash
npm install @hamewi/litha-coffee-loader
```

Sans npm (balise script) :

```html
<script src="https://unpkg.com/@hamewi/litha-coffee-loader"></script>
<script>const loader = new LithaCoffeeLoader({ drink: "latte" });</script>
```

## Utilisation

```js
import LithaLoader from "@hamewi/litha-coffee-loader";

const loader = new LithaLoader({ drink: "cappuccino", machine: "vintage" });
loader.show();
loader.setProgress(30);
loader.setProgress(75);
loader.done(); // le café est prêt, bouton « Déguster »
```

Raccourcis pour déclencher et arrêter le loader :

```js
const loader = new LithaLoader();
loader.start();     // durée inconnue : la jauge avance seule
loader.start(0);    // progression réelle : appelez ensuite setProgress()
loader.stop();      // ferme immédiatement

new LithaLoader({ sound: true }).start(); // avec ambiance sonore
```

### Pendant le chargement de la page (sans code)

Ajoutez une seule ligne dans le `<head>` de votre site : la machine s'affiche pendant le chargement initial de la page, avec une **progression réelle** calculée sur les fichiers reçus (images, scripts, styles, vidéos). Le café est prêt quand la page a fini de charger.

```html
<script src="https://unpkg.com/@hamewi/litha-coffee-loader" data-litha-page data-machine="automatique"></script>
```

Attributs possibles : `data-machine`, `data-drink`, `data-lang`, `data-delay`, `data-min`, `data-reveal="fade"` pour garder un simple fondu, `data-eco="false"` pour masquer le compteur.

En JavaScript : `LithaLoader.page({ machine: "automatique" })`. Si la page charge en moins de 0,3 seconde, rien ne s'affiche, pour éviter un clignotement (`delay`, ou `data-delay`). `minDuration` (ou `data-min`) impose un temps d'affichage minimal, utile pour une démonstration.

### Suivre une tâche

```js
// une promesse dont on ne connaît pas la durée
await new LithaLoader().track(chargerDonnees(), 3000);

// plusieurs promesses : le verre monte à chaque promesse résolue
await new LithaLoader().track([api("/a"), api("/b"), api("/c")]);

// un téléchargement avec progression réelle (Content-Length)
const res = await new LithaLoader({ drink: "latte" }).fetch("/gros-fichier.json");
const data = await res.json();
```

En cas d'échec, la fenêtre passe en mode erreur au lieu d'annoncer un café prêt :

- `track()` : si une promesse est rejetée, l'erreur s'affiche et la promesse renvoyée est rejetée avec la même erreur.
- `fetch()` : si le réseau est coupé, la promesse est rejetée ; si le serveur répond 404 ou 500, la réponse est renvoyée telle quelle (vérifiez `res.ok`).

### Web Component

```js
import { defineElement } from "@hamewi/litha-coffee-loader";
defineElement(); // enregistre <litha-coffee-loader>
```

```html
<litha-coffee-loader open progress="40" drink="latte" machine="vintage" auto-close="800" sound="false"></litha-coffee-loader>
```

**Toutes les options sont des attributs**, écrits avec des tirets, et suivis en direct : `drink`, `machine`, `lang`, `title`, `ready-text`, `error-text`, `reveal`, `sound`, `sound-toggle`, `show-percent`, `sugar`, `beans`, `code-screen`, `humor`, `eco`, `inline`, `closable`, `auto-close`, `tip-interval`, plus `open` et `progress`. Pour un attribut oui/non, sa seule présence vaut « oui » et `="false"` vaut « non » (`sound="false"` coupe le son). Une réouverture repart d'un verre vide.

**Propriétés et méthodes JavaScript** sur l'élément : `el.drink = "latte"`, `el.autoClose = 800`, `el.open = true`, `el.progress = 60`, et les méthodes du loader `el.start()`, `el.setProgress(n)`, `el.done()`, `el.fail(msg)`, `el.set({...})`, `el.track(promesse)`, `el.fetch(url)`, `el.stop()`. `el.loader` donne le loader JavaScript utilisé.

**Couleurs en CSS** : `litha-coffee-loader { --litha-accent: #ad5f2b; --litha-body: #23395b; }`. Avec `inline`, la machine s'affiche dans l'élément lui-même.

Événements : `litha-done`, `litha-error`, `litha-close`, `litha-sugar` (avec le nombre de sucres dans `detail`). En TypeScript, `document.querySelector("litha-coffee-loader")` est typé, avec l'autocomplétion des propriétés et des événements.

### React (intégration officielle)

Le paquet fournit `@hamewi/litha-coffee-loader/react`, pour React 17, 18 et 19.

**Le hook `useLithaLoader`** : un loader prêt à l'emploi, détruit automatiquement quand le composant disparaît.

```jsx
import { useState } from "react";
import { useLithaLoader } from "@hamewi/litha-coffee-loader/react";

export default function Produits() {
  const coffee = useLithaLoader({ machine: "vintage", drink: "latte", autoClose: 800 });
  const [produits, setProduits] = useState([]);

  async function charger() {
    const res = await coffee.fetch("/api/produits"); // le verre suit le vrai chargement
    setProduits(await res.json());
  }

  return <button onClick={charger}>Charger les produits</button>;
}
```

**Le composant `<CoffeeLoader>`** : la fenêtre suit les props, à la manière de React.

```jsx
import { CoffeeLoader } from "@hamewi/litha-coffee-loader/react";

<CoffeeLoader open={envoiEnCours} progress={pourcentage} machine="moka" onDone={() => setEnvoiEnCours(false)} />
```

Sans `progress`, le composant passe en durée inconnue.

### Vue 3 (intégration officielle)

Le paquet fournit `@hamewi/litha-coffee-loader/vue`, un composable pour la Composition API.

```vue
<script setup>
import { ref } from "vue";
import { useLithaLoader } from "@hamewi/litha-coffee-loader/vue";

const produits = ref([]);
const coffee = useLithaLoader({ machine: "siphon", drink: "cappuccino", autoClose: 800 });

async function charger() {
  const res = await coffee.fetch("/api/produits");
  produits.value = await res.json();
}
</script>

<template><button @click="charger">Charger les produits</button></template>
```

Le loader est détruit automatiquement quand le composant est démonté.

### Angular

```ts
import { Injectable } from "@angular/core";
import LithaLoader, { LithaOptions } from "@hamewi/litha-coffee-loader";

@Injectable({ providedIn: "root" })
export class CoffeeLoaderService {
  track<T>(work: Promise<T>, options?: LithaOptions): Promise<T> {
    return new LithaLoader({ autoClose: 800, ...options }).track(work);
  }
}

// dans un composant : await this.coffee.track(firstValueFrom(this.http.get("/api/produits")));
```

## Options

| Option | Type | Par défaut | Rôle |
|---|---|---|---|
| `drink` | `"espresso" \| "lungo" \| "cappuccino" \| "latte"` | `"espresso"` | Boisson préparée |
| `machine` | `string` (voir la liste des 14 machines) | `"classique"` | Machine à café dessinée |
| `lang` | `"fr" \| "en"` | `"fr"` | Langue des textes |
| `title` | `string` | « Votre café se prépare » | Titre pendant la préparation |
| `readyText` | `string` | « Votre café est prêt ! » | Titre à la fin |
| `errorText` | `string` | « Oups, la machine s'est grippée » | Titre en cas d'échec |
| `steps` | `[seuil, texte][]` | mouture, tassage… | Messages selon le pourcentage |
| `tips` | `string[] \| false` | anecdotes Litha | Phrases qui défilent pendant l'attente |
| `humor` | `boolean` | `true` | Ajoute des messages humoristiques aux anecdotes |
| `beans` | `boolean` | `true` | Grains de café qui tombent dans la machine |
| `sound` | `boolean` | `false` | Ambiance sonore (désactivée par défaut) |
| `soundToggle` | `boolean` | `true` | Bouton 🔇/🔊 dans la fenêtre |
| `codeScreen` | `boolean` | `true` | Commandes qui défilent sur l'écran de la machine |
| `sugar` | `boolean` | `true` | Easter egg : clic sur la machine ou touche S |
| `onSugar` | `function(n)` | — | Appelée à chaque sucre ajouté |
| `tipInterval` | `number` (ms) | `4000` | Durée d'affichage d'une anecdote |
| `showPercent` | `boolean` | `true` | Afficher le pourcentage |
| `closable` | `true \| false \| "done"` | `"done"` | Quand l'utilisateur peut fermer |
| `autoClose` | `false \| number` (ms) | `false` | Fermeture automatique après la fin |
| `inline` | `boolean` | `false` | Afficher la machine dans la page (dans `container`) plutôt qu'en fenêtre modale |
| `reveal` | `"fade" \| "flood"` | `"fade"` (`"flood"` avec `page()`) | Fin : fondu, ou le café inonde l'écran puis révèle le site |
| `eco` | `boolean` | `true` | Compteur de données reçues et de CO₂ estimé (Sustainable Web Design v4) |
| `container` | `HTMLElement` | `document.body` | Où insérer la fenêtre |
| `theme` | objet | couleurs Litha | `body`, `accent`, `glow`, `coffee`, `crema`, `foam`, `milk`, `card`, `ink` |
| `onDone` | `function` | — | Appelée quand le café est prêt |
| `onError` | `function` | — | Appelée en cas d'échec |
| `onClose` | `function` | — | Appelée à la fermeture |

Une valeur inconnue (par exemple `drink: "mocha"`) n'est pas acceptée en silence : un avertissement s'affiche dans la console avec la liste des valeurs possibles, et la valeur par défaut est utilisée.

## Méthodes

| Méthode | Rôle |
|---|---|
| `show()` | Ouvre la fenêtre (verre vide) |
| `start(progress?)` | Ouvre ; sans argument, durée inconnue |
| `stop()` | Ferme (alias de `hide()`) |
| `setSound(on)` | Active / coupe le son |
| `LithaLoader.page(options?)` | Affiche la machine pendant le chargement initial de la page (progression réelle) |
| `set(options)` | Change les options pendant l'utilisation : couleurs et titre tout de suite ; machine, boisson ou langue redessinées en gardant la progression |
| `addSugar()` | Ajoute un sucre (renvoie le total) |
| `addBytes(n)` | Ajoute des octets au compteur écologique (chargement que le loader ne voit pas) |
| `footprint` | Propriété : `{ bytes, co2 }`, octets mesurés et grammes de CO₂e estimés |
| `co2FromBytes(n)` | Export : grammes de CO₂e pour `n` octets (`SWD` donne les constantes) |
| `setProgress(0-100)` | Fait monter le café (ne redescend jamais) |
| `done()` | Termine : café prêt |
| `fail(message?)` | Termine en erreur : message d'échec, fenêtre fermable |
| `hide()` | Ferme la fenêtre et rend le focus |
| `destroy()` | Ferme et libère la mémoire |
| `simulate(ms)` | Progression automatique pour une durée inconnue |
| `track(promise \| promise[], ms?)` | Suit une ou plusieurs promesses |
| `fetch(url, init?)` | `fetch` avec progression réelle |

## Exemple : application Node.js (Express)

Le dossier [`exemple-node`](exemple-node) contient une application Node.js qui installe le paquet depuis npm et affiche la machine à café pendant de **vrais chargements** de son API : progression réelle, durée inconnue et erreur serveur.

```bash
cd exemple-node
npm install
npm start        # puis http://localhost:3000
```

## Démo et développement

```bash
npm run build   # génère dist/litha-coffee-loader.umd.js
```

Ouvrez ensuite `index.html` à la racine du projet (double-clic) : un menu relie toutes les pages, à savoir `demo/app.html` (application), `demo/clients.html` (vitrine pour les clients Litha), `demo/index.html` (démo technique), `demo/chargement.html` (chargement de page) et `demo/documentation.html` (documentation complète avec exemples à essayer).

### Application de démonstration : `demo/app.html`

Une petite application « café d'entreprise » qui montre le loader en situation réelle, avec deux profils :

- **Employé** : commande une boisson (le loader s'affiche pendant la préparation), ajoute des sucres, active le son et consulte ses commandes du jour.
- **Administrateur** (code de démo : `1234`) : règle les couleurs et le titre du loader, gère les messages affichés pendant l'attente, choisit les boissons proposées, règle le son, la fermeture automatique et la durée, et consulte les statistiques (commandes, boisson préférée, sucres).

Les réglages de l'administrateur s'appliquent immédiatement aux commandes des employés. Les données sont enregistrées dans le navigateur (`localStorage`) : c'est une démo sans serveur, le code administrateur n'est donc pas une vraie protection.

## Tests

```bash
npm install                      # installe Playwright (devDependency)
npx playwright install chromium  # une seule fois
npm test
```

`tests/frameworks.test.mjs` vérifie les intégrations React (avec la vraie bibliothèque React) et Vue. `tests/node.test.mjs` vérifie l'import côté serveur et le build ; `tests/browser.test.mjs` ouvre un vrai Chromium et vérifie l'accessibilité (dialog, focus rendu, Échap), la progression, les erreurs, `prefers-reduced-motion`, le son coupé par défaut et `fetch()`. Sans Playwright, les tests navigateur sont ignorés.

## Mettre la démo en ligne (GitHub Pages)

La démo est hébergée sur **Vercel** : <https://litha-coffee-loader-chi.vercel.app/> (page d'accueil, avec un menu vers toutes les pages). C'est un site statique : il suffit de déployer le dépôt tel quel, sans commande de build. Pensez à lancer `npm run build` avant de pousser pour que `dist/` soit à jour. GitHub Pages fonctionne aussi (**Settings → Pages → main / (root)**).

## Publier sur npm

```bash
npm login
npm version minor   # ou modifiez "version" à la main
npm publish
```

Si le nom est déjà pris, changez `name` dans `package.json` (par exemple `@votre-pseudo/litha-coffee-loader`) puis `npm publish --access public`.

## Licence

MIT
