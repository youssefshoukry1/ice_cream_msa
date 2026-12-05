import Link from "next/link";
import styles from "./BrandLogo.module.css";

export default function BrandLogo({footer = false}) {
  return (
    <Link className={`${styles.link} ${footer ? styles.footer : styles.navbar}`} href="/" aria-label="EisTaxi Bonn – Startseite">
      <span className={styles.badge} aria-hidden="true" />
    </Link>
  );
}
