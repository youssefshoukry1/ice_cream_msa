"use client";

import {useRef} from "react";
import Link from "next/link";
import CatalogPhoto from "../CatalogPhoto";
import {useScrollReveals} from "../useScrollReveals";
import {collectionPath, productPath} from "../../lib/menu-paths.mjs";
import styles from "./menu.module.css";
import homeStyles from "../MenuHome.module.css";

const money = cents => (cents / 100).toLocaleString("de-DE", {style: "currency", currency: "EUR"});
const relatedPhotoSizes = "(max-width: 900px) 42vw, min(265px, 21vw)";

export default function RelatedProducts({primary, related, collections}) {
  const section = useRef(null);
  useScrollReveals(section);
  return <section ref={section} className={styles.related} aria-labelledby="related-title">
    <div className={styles.relatedHeading} data-reveal="fade"><div><p className="eyebrow">Noch ein Lieblingsmoment</p><h2 id="related-title">Das passt zu deinem Eis.</h2></div>
      <Link className={styles.collectionLink} href={collectionPath(primary)}>Kollektion entdecken <span aria-hidden="true">→</span></Link></div>
    <div className={styles.relatedGrid}>{related.map((p,index)=><article key={p.key} className={styles.relatedCard} data-reveal="fade">
      <Link className={styles.relatedPhoto+" "+homeStyles.photoBackdrop} data-photo-tone={p.key.startsWith("item-") ? index : undefined} href={productPath(p.slug)} tabIndex={-1} aria-hidden="true"><CatalogPhoto product={p} sizes={relatedPhotoSizes}/></Link>
      <span className={styles.collectionBadge}>{collections.find(c=>c.slug===p.primary)?.name || "Speisekarte"}</span>
      <h3><Link href={productPath(p.slug)}>{p.name}</Link></h3>
      <div className={styles.relatedAction}><strong>{p.fromPrice ? "ab " : ""}{money(p.priceCents)}</strong>
        <Link className={"primary "+styles.relatedButton} href={productPath(p.slug)}>Ansehen <span className="ctaArrow" aria-hidden="true">→</span></Link></div>
    </article>)}</div>
    <svg className={styles.relatedWave} viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 30Q100 0 200 30T400 30T600 30T800 30T1000 30T1200 30V60H0Z"/></svg>
  </section>;
}
