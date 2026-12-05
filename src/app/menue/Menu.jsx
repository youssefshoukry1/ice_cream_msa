import Link from "next/link";
import StoreHeader from "../StoreHeader";
import StoreFooter from "../StoreFooter";
import CatalogPhoto from "../CatalogPhoto";
import {TasteFinder, OrderFaq} from "../StoreSections";
import {collectionPath} from "../../lib/menu-paths.mjs";
import {OpenCartOnLoad, ProductOptions} from "./MenuInteractions";
import CollectionCards from "./CollectionCards";
import RelatedProducts from "./RelatedProducts";
import styles from "./menu.module.css";

const productPhotoSizes = "(max-width: 650px) 90vw, min(565px, 42.5vw)";

function Product({product, options}) {
  return <div className={styles.detail}><CatalogPhoto product={product} sizes={productPhotoSizes} priority="high"/><div>
    <Link href={collectionPath(product.primary)}>← Zur Kollektion</Link><h1>{product.name}</h1>
    <p>{product.description}</p><p>{[...(product.marks||[]),product.note].filter(Boolean).join(" · ")}</p>
    <details><summary>{(product.hasShortDescription || product.key.startsWith("item-")) ? "Zutaten & Allergene" : "Zutatenhinweise · Nummern der Speisekarte"}</summary>
      {(product.hasShortDescription || product.key.startsWith("item-")) ? <p>Die Angaben zu Zutaten und Allergenen werden derzeit geprüft.</p> : <>
        <p>1 Soja / Sojaspuren, 2 mit Lactose, 3 mit Ei, 4 mit Haselnüssen, 5 mit Gluten, 9 mit Koffein,
        11 mit Sulfiten, 13 mit Alkohol, 14 mit Farbstoff, 15 mit Walnüssen, 16 mit Cashewkerne,
        17 mit Pistazien, 18 mit Erdnüssen, 19 mit Mandeln, 20 mit Paranüssen, 24 mit Süßungsmittel.</p>
        {product.description?.includes(",12]") && <p>Für die Nummer 12 fehlt die Erklärung in der gedruckten Karte.</p>}
      </>}
    </details>
    <ProductOptions products={options}/>
  </div></div>;
}

export default function Menu({menu, openCartOnLoad}) {
  const {collections, product, collection, cards = [], options, related, tastes} = menu;
  return <>
    <StoreHeader />
    {openCartOnLoad && <OpenCartOnLoad/>}
    <main className={`${styles.menu} ${product ? styles.productPage : styles.collectionPage}`}>
      <nav aria-label="Menükollektionen">{collections.map(c=><Link aria-current={collection?.slug===c.slug?"page":product?.primary===c.slug?"location":undefined} key={c.slug} href={collectionPath(c.slug)}>{c.name}</Link>)}</nav>
      {product ? <Product product={product} options={options}/> :
        <section className={styles.collectionSection}>
          <h1>{collection.name}</h1>
          <CollectionCards cards={cards}/>
        </section>}
      {product && <div className={styles.relatedBackdrop}><div className={styles.biscuitDivider} aria-hidden="true"/>{related.length > 0 && <RelatedProducts primary={product.primary} related={related} collections={collections}/>}</div>}
    </main>
    {product && <><div className={styles.biscuitBottom} aria-hidden="true"/><TasteFinder key={product.key} products={tastes}/><OrderFaq/></>}
    <StoreFooter />
  </>;
}
