import type { Metadata } from "next";

/** URL pública de la web. Es la de undertactics.com salvo en la copia de Pages. */
export const SITIO = "https://undertactics.com/";

/**
 * `true` en el build de undertactics.com; `false` en la copia de GitHub Pages (CI),
 * que se queda en noindex para no duplicar contenido (D-039). Lo fija next.config.ts.
 */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === "1";

/** `robots` de una página que se indexa cuando la web es la de verdad. */
export const robotsIndexable: NonNullable<Metadata["robots"]> = INDEXABLE
  ? { index: true, follow: true }
  : { index: false, follow: false };
