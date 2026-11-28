export const collectionPath = slug => slug === "eisbecher" ? "/menue" : "/menue/" + encodeURIComponent(slug);
export const productPath = slug => "/menue/produkt/" + encodeURIComponent(slug);
