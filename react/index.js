/*!
 * litha-coffee-loader/react — intégration React (17, 18, 19).
 *   import { useLithaLoader, CoffeeLoader } from "@hamewi/litha-coffee-loader/react";
 */
import { useEffect, useRef, useMemo } from "react";
import LithaLoader from "../src/index.js";

/**
 * Hook : un loader prêt à l'emploi, détruit quand le composant disparaît.
 * Les options sont relues à chaque préparation : changer machine ou boisson s'applique au café suivant.
 *
 *   const coffee = useLithaLoader({ machine: "vintage", drink: "latte" });
 *   const res = await coffee.fetch("/api/produits");
 */
export function useLithaLoader(options = {}) {
  const optsRef = useRef(options);
  optsRef.current = options;
  const loaderRef = useRef(null);

  useEffect(() => () => {
    if (loaderRef.current) loaderRef.current.destroy();
    loaderRef.current = null;
  }, []);

  return useMemo(() => {
    const fresh = () => {
      if (loaderRef.current) loaderRef.current.destroy();
      loaderRef.current = new LithaLoader({ ...optsRef.current });
      return loaderRef.current;
    };
    const current = () => loaderRef.current || fresh();
    return {
      start: (progress) => { fresh().start(progress); },
      setProgress: (value) => { current().setProgress(value); },
      done: () => { current().done(); },
      fail: (message) => { current().fail(message); },
      stop: () => { if (loaderRef.current) loaderRef.current.stop(); },
      track: (work, expectedMs) => fresh().track(work, expectedMs),
      fetch: (url, init) => fresh().fetch(url, init),
      addSugar: () => current().addSugar(),
      get loader() { return loaderRef.current; },
    };
  }, []);
}

/**
 * Composant déclaratif : la fenêtre suit les props.
 *
 *   <CoffeeLoader open={loading} progress={percent} machine="moka" onDone={...} />
 *
 * open : ouvre ou ferme la fenêtre. progress : 0–100 (absent : durée inconnue).
 * Les autres props sont les options du loader (machine, drink, theme, title, inline, container…).
 * Rien n'est rendu dans l'arbre React : la fenêtre est ajoutée par le loader lui-même.
 */
export function CoffeeLoader({ open = false, progress, expectedMs, onDone, onClose, onError, ...options }) {
  const loaderRef = useRef(null);
  const handlers = useRef({});
  handlers.current = { onDone, onClose, onError };
  const key = JSON.stringify({ m: options.machine, d: options.drink, t: options.theme, i: options.inline, l: options.lang, ti: options.title });

  useEffect(() => {
    if (!open) return undefined;
    const loader = new LithaLoader({
      ...options,
      onDone: (l) => handlers.current.onDone && handlers.current.onDone(l),
      onClose: (l) => handlers.current.onClose && handlers.current.onClose(l),
      onError: (l) => handlers.current.onError && handlers.current.onError(l),
    });
    loaderRef.current = loader;
    if (progress == null) loader.show().simulate(expectedMs);
    else loader.start(progress);
    return () => {
      loader.destroy();
      if (loaderRef.current === loader) loaderRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, key]);

  useEffect(() => {
    if (open && progress != null && loaderRef.current) loaderRef.current.setProgress(progress);
  }, [open, progress]);

  return null;
}

export { LithaLoader };
export default CoffeeLoader;
