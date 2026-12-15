import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const projectRoot = dirname(fileURLToPath(import.meta.url));

// Publicado como project site de GitHub Pages: alvarotaiagu.github.io/subcon-works-web/
// El basePath solo se activa en el build de CI (GITHUB_ACTIONS=true) para no romper `next dev`.
const repoName = "subcon-works-web";
const isGithubActions = process.env.GITHUB_ACTIONS === "true";

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: isGithubActions ? `/${repoName}` : "",
  assetPrefix: isGithubActions ? `/${repoName}/` : "",
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubActions ? `/${repoName}` : "",
    // La web de undertactics.com (build local, subida a IONOS) se indexa; la copia de
    // GitHub Pages (CI) sigue en noindex para no duplicar contenido (D-039).
    NEXT_PUBLIC_INDEXABLE: isGithubActions ? "" : "1",
  },
};

export default nextConfig;
