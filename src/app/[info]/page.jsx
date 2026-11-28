import Link from "next/link";
import StoreHeader from "../StoreHeader";
import StoreFooter from "../StoreFooter";
import Image from "next/image";
import {notFound} from "next/navigation";
import {legalDraftDate, legalPages} from "../../lib/legal-pages.mjs";
import {brandEmail} from "../../lib/storefront-brand.mjs";
import {aboutDescription, noIndex, publicMetadata} from "../../lib/storefront-seo.mjs";
import styles from "./information.module.css";

const pages = {
  "ueber-uns": {
    title: "Über EisTaxi Bonn",
    lead: "EisTaxi Bonn zeigt dir die Speisekarte und die Idee hinter unserem geplanten Eislieferservice in Bonn.",
    image: true,
    sections: [
      {title: "Nach Geschmack entdecken", paragraphs: ["Ob Pistazienbecher, Spaghettieis oder Milchshake: Auf der Speisekarte findest du die Sorten, Portionsgrößen und Preise. Der Geschmacksfinder hilft dir, eine passende Sorte zu entdecken."]},
      {title: "Eislieferung in Bonn", paragraphs: [`Die Lieferung ist in Vorbereitung. Fragen zur Speisekarte oder zum geplanten Service beantworten wir unter ${brandEmail}.`]},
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
  if (info === "ueber-uns") return publicMetadata({
    title: "Über EisTaxi Bonn | Unser geplanter Eislieferservice",
    description: aboutDescription,
    path: "/ueber-uns",
  });
  return {
    title: `${pages[info]?.title ?? "Informationen"} | EisTaxi Bonn`,
    description: info === "kontakt" ? `Kontakt zu EisTaxi Bonn per E-Mail an ${brandEmail}.` : undefined,
    robots: noIndex,
  };
}

function Text({text}) {
  // Keep visible review placeholders and make known contact/provider links usable.
  return text.split(/(\[[^\]\n]+\]|https?:\/\/[^\s]+|info@eistaxi-bonn\.de)/g).map((part, index) => {
    if (part.startsWith("[") && part.endsWith("]")) return <mark className={styles.placeholder} key={index}>{part}</mark>;
    if (part === brandEmail) return <a key={index} href={`mailto:${part}`}>{part}</a>;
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
    <StoreHeader />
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
        {info === "ueber-uns" && <Link href="/menue">Zur Speisekarte →</Link>}
        </div>
        {page.image && <Image src="/images/eistaxi-social.jpg" alt="EisTaxi Bonn und ein Pistazienbecher"
          width={1200} height={630} sizes="(max-width: 650px) 90vw, 500px"/>}
      </div>
    </main>
    <StoreFooter currentPage={info} />
  </>;
}
