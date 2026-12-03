# Historique des versions

## 1.2.0

- Intégration React officielle : `@hamewi/litha-coffee-loader/react` (hook `useLithaLoader`, composant `<CoffeeLoader>`).
- Intégration Vue 3 officielle : `@hamewi/litha-coffee-loader/vue` (composable `useLithaLoader`).
- Fichier publié allégé : 54 Ko au lieu de 60 Ko (15 Ko compressé).
- Nouvelle méthode `set(options)` : changer couleurs, titre, machine ou boisson pendant l'utilisation.
- Valeurs vérifiées : une boisson, une machine ou une langue inconnue affiche un avertissement et prend la valeur par défaut.
- Web Component : suit aussi `machine`, `drink`, `lang`, `title`, `sound` ; une réouverture repart d'un verre vide.
- README : lien de la démo corrigé.
- 20 tests automatiques, dont 3 pour React et Vue.

## 1.1.0

- 14 machines à café, mode intégré dans la page (`inline`), aperçu des machines (`machinePreview`).
- Écran-terminal, easter egg du sucre, son facultatif, messages humoristiques.
- Tests automatiques, types TypeScript.
