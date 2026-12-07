import { homePagePath } from "./paths.js";

/** Point site-home links at the deployed index, on Vercel root or GitHub Pages prefix. */
export function wireSiteHomeLinks(locationLike = globalThis.location, root = globalThis.document) {
  if (!root || typeof root.querySelectorAll !== "function") return;
  const path = homePagePath(locationLike);
  for (const node of root.querySelectorAll("[data-site-home]")) {
    if (node && typeof node === "object" && "href" in node) node.href = path;
  }
}

if (typeof document !== "undefined") {
  wireSiteHomeLinks();
}