import {cache} from "react";
import {notFound} from "next/navigation";
import {readMenuCollection, readMenuProduct} from "../../../lib/menu-data.mjs";
import {collectionPath, productPath} from "../../../lib/menu-paths.mjs";
import {menuDescription, productDescription, publicMetadata} from "../../../lib/storefront-seo.mjs";
import Menu from "../Menu";

export const revalidate = 0;

const readPage = cache(async (section, slug, length) => {
  if (length > 2 || (section === "produkt") !== Boolean(slug)) notFound();
  const menu = slug ? await readMenuProduct(slug) : await readMenuCollection(section || "eisbecher");
  if (!menu) notFound();
  return menu;
});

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
