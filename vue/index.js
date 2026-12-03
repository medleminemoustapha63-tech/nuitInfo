/*!
 * litha-coffee-loader/vue — intégration Vue 3 (Composition API).
 *   import { useLithaLoader } from "@hamewi/litha-coffee-loader/vue";
 */
import { onBeforeUnmount, unref } from "vue";
import LithaLoader from "../src/index.js";

/**
 * Composable : un loader prêt à l'emploi, détruit quand le composant est démonté.
 * Les options peuvent être un objet ou une ref : elles sont relues à chaque préparation.
 *
 *   const coffee = useLithaLoader({ machine: "moka", drink: "latte" });
 *   const res = await coffee.fetch("/api/produits");
 */
export function useLithaLoader(options = {}) {
  let loader = null;
  const fresh = () => {
    if (loader) loader.destroy();
    loader = new LithaLoader({ ...(unref(options) || {}) });
    return loader;
  };
  const current = () => loader || fresh();

  onBeforeUnmount(() => {
    if (loader) loader.destroy();
    loader = null;
  });

  return {
    start: (progress) => { fresh().start(progress); },
    setProgress: (value) => { current().setProgress(value); },
    done: () => { current().done(); },
    fail: (message) => { current().fail(message); },
    stop: () => { if (loader) loader.stop(); },
    track: (work, expectedMs) => fresh().track(work, expectedMs),
    fetch: (url, init) => fresh().fetch(url, init),
    addSugar: () => current().addSugar(),
    get loader() { return loader; },
  };
}

export { LithaLoader };
