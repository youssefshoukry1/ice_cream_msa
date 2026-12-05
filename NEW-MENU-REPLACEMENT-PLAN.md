# Eis-Taxy Bonn menu replacement plan

**Status: Step 6 storefront preview running locally. Sandbox payment and invoice verified. Private order recording requires a matching orders credential for aes6x3b4.** Each approval covers one numbered step. At the end of each step, deliver its review material and wait for explicit approval before continuing. Step 8 is the production release.

**Source:** [Client menu PDF](public/new_menu.pdf), 24 pages. **Destination:** Eis-Taxy Sanity project `aes6x3b4`, dataset `production`. The previous catalog check found 67 published menu products and six collections. Recheck these counts before migration.

## What the new PDF changes

Page 1 presents King Waffel at €7.90 and an extra scoop at €1.80. Pages 1–8 feature individual desserts. Pages 9–11 introduce ice cream, ice drinks and hot drinks. Pages 12–24 contain denser layouts where text extraction often returns prices without the corresponding names. Read each of those pages visually before assigning a price. Page 21 includes an “Ausverkauft” marking whose product and current availability need confirmation.

## Proposed collection navigation

| German collection | Initial evidence and decision |
| --- | --- |
| Waffeln | Group named waffles here. Use the printed Bubble Waffle and Classic Waffle families as filters if the inventory supports them. |
| Crêpes | Reconcile the featured Oreo Crepe on page 3 with the listings on pages 18–19. |
| Mini Pancakes | Start with the featured products on pages 5 and 8. |
| Eissorten | Preserve the printed Milcheis and Fruchteis Vegan groups and their individual scoop prices. |
| Eisgetränke | Keep the printed sizes for Eisschokolade, Milchshake and Eiskaffee. |
| Heißgetränke | Map each drink and price from page 11 and check for overlap with later listings. |

These are provisional collections. Add any further families found during the visual review of pages 20–24. Treat extras as product options unless the menu also lists them for individual purchase. A featured item that also appears in a list should share one product record when the recipe, portion and price agree.

## Steps and approval gates

1. **Inventory the 24 pages.** Create a German transcription with a page and position for each item, its printed name, description, price, size, extras, availability, printed allergen information and photo reference. Flag missing values and conflicts between feature pages and lists. **Review:** page-by-page inventory, duplicate candidates and questions for the manager.
2. **Approve collections and ordering rules.** Assign each item a primary collection and display order. Map flavors, portions and eligible extras. For King Waffel, distinguish the priced scoop from chocolate and fruit options whose pricing needs verification. Confirm delivery eligibility for hot drinks and desserts if the source leaves it open. **Review:** collection map, option prices and sample orders.
3. **Approve image samples.** Extract original artwork where possible. Prepare side-by-side proofs for King Waffel, a dense listing and a drink at actual card and detail sizes. Flag decorative ingredients and missing individual photos. Where recreation is needed, approve its fidelity before scaling up. **Review:** image proofs and exceptions.
4. **Prepare the image library.** Match each approved photo to a product ID. Produce responsive card and detail images, check mobile crops, and retain source-page references. **Review:** labeled contact sheet and missing-image decisions.
5. **Stage the new Sanity catalog.** Map new, retained and retired items against the current records. Use versioned IDs for new entries and a repeatable import into drafts or an isolated preview. Keep staging separate from published catalog queries. **Review:** preview records, counts per collection, and the exact retirement list.
6. **Connect a storefront preview.** Update collection routes, product choices, homepage hero and promotions, taste finder, related items, and any copy tied to old products. Map redirects where replacements exist. Handle retired items in saved carts and verify server-side prices, order lines and Stripe test invoice amounts. **Review:** desktop/mobile preview and a test order.
7. **Verify the replacement.** Compare every listing against the approved inventory. Check photos, availability, collection links, options and totals. Test an old product URL, an existing cart and a historical order. **Review:** final discrepancies, release candidate and rollback procedure.
8. **Publish and retire the old menu after release approval.** Back up the existing catalog and record the deployed revision. Coordinate publication with the storefront switch, remove retired items from public browsing and ordering, and preserve historical order records. Verify the live homepage, collections, product pages and cart. **Deliverable:** live links, final counts, backup reference and editor handover.

**Review:** [Step 1 menu inventory](NEW-MENU-STEP-1.md). [Step 2 collections and ordering rules](NEW-MENU-STEP-2.md). [Step 3 image proofs](output/pdf/new-menu-image-proofs.pdf). [Step 4 contact sheet](output/new-menu-images/contact-sheet.pdf) and [image assignments and exceptions](output/new-menu-images/manifest.json). [Step 5 draft counts and proposed retirements](output/bonn-stage/review.md). Step 6 connects the drafts to a storefront preview after approval.
