import "server-only";
import {createHash} from "node:crypto";
import {readMenuPricing} from "./menu-data.mjs";
import {calculateQuote, validateDeliveryDestination, validateQuoteItems} from "./order-pricing.mjs";
import {menuCatalogKeys, menuRules, resolveSelection} from "./menu-config.mjs";

export function previewEnabled() {
  return process.env.VERCEL_ENV === "production" ? process.env.EISTAXI_TEST_DEMO === "true" : Boolean(process.env.SANITY_MENU_PREVIEW_TOKEN);
}

export async function quoteMenu(input) {
  if (!previewEnabled()) return {error:"PREVIEW_UNAVAILABLE"};
  const delivery = validateDeliveryDestination(input.country,input.postalCode,menuRules);
  if (delivery.error) return delivery;
  if (!Array.isArray(input.items) || !input.items.length || input.items.length > 20) return {error:"INVALID_CART"};
  const products = await readMenuPricing(menuCatalogKeys(input.items));
  const priced = [], items = [];
  for (const line of input.items) {
    const product = resolveSelection(products,line?.selection);
    if (!product) return {error:"PRODUCT_UNAVAILABLE"};
    const id = product.productKey+"-"+createHash("sha256").update(product.name).digest("hex").slice(0,16);
    priced.push({...product,id});
    items.push({id,quantity:line.quantity});
  }
  if (!validateQuoteItems(items)) return {error:"INVALID_CART"};
  const quote = calculateQuote(items,priced,menuRules);
  return quote.error ? quote : {...quote,menuPreview:true,destination:delivery.destination};
}
