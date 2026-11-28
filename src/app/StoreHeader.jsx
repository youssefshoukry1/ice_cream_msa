"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {menuCartQuantity} from "../lib/menu-cart.mjs";
import BagIcon from "./BagIcon";
import BrandLogo from "./BrandLogo";
import {useStoreCart} from "./StoreCart";
import styles from "./StoreHeader.module.css";

export default function StoreHeader() {
  const pathname = usePathname();
  const {items, open, openCart} = useStoreCart();
  const menuLocation = pathname === "/menue" ? "page" :
    pathname.startsWith("/menue/") ? "location" : undefined;
  const count = menuCartQuantity(items);
  return (
    <header>
      <div className={`navwrap ${styles.wrapper}`}>
        <div className={styles.brand}><BrandLogo /></div>
        <nav className={styles.navigation} aria-label="Hauptnavigation">
          <Link href="/menue" aria-current={menuLocation}>Speisekarte</Link>
          <Link href="/#idee">Unsere Idee</Link>
          <Link href="/#lieferung">Lieferung</Link>
        </nav>
        <button className={styles.cart} type="button" aria-haspopup="dialog" aria-expanded={open} aria-controls="store-cart"
          onClick={event => openCart(event.currentTarget)}
          aria-label={`Warenkorb, ${count} Artikel`}>
          <BagIcon size={24} />
          {count > 0 && <span className={styles.count} aria-hidden="true">{count > 99 ? "99+" : count}</span>}
        </button>
      </div>
    </header>
  );
}
