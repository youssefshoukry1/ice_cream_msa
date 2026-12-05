import "server-only";
import {sanity} from "./sanity.mjs";
import {menuDraftPreview, bonnPreview} from "./site-config.mjs";
import {collectionPath, productPath} from "./menu-paths.mjs";
import {flavorSelectionKeys, previewAvailable} from "./menu-config.mjs";
import {bonnContent, originalContent} from "./storefront-content.mjs";

const {heroKeys, homepagePicks, tastes, guideKey, strawberryKey, deliveryFeatureKey} = bonnPreview ? bonnContent : originalContent;
const prefix = bonnPreview ? "bonn-v1-" : "eistaxi-2026-";
const productFilter = `_type == "menuProduct" && _id match "${prefix}*"`;
const collections = `*[_type == "menuCollection" && _id match "${prefix}*"]`;
const collectionFields = 'name, "slug": slug.current';
const collectionList = `${collections} | order(position asc){${collectionFields}}`;
const identity = '_id, "name": coalesce(displayName, name)';
const availability = 'available, "note": availabilityNote';
const primary = '"primary": primaryCollection->slug.current';
const slug = '"slug": slug.current';
// A Sanity image takes precedence over the temporary Bonn preview photo.
const image = `"image": coalesce(image.asset->url, select(
  _id in $placeholderIds => "/images/bonn-placeholders/" + _id + ".webp"
))`;
const description = '"description": coalesce(shortDescription, description)';
const tasteFields = `${identity}, ${slug}, ${image}`;
const cardFields = `${tasteFields}, variants[]{priceCents}`;
const pricingFields = `"scoopFlavors": select(_id in $bonnFlavorConsumers => *[_id == "bonn-v1-item-9-1"][0].variants[].label), "portionFlavors": menuEntries[role == "Portion · flavor"].name, ${identity}, ${primary}, ${availability},
  variants[]{_key, priceCents, "label": coalesce(displayLabel, label)},
  options[]{_key, priceCents, label}, "extraGroups": extraGroups[]._ref`;

const toId = key => prefix + key;
const toKey = id => id.replace(/^drafts\./, "").slice(prefix.length);
const placeholderIds = bonnPreview ? [
  "item-11-1", "item-11-2", "item-11-3", "item-11-4", "item-11-5", "item-11-6", "item-11-7",
  "item-11-8", "item-11-9", "item-11-10", "item-11-11", "item-11-12", "item-11-13", "item-11-14",
  "item-24-23", "item-24-25", "item-24-27", "item-24-29", "item-24-31", "item-24-33", "item-24-35",
  "item-24-37", "item-23-4", "item-23-5",
].map(toId) : [];
const tasteIds = tastes.map(([key]) => toId(key));
const heroIds = heroKeys.map(toId);

function normalize({_id, ...product}) {
  return {...product, key: toKey(_id)};
}

function normalizePricing({_id, extraGroups, ...product}) {
  return {...normalize({_id, ...product}), extraGroups: (extraGroups ?? []).map(toKey)};
}

function compactCard({_id, slug, name, image, variants, note}) {
  const prices = variants?.map(variant => variant.priceCents) ?? [];
  return normalize({
    _id, slug, name, image,
    priceCents: prices.length ? Math.min(...prices) : null,
    fromPrice: prices.length > 1,
    note: prices.length ? undefined : note,
  });
}

function fetchMenu(query, params, browse) {
  params = {...params, placeholderIds, bonnFlavorConsumers: bonnPreview ? ["item-10-2", ...Array.from({length:8}, (_,i)=>`item-${i+1}-1`)].map(toId) : []};
  if (menuDraftPreview) {
    const preview = sanity.withConfig({perspective: "drafts", token: process.env.SANITY_MENU_PREVIEW_TOKEN});
    return preview.fetch(query, params, {cache: "no-store"});
  }
  return sanity.fetch(query, params, browse ? {next: {revalidate: 60}} : {cache: "no-store"});
}

