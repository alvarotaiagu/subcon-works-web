import type { MetadataRoute } from "next";
import { sectores } from "@/content/sectores";
import { INDEXABLE, SITIO } from "@/lib/indexable";

export const dynamic = "force-static";

// Solo las páginas que llevan index (las mismas que declaran robotsIndexable).
// En la copia de Pages queda vacío: allí todo es noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE) return [];
  const rutas = [
    "",
    "sectores/",
    "auditoria/",
    "herramientas/",
    "aviso-legal/",
    "privacidad/",
    ...sectores.map((s) => `sectores/${s.slug}/`),
  ];
  return rutas.map((r) => ({ url: `${SITIO}${r}` }));
}
