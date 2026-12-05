export const heroKeys = ["desserts-18", "desserts-27", "desserts-04", "desserts-17"];

export const homepagePicks = [
  ["desserts-15", "Spaghettieis"], ["drinks-02", "Shakes & Getränke"],
  ["extras-08", "Extras"], ["desserts-02", "Kinderbecher"],
];

export const tastes = [
  ["desserts-01", "Sanft & süß", "#ffda84", "#34190c"],
  ["drinks-04", "Kaffee", "#513025", "#fff8eb"],
  ["desserts-05", "Schokoladig", "#ba8364", "#34190c"],
  ["extras-05", "Fruchtig", "#e7838b", "#34190c"],
];

export const strawberryKey = "desserts-19";
export const deliveryFeatureKey = "drinks-01";

export const originalContent = {heroKeys, homepagePicks, strawberryKey, deliveryFeatureKey, tastes, guideKey: "desserts-27"};
export const bonnContent = {
  heroKeys: ["item-22-4", "item-3-1", "item-5-1", "item-1-1"],
  homepagePicks: [["item-12-2","Waffeln"], ["item-18-1","Crêpes"], ["item-10-2","Eisgetränke"], ["item-20-29","Kinderbecher"]],
  guideKey: "item-23-8", strawberryKey: "item-21-2", deliveryFeatureKey: "item-2-1",
  tastes: tastes.map(([, ...style], index) => [["item-8-1","item-10-3","item-19-2","item-21-6"][index], ...style]),
};
