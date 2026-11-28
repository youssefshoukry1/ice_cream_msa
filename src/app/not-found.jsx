import Link from "next/link";
import StoreHeader from "./StoreHeader";
import StoreFooter from "./StoreFooter";

export default function NotFound() {
  return <>
    <StoreHeader />
    <main id="inhalt" className="content infoPage">
      <h1>Seite nicht gefunden</h1>
      <p className="infoLead">Diese Seite ist nicht verfügbar. In der Speisekarte findest du die aktuellen Eisbecher, Sorten und Getränke.</p>
      <Link className="primary" href="/menue">Zur Speisekarte</Link>
    </main>
    <StoreFooter />
  </>;
}
