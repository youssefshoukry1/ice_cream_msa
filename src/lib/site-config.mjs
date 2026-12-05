import "server-only";

const configuredUrl = process.env.SITE_URL?.trim();
const indexingRequested = process.env.SITE_INDEXABLE === "true";
export const menuDraftPreview = process.env.VERCEL_ENV !== "production" && Boolean(process.env.SANITY_MENU_PREVIEW_TOKEN);
export const bonnCatalog = process.env.VERCEL_ENV === "production"
  ? process.env.BONN_MENU_LIVE === "true"
  : menuDraftPreview && process.env.BONN_MENU_PREVIEW === "true";
export const siteIndexable = indexingRequested && !menuDraftPreview && process.env.VERCEL_ENV !== "preview";

function readSiteUrl() {
  if (!configuredUrl && !indexingRequested) return undefined;

  let url;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new Error("Set SITE_URL to the public HTTPS origin, for example https://www.eistaxi-bonn.de.");
  }

  if (!/^https:\/\/[^:/?#@\\\s]+\/?$/i.test(configuredUrl) ||
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost")) {
    throw new Error("SITE_URL must be a public HTTPS origin without credentials, a port, or a path.");
  }

  return url;
}

export const siteUrl = readSiteUrl();
export const siteAddress = path => siteUrl ? new URL(path, siteUrl).href : undefined;
