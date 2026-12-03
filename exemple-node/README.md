# Litha Café : application Node.js (Express)

Une petite application web Node.js qui **utilise le composant npm** [`@hamewi/litha-coffee-loader`](https://www.npmjs.com/package/@hamewi/litha-coffee-loader) pendant de **vrais chargements** venant du serveur.

## Lancer l'application

Il faut Node.js 18 ou plus récent.

```bash
cd exemple-node
npm install      # installe express et @hamewi/litha-coffee-loader depuis npm
npm start
```

Ouvrez ensuite <http://localhost:3000>.

## Ce que montre l'application

| Bouton | Route du serveur | Ce que fait la machine à café |
|---|---|---|
| Charger le catalogue | `GET /api/produits` | **Progression réelle** : le serveur annonce la taille de la réponse et l'envoie par morceaux ; le verre se remplit au rythme des octets reçus (`loader.fetch()`) |
| Générer le rapport | `GET /api/rapport` | **Durée inconnue** : la jauge avance seule, puis le café est prêt quand la réponse arrive (`loader.track()`) |
| Tester une erreur serveur | `GET /api/erreur` | **Échec** : le serveur répond 500, la fenêtre affiche « la machine s'est grippée » et reste fermable |

On peut aussi choisir la machine (14 modèles) et la boisson.

## Comment le composant est utilisé

1. `npm install` place le paquet dans `node_modules/@hamewi/litha-coffee-loader`.
2. Le serveur le rend disponible au navigateur (`server.js`) :
   ```js
   const lithaDist = path.dirname(require.resolve("@hamewi/litha-coffee-loader"));
   app.use("/vendor/litha", express.static(lithaDist));
   ```
3. La page le charge, puis l'utilise pendant un appel à l'API (`public/index.html`) :
   ```html
   <script src="/vendor/litha/litha-coffee-loader.umd.js"></script>
   <script>
     const loader = new LithaCoffeeLoader({ machine: "distributeur", drink: "cappuccino", autoClose: 800 });
     const res = await loader.fetch("/api/produits");
     const { produits } = await res.json();
   </script>
   ```

Avec un outil de build (Vite, webpack…), on peut aussi écrire directement :

```js
import LithaLoader from "@hamewi/litha-coffee-loader";
```

## Fichiers

- `server.js` : le serveur Express et l'API ;
- `public/index.html` : la page qui utilise le composant ;
- `package.json` : les dépendances (`express`, `@hamewi/litha-coffee-loader`).
