"use client";

import Link from "next/link";
import CatalogPhoto from "../CatalogPhoto";
import {productPath} from "../../lib/menu-paths.mjs";
import styles from "./menu.module.css";
import homeStyles from "../MenuHome.module.css";

const money = cents => (cents / 100).toLocaleString("de-DE", {style: "currency", currency: "EUR"});
const collectionPhotoSizes = "(max-width: 650px) calc(45vw - 8px), (max-width: 850px) 29vw, (max-width: 1080px) 22vw, 240px";

export default function CollectionCards({cards}) {
  const firstPhoto = cards.find(product => product.image);
  const sizes = cards.length <= 3
    ? "(max-width: 650px) calc(45vw - 8px), 360px" : collectionPhotoSizes;
  return <div className={styles.cards}>
    {cards.map(product => <Link key={product.key} href={productPath(product.slug)} className={homeStyles.productPhotoMotion}>
      {product.image && <div className={styles.collectionPhoto}>
        <CatalogPhoto product={product} sizes={sizes} priority={product === firstPhoto ? "high" : undefined}/>
      </div>}
      <h2>{product.name}</h2>
      <span>{product.priceCents == null ? product.note : `${product.fromPrice ? "ab " : ""}${money(product.priceCents)}`}</span>
    </Link>)}
  </div>;
}
