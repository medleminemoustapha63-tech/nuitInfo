import type { LithaLoader, LithaOptions } from "../index.js";
import type { LithaControls } from "../react/index.js";

/** Composable Vue 3 : un loader détruit automatiquement au démontage. Les options peuvent être une ref. */
export declare function useLithaLoader(options?: LithaOptions | { value: LithaOptions }): LithaControls;

export { LithaLoader };
