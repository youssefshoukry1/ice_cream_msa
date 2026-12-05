import {siteAddress, siteIndexable} from "../lib/site-config.mjs";

export default function robots() {
  return {
    rules: {userAgent: "*", allow: "/", disallow: "/api/"},
    sitemap: siteIndexable ? siteAddress("/sitemap.xml") : undefined,
  };
}
