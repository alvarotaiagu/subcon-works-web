import type { MetadataRoute } from "next";
import { INDEXABLE, SITIO } from "@/lib/indexable";

export const dynamic = "force-static";

// undertactics.com se deja rastrear y apunta a su sitemap (D-039). La copia de
// GitHub Pages sigue bloqueada entera. Ver también el meta robots en layout.tsx.
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITIO}sitemap.xml`,
  };
}
