import Link from "next/link";
import Image from "next/image";
import {notFound} from "next/navigation";
import {legalDraftDate, legalPages} from "../../lib/legal-pages.mjs";
import {legalNavigation} from "../../lib/legal-navigation.mjs";
import styles from "./information.module.css";

const pages = {
  "ueber-uns": {
    title: "Unsere Idee",
    lead: "Vier Sorten, vier Geschmacksrichtungen. Bei Löffelwerk beginnt die Auswahl mit dem, worauf du gerade Lust hast.",
    image: true,
    sections: [
      {title: "Nach Geschmack entdecken", paragraphs: ["Nussig, fruchtig oder klassisch? Mit den Filtern findest du passende Becher. In der Sortenübersicht siehst du Füllmenge, Becherpreis und Preis pro Liter auf einen Blick."]},
      {title: "Über Löffelwerk", paragraphs: ["Löffelwerk ist der Markenentwurf für diesen Eis-Shop. Die Geschichte der Manufaktur und Einblicke in die Herstellung folgen mit der Vorstellung der Marke."]},
    ],
  },
  kontakt: {
    title: "Kontakt",
    lead: "EisTaxi Bonn · Inhaber Muzo Saliji",
    sections: [
      {title: "So erreichen Sie uns", paragraphs: ["E-Mail: info@eistaxi-bonn.de", "Telefon: [TELEFONNUMMER]", "Geschäftsanschrift: [GESCHÄFTSANSCHRIFT]"]},
      {title: "Derzeit nur Testbetrieb", paragraphs: ["Echte Bestellungen und produktive Zahlungen sind nicht freigegeben. Die Lieferbedingungen für Bonn sind noch zur Prüfung vorgeschlagen."]},
    ],
  },
  ...legalPages,
};

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(pages).map(info => ({info}));
}
export async function generateMetadata({params}) {
  const {info} = await params;
  return {
    title: `${pages[info]?.title ?? "Informationen"} · EisTaxi Bonn`,
    robots: {index: false, follow: false},
  };
}

function Text({text}) {
  // Keep visible review placeholders and make known contact/provider links usable.
  return text.split(/(\[[^\]\n]+\]|https?:\/\/[^\s]+|info@eistaxi-bonn\.de)/g).map((part, index) => {
    if (part.startsWith("[") && part.endsWith("]")) return <mark className={styles.placeholder} key={index}>{part}</mark>;
    if (part === "info@eistaxi-bonn.de") return <a key={index} href={`mailto:${part}`}>{part}</a>;
    if (/^https?:\/\//.test(part)) return <a key={index} href={part}>{part}</a>;
    return part;
  });
}

export default async function InformationPage({params}) {
  const {info} = await params;
  const page = pages[info];
  if (!page) notFound();
  const draft = info in legalPages || info === "kontakt";
  return <>
    <header><div className="navwrap">
      <Link className="logo" href="/">EisTaxi Bonn<span>.</span></Link>
      <Link href="/menue">Zur Speisekarte →</Link>
    </div></header>
    <main id="inhalt" className={`content infoPage ${styles.page}`}>
      <Link href="/" className="backLink">← Startseite</Link>
      <h1>{info === "datenschutz" ? <>Datenschutz<wbr/>erklärung</> : info === "lebensmittelinformationen" ? <>Lebensmittel<wbr/>informationen</> : page.title}</h1>
      {draft && <aside className={styles.notice} aria-label="Entwurfsstatus">
        <strong>Entwurf zur internen Prüfung · Stand {legalDraftDate}</strong>
        <p>Offene Angaben sind markiert. Betriebsbedingungen für Bonn sind Vorschläge und noch nicht freigegeben. Keine Freigabe für Veröffentlichung, echte Bestellungen oder produktive Zahlungen.</p>
      </aside>}
      <p className="infoLead">{page.lead}</p>
      <nav className={styles.contents} aria-label="Auf dieser Seite">
        <strong>Auf dieser Seite</strong>
        <ol>{page.sections.map((section, index) => <li key={section.title}>
          <a href={`#abschnitt-${index + 1}`}>{section.title.replace(/^\d+\. /, "")}</a>
        </li>)}</ol>
      </nav>
      <div className={page.image ? "infoBody illustrated" : "infoBody"}>
        <div>{page.sections.map((section, index) => <section id={`abschnitt-${index + 1}`} key={section.title}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((paragraph, paragraphIndex) => <p className={styles.paragraph} key={paragraphIndex}><Text text={paragraph}/></p>)}
        </section>)}
        {info === "kontakt" && <Link href="/versand">Lieferung und Zahlung →</Link>}
        {info === "agb" && <Link href="/widerruf">Widerruf und Ausnahmen →</Link>}
        </div>
        {page.image && <Image src="/images/pistazie.webp" alt="Pistazieneis im Löffelwerk-Becher" width={500} height={500}/>}
      </div>
    </main>
    <footer><nav className={`content infoFooter ${styles.footer}`} aria-label="Rechtliche Informationen">
      {legalNavigation.map(({slug, title}) => <Link key={slug} href={`/${slug}`} aria-current={info === slug ? "page" : undefined}>{title}</Link>)}
      <Link href="/kontakt" aria-current={info === "kontakt" ? "page" : undefined}>Kontakt</Link>
    </nav></footer>
  </>;
}
