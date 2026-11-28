import "server-only";
import {siteAddress, siteIndexable} from "./site-config.mjs";
import {brandEmail, brandName} from "./storefront-brand.mjs";

const socialImage = {url: "/images/eistaxi-social.jpg", width: 1200, height: 630, alt: "EisTaxi Bonn und ein Pistazienbecher"};
export const homepageDescription = "Entdecke Eisbecher, Spaghettieis, Eissorten und Shakes in der Speisekarte von EisTaxi Bonn. Der Eislieferservice in Bonn ist in Vorbereitung.";
export const aboutDescription = "Lerne die Idee hinter EisTaxi Bonn kennen. Entdecke klassische Eisbecher, Eissorten und den geplanten Eislieferservice in Bonn.";
export const noIndex = {index: false, follow: false};

const collectionDescriptions = {
  eisbecher: "Von klassischen bis fruchtigen Eisbechern: Entdecke die Speisekarte von EisTaxi Bonn mit Eisbechern, Spaghettieis, Eissorten und Shakes.",
  kinderbecher: "Entdecke Kinder-Eisbecher auf der Speisekarte von EisTaxi Bonn und vergleiche die Varianten, Portionsgrößen und Preise.",
  "spaghetti-eis": "Spaghettieis auf der Speisekarte von EisTaxi Bonn. Entdecke die Varianten und vergleiche Portionsgrößen und Preise.",
  eissorten: "Entdecke die Eissorten von EisTaxi Bonn, von Vanille über Schokolade bis zu fruchtigen Sorten.",
  getraenke: "Milchshakes, Matcha und weitere Getränke auf der Speisekarte von EisTaxi Bonn. Entdecke die Auswahl und Preise.",
  extras: "Ergänze deinen Lieblingsbecher. Entdecke Eiskugeln, Saucen und weitere Extras auf der Speisekarte von EisTaxi Bonn.",
};

export function menuDescription(collection) {
  return Object.hasOwn(collectionDescriptions, collection.slug) ? collectionDescriptions[collection.slug] :
    `${collection.name} auf der Speisekarte von EisTaxi Bonn entdecken.`;
}

export function productDescription(product) {
  const copy = product.description?.replace(/\[\s*\d+(?:\s*,\s*\d+)*\s*\]/g, "").replace(/\s+/g, " ").trim();
  if (!copy) return `${product.name} auf der Speisekarte von EisTaxi Bonn entdecken.`;
  const description = `${product.name} bei EisTaxi Bonn. ${copy}`;
  if (description.length <= 160) return description;
  return description.slice(0, 159).replace(/\s+\S*$/, "").trimEnd() + "…";
}

export function publicMetadata({title, description, path, image}) {
  const url = siteAddress(path);
  const images = image ? [{url: image, alt: title}, ...(url ? [socialImage] : [])] : url ? [socialImage] : [];
  return {
    title,
    description,
    robots: siteIndexable ? {index: true, follow: true} : noIndex,
    alternates: url ? {canonical: url} : undefined,
    openGraph: {type: "website", locale: "de_DE", siteName: brandName, title, description, url, images},
    twitter: {card: "summary_large_image", title, description, images},
  };
}

export function storefrontStructuredData() {
  const url = siteAddress("/");
  if (!url) return null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {"@type": "WebSite", "@id": url + "#website", name: brandName, url, inLanguage: "de-DE",
        publisher: {"@id": url + "#organization"}},
      {"@type": "Organization", "@id": url + "#organization", name: brandName, url,
        logo: siteAddress("/images/eistaxi-search-logo.png"), email: brandEmail},
    ],
  };
}
