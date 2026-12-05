export const menuRules = {
  mode: "sandbox", currency: "EUR", country: "DE", postalCodes: ["22846"],
  shippingCents: 200, minimumSubtotalCents: 1400, taxIncluded: true,
  productTaxBps: 1000, shippingTaxBps: 1000,
};

const singleScoopKeys = ["desserts-01", "desserts-02", "extras-01"];
export const flavorSelectionKeys = [...singleScoopKeys, "drinks-02"];

export function flavorCount(product, variant, option) {
  if (!variant) return 0;
  if (product.key === "item-10-2" || (product.key.startsWith("item-") && option === "extra-scoop")) return 1;
  if (product.key === "item-20-1") return {"r20-1":3,"r20-2":4,"r20-3":5}[variant._key] ?? 0;
  if (product.key === "drinks-02") return variant._key === "v1" ? 4 : 2;
  return singleScoopKeys.includes(product.key) ? 1 : 0;
}

export function creamBonus(product) {
  return (product.key.startsWith("desserts-") && product.primary !== "kinderbecher") ||
    ["drinks-03", "drinks-04"].includes(product.key);
}

export function previewAvailable(product) {
  return product.available || !product.note || product.note === "immer verfügbar";
}

export const menuCatalogKeyLimit = 20 * (1 + 4 + 8);

export function isMenuCatalogKey(key) {
  return typeof key === "string" && /^[a-z0-9_-]{1,96}$/i.test(key);
}

export function menuCatalogKeys(items) {
  const keys = new Set();
  for (const item of items) {
    const selection = item?.selection;
    if (!selection) continue;
    if (isMenuCatalogKey(selection.product)) keys.add(selection.product);
    if (!selection.product?.startsWith?.("item-") && Array.isArray(selection.flavors)) {
      for (const key of selection.flavors.slice(0, 4)) {
        if (isMenuCatalogKey(key)) keys.add(key);
      }
    }
    if (Array.isArray(selection.extras)) {
      for (const extra of selection.extras.slice(0, 8)) {
        if (isMenuCatalogKey(extra?.group)) keys.add(extra.group);
      }
    }
  }
  return [...keys].sort();
}

export function resolveSelection(products, selection) {
  if (!selection || typeof selection !== "object") return null;
  const product = products.find(p => p.key === selection.product);
  if (!product || !previewAvailable(product)) return null;
  const variant = product.variants?.find(v => v._key === selection.variant);
  if (!variant) return null;
  const labels = [product.name, variant.label];
  let priceCents = variant.priceCents;
  if (!Number.isSafeInteger(priceCents) || priceCents < 1) return null;
  if (selection.option) {
    const option = product.options?.find(v => v._key === selection.option);
    if (!option || !Number.isSafeInteger(option.priceCents) || option.priceCents < 0) return null;
    labels.push(option.label);
    priceCents += option.priceCents;
  }
  const flavors = selection.flavors ?? [];
  if (!Array.isArray(flavors) || flavors.length !== flavorCount(product, variant, selection.option)) return null;
  for (const key of flavors) {
    if (product.key.startsWith("item-")) {
      if (!(product.portionFlavors?.length ? product.portionFlavors : product.scoopFlavors)?.includes(key)) return null;
      labels.push(key);
      continue;
    }
    const flavor = products.find(p => p.key === key && p.primary === "eissorten");
    if (!flavor || !previewAvailable(flavor)) return null;
    labels.push(flavor.name);
  }
  if (selection.noCream) {
    if (selection.noCream !== true || !creamBonus(product)) return null;
    labels.push("ohne Sahne, +1 Kugel");
  }
  const extras = selection.extras ?? [];
  if (!Array.isArray(extras) || extras.length > 8 || new Set(extras.map(e=>e?.group)).size !== extras.length) return null;
  for (const extra of extras) {
    if (!product.extraGroups?.includes(extra?.group)) return null;
    const group = products.find(p => p.key === extra.group && previewAvailable(p));
    const portion = group?.variants?.find(v => v._key === extra.variant);
    if (!portion || !Number.isSafeInteger(portion.priceCents) || portion.priceCents < 0) return null;
    priceCents += portion.priceCents;
    labels.push(group.name + " " + portion.label);
  }
  return {name:labels.join(" · "), priceCents, available:true, productKey:product.key};
}
