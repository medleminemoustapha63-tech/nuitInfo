import type { LithaLoader, LithaOptions } from "../index.js";

export interface LithaControls {
  /** Ouvre un nouveau café (sans argument : durée inconnue ; avec un nombre : progression en %). */
  start(progress?: number): void;
  setProgress(value: number): void;
  done(): void;
  fail(message?: string): void;
  stop(): void;
  track<T>(work: Promise<T>, expectedMs?: number): Promise<T>;
  track<T>(work: Promise<T>[]): Promise<T[]>;
  fetch(url: RequestInfo | URL, init?: RequestInit): Promise<Response>;
  addSugar(): number;
  /** Le loader en cours, ou null. */
  readonly loader: LithaLoader | null;
}

/** Hook React : un loader détruit automatiquement au démontage du composant. */
export declare function useLithaLoader(options?: LithaOptions): LithaControls;

export interface CoffeeLoaderProps extends Omit<LithaOptions, "onDone" | "onClose" | "onError"> {
  /** Ouvre ou ferme la fenêtre. */
  open?: boolean;
  /** Progression réelle 0–100. Absente : durée inconnue. */
  progress?: number;
  /** Durée estimée en ms pour la durée inconnue. */
  expectedMs?: number;
  onDone?: (loader: LithaLoader) => void;
  onClose?: (loader: LithaLoader) => void;
  onError?: (loader: LithaLoader) => void;
}

/** Composant React déclaratif : la fenêtre suit les props. Ne rend rien dans l'arbre React. */
export declare function CoffeeLoader(props: CoffeeLoaderProps): null;

export { LithaLoader };
export default CoffeeLoader;
