const heroNames = {
  "SALTED CARAMELL B.": "Salted Caramel",
  "SCHOKOLADEN BECHER": "Schokoladenbecher",
};

// Replace only the imported menu copy so later edits in Sanity take precedence.
const heroDescriptions = {
  "desserts-27": {
    source: "3 Kugeln bzw. 6 Kugeln: Vanille-Eis[2] gepresst (andere Eissorten sind nicht möglich!), Sahne[2], Erdbeersauce & weiße Raspelschokolade[2]",
    copy: "Vanilleeis in Spaghettiform mit Sahne, Erdbeersauce und weißen Schokoraspeln.",
  },
  "desserts-04": {
    source: "3 Kugeln bzw. 6 Kugeln: Vanille-Caramell-Brownie[1,2,3,4,5], Schoko-[1,2], salt. Caramell-Eis[2], Sahne[2], gesalzene Caramell-Sauce[1,2] & Brezel[5]",
    copy: "Vanille-Karamell-Brownie-Eis, Schokoladeneis und Salzkaramelleis mit Sahne, Salzkaramellsauce und Brezel.",
  },
  "desserts-17": {
    source: "3 Kugeln bzw. 6 Kugeln: Vanille-[2], Haselnuss-[2,4], Schoko-Eis[1,2], Sahne[2], hausgem. Schokoladensauce & dunkle Schokoladensplitter",
    copy: "Vanille-, Haselnuss- und Schokoladeneis mit Sahne, hausgemachter Schokoladensauce und dunklen Schokosplittern.",
  },
};

export function prepareHeroSlide(product) {
  const name = heroNames[product.name.toUpperCase()] ?? product.name.trim();
  const description = heroDescriptions[product.key];
  return {
    ...product,
    name,
    title: /[.!?…]$/u.test(name) ? name : name + ".",
    description: description?.source === product.description ? description.copy : product.description,
  };
}
