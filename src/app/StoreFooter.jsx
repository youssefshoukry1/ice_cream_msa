import Link from "next/link";
import BrandLogo from "./BrandLogo";
import {legalNavigation} from "../lib/legal-navigation.mjs";
import {siteUrl} from "../lib/site-config.mjs";
import {brandEmail} from "../lib/storefront-brand.mjs";
import styles from "./StoreFooter.module.css";

export default function StoreFooter({currentPage}) {
  return (
    <footer>
      <div className="content">
        <div className={styles.columns}>
          <div className={styles.brand}>
            <BrandLogo footer />
            <p>Menüvorschau · Testbestellungen</p>
          </div>
          <section aria-labelledby="footer-contact">
            <h2 id="footer-contact" className={styles.heading}>Kontakt</h2>
            <a className={styles.email} href={`mailto:${brandEmail}`}>{brandEmail}</a>
            {siteUrl && <p className={styles.domain}>{siteUrl.hostname}</p>}
          </section>
          <nav className={styles.help} aria-labelledby="footer-help">
            <h2 id="footer-help" className={styles.heading}>Hilfe</h2>
            <ul className={styles.links}>
              <li><Link href="/menue">Speisekarte</Link></li>
              <li><Link href="/ueber-uns" aria-current={currentPage === "ueber-uns" ? "page" : undefined}>Über EisTaxi Bonn</Link></li>
              <li><Link href="/versand" aria-current={currentPage === "versand" ? "page" : undefined}>Lieferung &amp; Zahlung</Link></li>
            </ul>
          </nav>
        </div>
        <nav className={styles.legal} aria-label="Rechtliche Informationen">
          <ul className={styles.links}>
            {legalNavigation.map(({slug, title}) => (
              <li key={slug}><Link href={`/${slug}`} aria-current={currentPage === slug ? "page" : undefined}>{title}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
