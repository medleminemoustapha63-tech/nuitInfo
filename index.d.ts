export type Drink = "espresso" | "lungo" | "cappuccino" | "latte";
export type Machine = "classique" | "vintage" | "barista" | "compacte" | "automatique" | "filtre" | "dosettes" | "distributeur" | "percolateur" | "moka" | "piston" | "pourover" | "siphon" | "coldbrew";

export interface LithaTheme {
  body?: string;
  accent?: string;
  coffee?: string;
  crema?: string;
  foam?: string;
  milk?: string;
  card?: string;
  ink?: string;
}

export interface LithaOptions {
  drink?: Drink;
  /** Modèle de machine (défaut : "classique"). */
  machine?: Machine;
  lang?: "fr" | "en";
  title?: string | null;
  readyText?: string | null;
  errorText?: string | null;
  steps?: Array<[number, string]> | null;
  tips?: string[] | false | null;
  tipInterval?: number;
  /** Mêle des messages humoristiques aux anecdotes Litha (défaut : true). */
  humor?: boolean;
  /** Grains de café qui tombent dans la machine (défaut : true). */
  beans?: boolean;
  /** Ambiance sonore, désactivée par défaut. */
  sound?: boolean;
  /** Affiche le bouton 🔇/🔊 dans la fenêtre (défaut : true). */
  soundToggle?: boolean;
  /** L'écran de la machine fait défiler des commandes pendant l'extraction (défaut : true). */
  codeScreen?: boolean;
  /** Easter egg : clic sur la machine ou touche S pour ajouter un sucre (défaut : true). */
  sugar?: boolean;
  onSugar?: ((count: number, loader: LithaLoader) => void) | null;
  showPercent?: boolean;
  closable?: boolean | "done";
  autoClose?: false | number;
  container?: HTMLElement | null;
  /** Affiche la machine dans la page (dans container) au lieu d'une fenêtre modale. */
  inline?: boolean;
  theme?: LithaTheme;
  onDone?: ((loader: LithaLoader) => void) | null;
  onError?: ((loader: LithaLoader) => void) | null;
  onClose?: ((loader: LithaLoader) => void) | null;
}

export declare class LithaLoader {
  constructor(options?: LithaOptions);
  readonly progress: number;
  /** Nombre de sucres ajoutés (easter egg). */
  readonly sugar: number;
  readonly isOpen: boolean;
  readonly isDone: boolean;
  readonly isFailed: boolean;
  show(): this;
  /** Change les options pendant l'utilisation (couleurs et titre tout de suite ; machine, boisson ou langue redessinées). */
  set(options: Partial<LithaOptions>): this;
  /** Sans argument : durée inconnue. Avec un nombre : progression en %. */
  start(progress?: number): this;
  /** Alias de hide(). */
  stop(): this;
  setSound(on: boolean): this;
  /** Ajoute un sucre dans le verre et renvoie le nombre total. */
  addSugar(): number;
  setProgress(value: number): this;
  done(): this;
  fail(message?: string): this;
  hide(): this;
  destroy(): void;
  simulate(expectedMs?: number): this;
  track<T>(work: Promise<T>, expectedMs?: number): Promise<T>;
  track<T>(work: Promise<T>[]): Promise<T[]>;
  fetch(url: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export declare function defineElement(tag?: string): void;
export declare const drinks: Drink[];
export declare const machines: Machine[];
/** Aperçu statique d'une machine, en texte SVG (pour une vignette). */
export declare function machinePreview(machine?: Machine, theme?: LithaTheme): string;
export default LithaLoader;
