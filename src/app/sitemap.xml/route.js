import {readPublishedMenuPaths} from "../../lib/menu-data.mjs";
import {siteAddress, siteIndexable} from "../../lib/site-config.mjs";

export const revalidate = 0;

export async function GET() {
  if (!siteIndexable) {
    return new Response(null, {status: 404, headers: {"Cache-Control": "no-store"}});
  }
  const paths = new Set(["/", "/ueber-uns", ...await readPublishedMenuPaths()]);
  const entries = [...paths].map(path => `  <url><loc>${siteAddress(path).replaceAll("&", "&amp;")}</loc></url>`);
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, "</urlset>"].join("\n");
  return new Response(xml, {headers: {"Content-Type": "application/xml; charset=utf-8"}});
}