export async function readMenuHome() {
  const ids = [...new Set([...heroIds, ...tasteIds, ...homepagePicks.map(([key]) => toId(key)),
    toId(guideKey), toId(strawberryKey), toId(deliveryFeatureKey)])];
  const products = await fetchMenu(`*[${productFilter} && _id in $ids]{
    ${cardFields}, ${availability}, _id in $heroIds => {${description}}
  }`, {ids, heroIds}, true);
  return products.map(normalize);
}

export async function readMenuCollection(section) {
  const {navigation, collection} = await fetchMenu(`{
    "navigation": ${collectionList},
    "collection": ${collections}[slug.current == $section] | order(position asc)[0]{
      ${collectionFields},
      "products": *[${productFilter} && (^._id == primaryCollection._ref || ^._id in otherCollections[]._ref)]
        | order(position asc){${cardFields}, "note": availabilityNote, ${primary}}
    }
  }`, {section}, true);
  if (!collection) return null;
  const {products, ...entry} = collection;
  if (section === "eissorten") {
    products.sort((a, b) => Number(a.primary !== section) - Number(b.primary !== section));
  }
  return {collections: navigation, collection: entry, cards: products.map(compactCard)};
}

function selectRelated(product, candidates) {
  const available = candidates.filter(candidate => previewAvailable(candidate));
  const related = available.filter(candidate => candidate.primary === product.primary ||
    candidate.others?.includes(product.primary)).slice(0, 2);
  const usedCollections = new Set([product.primary]);
  for (const candidate of available) {
    if (related.length === 4) break;
    if (!usedCollections.has(candidate.primary) && !related.includes(candidate)) {
      related.push(candidate);
      usedCollections.add(candidate.primary);
    }
  }
  for (const candidate of available) {
    if (related.length === 4) break;
    if (!related.includes(candidate)) related.push(candidate);
  }
  return related.map(card => ({...compactCard(card), primary: card.primary}));
}

export async function readMenuProduct(productSlug) {
  const {navigation, entry, tastes} = await fetchMenu(`{
    "navigation": ${collectionList},
    "tastes": *[${productFilter} && _id in $tasteIds]{${tasteFields}},
    "entry": *[${productFilter} && slug.current == $productSlug] | order(position asc)[0]{
      ${slug}, ${image}, ${description}, "hasShortDescription": defined(shortDescription), marks,
      "pricing": {${pricingFields}},
      "config": *[${productFilter} && _id != ^._id && (
        _id in ^.extraGroups[]._ref ||
        (_id == $scoopId && !defined(^.variants[0])) ||
        (^._id in $flavorIds && primaryCollection->slug.current == "eissorten")
      )] | order(position asc){${pricingFields}, ${image}},
      "related": *[${productFilter} && _id != ^._id && defined(image.asset) && defined(variants[0])]
        | order(position asc){${cardFields}, ${availability}, ${primary}, "others": otherCollections[]->slug.current}
    }
  }`, {productSlug, tasteIds, scoopId: toId("extras-01"), flavorIds: flavorSelectionKeys.map(toId)}, true);
  if (!entry) return null;
  const {pricing, config, related, ...detail} = entry;
  const currentPricing = {...normalizePricing(pricing), image: detail.image};
  const product = {...detail, key: currentPricing.key, name: currentPricing.name,
    primary: currentPricing.primary, note: currentPricing.note};
  return {
    collections: navigation, product,
    options: [currentPricing, ...config.map(normalizePricing)],
    related: selectRelated(product, related),
    tastes: tastes.map(normalize),
  };
}

export async function readMenuPricing(keys, includeImages = false) {
  if (!keys.length) return [];
  const products = await fetchMenu(`*[${productFilter} && _id in $ids]{
    ${pricingFields}${includeImages ? `, ${image}` : ""}
  }`, {ids: keys.map(toId)}, false);
  return products.map(normalizePricing);
}

export async function readPublishedMenuPaths() {
  const {sections, products} = await sanity.fetch(`{
    "sections": ${collections}[defined(slug.current) && defined(name)].slug.current,
    "products": *[${productFilter} && defined(slug.current) && defined(name)].slug.current
  }`, {}, {next: {revalidate: 60}});
  return [...sections.filter(Boolean).map(collectionPath), ...products.filter(Boolean).map(productPath)];
}
