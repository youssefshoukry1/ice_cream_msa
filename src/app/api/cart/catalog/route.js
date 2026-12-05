import {isMenuCatalogKey, menuCatalogKeyLimit} from "../../../../lib/menu-config.mjs";
import {readMenuPricing} from "../../../../lib/menu-data.mjs";

const headers = {"Cache-Control": "no-store"};

export async function POST(request) {
  const input = await request.json().catch(() => null);
  const keys = input?.keys;
  if (!Array.isArray(keys) || keys.length > menuCatalogKeyLimit || !keys.every(isMenuCatalogKey)) {
    return Response.json({error: "INVALID_CATALOG_KEYS"}, {status: 400, headers});
  }
  try {
    const products = await readMenuPricing([...new Set(keys)].sort(), true);
    return Response.json({products}, {headers});
  } catch {
    return Response.json({error: "CATALOG_UNAVAILABLE"}, {status: 503, headers});
  }
}
