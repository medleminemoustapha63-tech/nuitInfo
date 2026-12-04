export type Drink = "espresso" | "lungo" | "cappuccino" | "latte";
export type Machine = "classique" | "vintage" | "barista" | "compacte" | "automatique" | "filtre" | "dosettes" | "distributeur" | "percolateur" | "moka" | "piston" | "pourover" | "siphon" | "coldbrew";

export interface LithaTheme {
  body?: string;
  accent?: string;
  /** Couleur du pourcentage et du voyant sur l'écran de la machine. */
  glow?: string;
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
  /** Compteur écologique : données reçues et CO₂ estimé (Sustainable Web Design v4). Défaut : true. */
  eco?: boolean;
  /** Fin : "fade" (fondu) ou "flood" (le café inonde l'écran et révèle le site). Défaut : "fade". */
  reveal?: "fade" | "flood";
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
  /** Ajoute des octets au compteur écologique. */
  addBytes(bytes: number): this;
  /** Octets mesurés et CO₂ estimé (en grammes) depuis l'ouverture. */
  readonly footprint: { bytes: number; co2: number };
  /** Affiche la machine pendant le chargement initial de la page (progression réelle sur les ressources). */
  static page(options?: LithaOptions & { delay?: number; minDuration?: number }): LithaLoader | null;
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

/** Élément <litha-coffee-loader> : attributs, propriétés et méthodes du loader. */
export interface LithaCoffeeLoaderElement extends HTMLElement {
  open: boolean;
  progress: number;
  drink: Drink;
  machine: Machine;
  readyText: string | null;
  errorText: string | null;
  reveal: "fade" | "flood";
  sound: boolean;
  soundToggle: boolean;
  showPercent: boolean;
  sugar: boolean;
  beans: boolean;
  codeScreen: boolean;
  humor: boolean;
  eco: boolean;
  inline: boolean;
  closable: boolean | "done";
  autoClose: false | number;
  tipInterval: number;
  /** Le loader JavaScript utilisé par l'élément. */
  readonly loader: LithaLoader | null;
  show(): this;
  start(progress?: number): this;
  stop(): this;
  hide(): this;
  done(): this;
  fail(message?: string): this;
  set(options: Partial<LithaOptions>): this;
  setProgress(value: number): this;
  simulate(expectedMs?: number): this;
  addSugar(): number;
  addBytes(bytes: number): this;
  setSound(on: boolean): this;
  track<T>(work: Promise<T>, expectedMs?: number): Promise<T>;
  fetch(url: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export declare function defineElement(tag?: string): void;

declare global {
  interface HTMLElementTagNameMap {
    "litha-coffee-loader": LithaCoffeeLoaderElement;
  }
  interface HTMLElementEventMap {
    "litha-done": CustomEvent<void>;
    "litha-error": CustomEvent<void>;
    "litha-close": CustomEvent<void>;
    "litha-sugar": CustomEvent<number>;
  }
}
export declare const drinks: Drink[];
export declare const machines: Machine[];
/** CO₂ estimé (grammes) pour un nombre d'octets, Sustainable Web Design v4. */
export declare function co2FromBytes(bytes: number): number;
export declare const SWD: { kWhPerGB: number; gramsPerKWh: number };
/** Aperçu statique d'une machine, en texte SVG (pour une vignette). */
export declare function machinePreview(machine?: Machine, theme?: LithaTheme): string;
export default LithaLoader;
