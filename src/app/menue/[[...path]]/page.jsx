import {cache} from "react";
import {notFound, redirect} from "next/navigation";
import {bonnCatalog} from "../../../lib/site-config.mjs";
import {readMenuCollection, readMenuProduct} from "../../../lib/menu-data.mjs";
import {collectionPath, productPath} from "../../../lib/menu-paths.mjs";
import {menuDescription, productDescription, publicMetadata} from "../../../lib/storefront-seo.mjs";
import Menu from "../Menu";

export const revalidate = 0;

const readPage = cache(async (section, slug, length) => {
  if (length > 2 || (section === "produkt") !== Boolean(slug)) notFound();
  if (bonnCatalog && slug && Object.hasOwn(bonnReplacements, slug)) redirect(productPath(bonnReplacements[slug]));
  if (bonnCatalog && section === "getraenke") redirect(collectionPath("eisgetranke"));
  if (bonnCatalog && section === "eissorten") redirect(collectionPath("eissorten-portionen"));
  const menu = slug ? await readMenuProduct(slug) : await readMenuCollection(section || "eisbecher");
  if (!menu) notFound();
  return menu;
});

const bonnReplacements = {
  "desserts-03-amarena-becher": "amarenabecher-20-32",
  "desserts-08-malaga-becher": "malaga-becher-22-7",
  "desserts-15-spaghetti-carbonara": "spaghetti-carbonara-23-10",
  "desserts-19-erdbeer-becher": "erdbeer-becher-21-2",
  "desserts-23-schwarzwald-becher": "schwarzwald-becher-22-8",
  "desserts-24-krokant-becher": "krokant-becher-22-5",
  "desserts-27-spaghetti-eis": "spaghetti-eis-23-8",
  "drinks-02-milchshake": "milchshake-10-2",
  "drinks-03-eisschokolade": "eisschokolade-10-1",
  "drinks-04-eiscafe": "eiskaffee-10-3",
};

async function resolvePage(params) {
  const segments = (await params).path ?? [];
  return readPage(segments[0], segments[1], segments.length);
}

export async function generateMetadata({params}) {
  const {product, collection} = await resolvePage(params);
  if (product) return publicMetadata({
    title: `${product.name} | EisTaxi Bonn`,
    description: productDescription(product),
    path: productPath(product.slug),
    image: product.image ? product.image + "?w=1200&fit=max&fm=jpg" : undefined,
  });
  return publicMetadata({
    title: collection.slug === "eisbecher" ? "Speisekarte & Eisbecher | EisTaxi Bonn" : `${collection.name} | EisTaxi Bonn`,
    description: menuDescription(collection),
    path: collectionPath(collection.slug),
  });
}

export default async function Page({params, searchParams}) {
  const menu = await resolvePage(params);
  return <Menu key={menu.product?.slug ?? menu.collection.slug}
    menu={menu} openCartOnLoad={(await searchParams).cart === "open"} />;
}
