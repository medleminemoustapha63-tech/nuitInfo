# Historique des versions

## 1.2.1

Web Component complet :

- toutes les options sont des attributs (`auto-close`, `show-percent`, `closable`, `ready-text`, `reveal`, `eco`, `inline`…), suivis en direct ;
- correction : `sound="false"` coupe bien le son (avant, la seule présence de l'attribut l'activait) ;
- propriétés JavaScript (`el.drink = "latte"`) et méthodes du loader sur l'élément (`el.done()`, `el.fail()`, `el.set()`…) ;
- couleurs `--litha-*` lues depuis le CSS de l'élément ; `inline` affiche la machine dans l'élément ;
- types TypeScript de l'élément et de ses événements ;
- 30 tests automatiques, dont 4 nouveaux pour le Web Component.

## 1.2.0

- **Le café révèle le site** : option `reveal: "flood"`. À la fin, une vague de café recouvre l'écran, la fenêtre disparaît dessous, puis le café se retire et découvre la page. Par défaut avec `page()`. Fondu simple si `prefers-reduced-motion`.
- **Page de documentation** (`demo/documentation.html`) : installation, chargement de page, suivi de tâches, vague et empreinte, 14 machines, couleurs, React/Vue/Angular/Web Component, toutes les options et méthodes, publication et problèmes fréquents, avec des exemples à essayer.
- `machinePreview()` fonctionne seul, sans loader ouvert auparavant.
- **Compteur d'empreinte écologique** : option `eco` (par défaut). Octets réellement reçus (`fetch()`, `page()`, `addBytes()`) et CO₂ estimé selon le Sustainable Web Design Model v4. Nouvelles API : `addBytes()`, `footprint`, `co2FromBytes()`, `SWD`.

- Aux couleurs de Litha Espresso par défaut : vert du logo `#165C2E`, ocre `#C5831A`, crème `#FEF6EC`, police Poppins si elle est disponible.
- `LithaLoader.page()` et l'attribut `data-litha-page` : la machine pendant le chargement de la page, avec une progression réelle.
- Le café est servi même si la page est cachée ou si le navigateur suspend les animations (`onDone` toujours appelé).
- Intégration React officielle : `@hamewi/litha-coffee-loader/react` (hook `useLithaLoader`, composant `<CoffeeLoader>`).
- Intégration Vue 3 officielle : `@hamewi/litha-coffee-loader/vue` (composable `useLithaLoader`).
- Fichier publié allégé (commentaires et indentation retirés) : 66 Ko avec toutes les nouveautés, 19 Ko compressé (paquet npm complet ≈ 70 Ko).
- Nouvelle méthode `set(options)` : changer couleurs, titre, machine ou boisson pendant l'utilisation.
- Valeurs vérifiées : une boisson, une machine ou une langue inconnue affiche un avertissement et prend la valeur par défaut.
- Web Component : une réouverture repart d'un verre vide.
- README : lien de la démo corrigé.
- 26 tests automatiques (dont 4 pour la vague et le compteur), dont 3 pour React et Vue et 2 pour le chargement de page.

## 1.1.0

- 14 machines à café, mode intégré dans la page (`inline`), aperçu des machines (`machinePreview`).
- Écran-terminal, easter egg du sucre, son facultatif, messages humoristiques.
- Tests automatiques, types TypeScript.
