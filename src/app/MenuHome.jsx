"use client";

import Link from "next/link";
import StoreHeader from "./StoreHeader";
import {TasteFinder,OrderFaq} from "./StoreSections";
import {lazy, Suspense, useCallback, useEffect, useRef, useState} from "react";
import {useScrollReveals} from "./useScrollReveals";
import CatalogPhoto, {splitPhotoSizes} from "./CatalogPhoto";
import ScoopHeadline from "./ScoopHeadline";
import {previewAvailable} from "../lib/menu-config.mjs";
import {prepareHeroSlide} from "../lib/hero-content.mjs";
import {bonnContent, originalContent} from "../lib/storefront-content.mjs";
import {productPath} from "../lib/menu-paths.mjs";
import styles from "./MenuHome.module.css";

const heroInterval = 4000;
const HeroHover = lazy(() => import("./HeroHover"));
const homepageCardSizes = "(max-width: 335px) calc(100vw - 40px), (max-width: 860px) calc(46vw - 8px), min(314px, 22vw)";
const featurePhotoSizes = "(max-width: 700px) calc(100vw - clamp(40px, 8vw, 128px)), min(672px, 46vw)";
const heroPhotoSizes = "(max-width: 650px) min(70.77vw, calc(76.92vw - 30.77px)), (max-width: 860px) 44vw, min(541px, 37vw)";
const singleLineHeadlines = new Set(["PISTAZIENBECHER.", "SPAGHETTI EIS.", "SALTED CARAMEL.", "SCHOKOLADENBECHER."]);
const euro = new Intl.NumberFormat("de-DE", {style:"currency", currency:"EUR"});
const detail = product => product ? productPath(product.slug) : "/menue";

export default function MenuHome({products, footer}) {
  const bonn = products.some(p => p.key.startsWith("item-"));
  const {deliveryFeatureKey, heroKeys, homepagePicks: picks, strawberryKey, guideKey} = bonn ? bonnContent : originalContent;
  const heroSection = useRef(null);
  const firstHeroImage = useRef(null);
  const friendsSection = useRef(null);
  useScrollReveals(friendsSection);
  const [carousel, setCarousel] = useState({index: 0, target: null, direction: null, pendingDirection: null});
  const [photoStatus, setPhotoStatus] = useState(() => new Map());
  const [preloadedPhoto, setPreloadedPhoto] = useState(null);
  const [showHover, setShowHover] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [filter, setFilter] = useState("Alle");
  const byKey = new Map(products.filter(p => p.image && p.slug && previewAvailable(p)).map(p => [p.key,p]));
  const slides = heroKeys.map(key => byKey.get(key)).filter(Boolean).map(prepareHeroSlide);
  const slideCount = slides.length;
  const slide = slideCount ? carousel.index % slideCount : 0;
  const hero = slides[slide];
  const firstHeroImageUrl = slides[0]?.image;
  const hasHero = Boolean(hero);
  const heroReady = photoStatus.has(hero?.image);
  const targetPhoto = slides[carousel.target]?.image;
  const targetReady = photoStatus.has(targetPhoto);
  const nextPhoto = slideCount > 1 ? slides[(slide + 1) % slideCount].image : null;
  const sundae = products.find(p => p.key === strawberryKey && p.image && p.slug);
  const guide = byKey.get(guideKey);
  const deliveryFeature = byKey.get(deliveryFeatureKey);

  const changeSlide = useCallback(step => {
    setCarousel(current => {
      const target = ((current.target ?? current.index) + step + slideCount) % slideCount;
      return {...current, target, pendingDirection: step > 0 ? "next" : "previous"};
    });
  }, [slideCount]);

  const updatePhotoStatus = useCallback((image, loaded) => {
    setPhotoStatus(current => current.get(image) === loaded
      ? current : new Map(current).set(image, loaded));
  }, []);

  useEffect(() => {
    const image = firstHeroImage.current;
    if (!firstHeroImageUrl || !image?.currentSrc || !image.complete) return;

    // The initial server-rendered image can finish before React receives its load event.
    let active = true;
    const loaded = image.naturalWidth > 0;
    const ready = loaded ? image.decode().catch(() => {}) : Promise.resolve();
    ready.then(() => {
      if (active) updatePhotoStatus(firstHeroImageUrl, loaded);
    });
    return () => {active = false;};
  }, [firstHeroImageUrl, updatePhotoStatus]);

  useEffect(() => {
    if (!targetReady) return;
    setCarousel(current => current.target === carousel.target
      ? {...current, index: current.target, target: null, direction: current.pendingDirection} : current);
  }, [carousel.target, targetReady]);

  useEffect(() => {
    if (!nextPhoto || !heroReady || !motionAllowed || paused) return;

    let timer;
    function preloadNext() {
      timer = window.setTimeout(() => setPreloadedPhoto(nextPhoto), 800);
    }

    if (document.readyState === "complete") preloadNext();
    else window.addEventListener("load", preloadNext, {once: true});
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", preloadNext);
    };
  }, [heroReady, motionAllowed, nextPhoto, paused]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setMotionAllowed(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (slideCount < 2 || !heroReady || carousel.target !== null ||
        !motionAllowed || paused || hovered || focusWithin) return;
    const timer = window.setTimeout(() => changeSlide(1), heroInterval);
    return () => window.clearTimeout(timer);
  }, [carousel.target, changeSlide, focusWithin, heroReady, hovered, motionAllowed, paused, slide, slideCount]);

  useEffect(() => {
    if (showHover || !heroSection.current) return;
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    function activate(event) {
      if (event.pointerType === "mouse" && heroSection.current &&
          event.clientY < heroSection.current.getBoundingClientRect().bottom &&
          !document.querySelector("dialog[open]")) setShowHover(true);
    }
    function update() {
      document.removeEventListener("pointermove", activate);
      if (preference.matches) document.addEventListener("pointermove", activate, {passive: true});
    }
    update();
    preference.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      document.removeEventListener("pointermove", activate);
    };
  }, [showHover, hasHero]);

  return <>
    <StoreHeader />
    {hero && showHover && <Suspense fallback={null}>
      <HeroHover pineapple={bonn}/>
    </Suspense>}
    <main id="inhalt">
      {hero && <section ref={heroSection} className={`hero ${styles.carousel}`} aria-label="Eislieferservice Bonn" data-slide-direction={carousel.direction}
        onPointerEnter={event => {if (event.pointerType === "mouse") setHovered(true);}}
        onPointerLeave={event => {if (event.pointerType === "mouse") setHovered(false);}}
        onFocus={() => setFocusWithin(true)}
        onBlur={event => {if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);}}>
        <div className="intro"><div className="eyebrow"><span className="dash"/> Eislieferservice Bonn</div>
          <h1 className={`${styles.headline} ${styles.heroText}`} aria-label={hero.title}>
            {slides.map(product => {
              const titleKey = product.title.toUpperCase();
              const singleLine = singleLineHeadlines.has(titleKey);
              const text = singleLine ? product.title : product.title.replace(/(\p{L})(becher)(?=[.!?…]$)/iu, "$1\u00ad$2");
              const headlineClass = titleKey === "SCHOKOLADENBECHER." ? styles.longSingleLineHeadline :
                singleLine ? styles.singleLineHeadline : text !== product.title ? styles.compoundHeadline : undefined;
              return <span key={product.key} className={headlineClass}
                aria-hidden={product !== hero}>{text}</span>;
            })}
          </h1>
          <p className={styles.heroText}>
            {slides.map(product => <span key={product.key} aria-hidden={product !== hero}>{product.description}</span>)}
          </p>
          <Link className="primary" href={detail(hero)}>{bonn ? "Produkt entdecken" : "Becher entdecken"} <span className="ctaArrow" aria-hidden="true">→</span></Link></div>
        <div className={"heroart "+styles.art}>
          {slides.map((product, index) => {
            const status = photoStatus.get(product.image);
            const shouldLoad = index === 0 || index === slide || index === carousel.target ||
              product.image === preloadedPhoto || status === true;
            return <div className={styles.heroPhoto} key={product.key} aria-hidden={product !== hero}
              data-hero-product={bonn ? product.key : undefined}>
              {shouldLoad && status !== false && <CatalogPhoto product={product} sizes={heroPhotoSizes}
                ref={index === 0 ? firstHeroImage : undefined}
                priority={index === 0 || index === carousel.target ? "high" : "low"}
                onLoad={async event => {
                  await event.currentTarget.decode().catch(() => {});
                  updatePhotoStatus(product.image, true);
                }}
                onError={() => updatePhotoStatus(product.image, false)}
              />}
            </div>;
          })}
          {slideCount > 1 && <div className="photocontrol"><span>{slide + 1} / {slideCount}</span>
            {motionAllowed && <button type="button" className={styles.rotationToggle}
              aria-label={paused ? "Automatischen Wechsel fortsetzen" : "Automatischen Wechsel pausieren"}
              onClick={() => setPaused(value => !value)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                {paused ? <path d="M5 3.5 13 8l-8 4.5z" /> : <path d="M4.5 3.5h2.25v9H4.5zm4.75 0h2.25v9H9.25z" />}
              </svg>
            </button>}
            <button aria-label="Vorheriger Becher" onClick={()=>changeSlide(-1)}>←</button>
            <button aria-label="Nächster Becher" onClick={()=>changeSlide(1)}>→</button></div>}</div>
      </section>}
      <a className="delivery" href="#lieferung">{bonn ? "Testlieferung" : "Geplante Lieferung in Bonn"} · Mindestbestellwert 14,00 € · Liefergebühr 2,00 €</a>
      <section className="catalog content" id="sorten">
        <div className="cathead"><h2>Unsere Eiswelt.</h2><div className="filters" aria-label="Auswahl filtern">
          {["Alle",...picks.filter(([key])=>byKey.has(key)).map(([,label])=>label)].map(label=><button key={label} aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label}</button>)}</div></div>
        <div className="grid">{picks.filter(([,tag])=>filter==="Alle"||filter===tag).map(([key])=>{
          const p = byKey.get(key);
          if (!p) return null;
          const prices = p.variants?.map(v=>v.priceCents) ?? [];
          return <article className={styles.productCard} key={key}>
            <Link className={"pack "+styles.pack+" "+styles.productPhotoMotion+" "+styles.photoBackdrop} href={detail(p)}
              data-photo-tone={bonn ? picks.findIndex(([pickKey]) => pickKey === key) : undefined}>
              <CatalogPhoto product={p} sizes={homepageCardSizes}/>
            </Link>
            <h3><Link href={detail(p)}>{p.name}</Link></h3><div className="buy">
              {prices.length>0 && <strong>{prices.length>1?"ab ":""}{euro.format(Math.min(...prices)/100)}</strong>}
              <Link className={"primary "+styles.portion} href={detail(p)}>Jetzt auswählen <span className="ctaArrow" aria-hidden="true">→</span></Link></div></article>;
        })}</div><Link className="sectionLink" href="/menue">Zur Speisekarte →</Link>
      </section>
      <div className={styles.meltingEdge} aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" focusable="false">
          <path d="M0 0H1440V18C1405 18 1400 55 1360 55C1320 55 1325 15 1280 15C1235 15 1240 72 1190 72C1140 72 1145 22 1100 22C1055 22 1055 47 1010 47C965 47 970 12 925 12C880 12 890 78 835 78C780 78 790 20 740 20C690 20 695 52 650 52C605 52 610 14 565 14C520 14 525 68 475 68C425 68 430 24 380 24C330 24 335 48 290 48C245 48 250 12 205 12C160 12 165 74 110 74C55 74 65 20 0 20Z"/>
        </svg>
      </div>
      <section id="idee" className={"idea "+styles.biscuitSection}><div className="content ideaInner"><div className="eyebrow">Unsere Idee</div>
        <h2>Ein Klassiker zum Genießen.</h2><p>Vanilleeis, fruchtige Erdbeersauce und weiße Raspelschokolade – ein echter Klassiker.
          {" "}<Link className="sectionLink" href={detail(guide)}>Spaghettieis entdecken →</Link></p></div></section>
      <TasteFinder products={products}/>
      {sundae && <section id="erdbeerpause" className={"content strawberryFeature "+styles.berrySection} aria-labelledby="erdbeer-title">
        <div className="strawberryPanel">
          <img className="campaignPhoto" src={bonn ? "/images/bonn-erdbeerpause-1254.webp" : "/images/erdbeerpause-eis-taxi.webp"}
            srcSet={bonn
              ? "/images/bonn-erdbeerpause-480.webp 480w, /images/bonn-erdbeerpause-768.webp 768w, /images/bonn-erdbeerpause-1254.webp 1254w"
              : "/images/erdbeerpause-eis-taxi-480.webp 480w, /images/erdbeerpause-eis-taxi-768.webp 768w, /images/erdbeerpause-eis-taxi.webp 1254w"}
            sizes={featurePhotoSizes} alt="Eine Frau genießt einen Erdbeerbecher auf einer sonnigen Terrasse." width={1254} height={1254} loading="lazy"/>
          <div className="campaignCopy">
            <ScoopHeadline/>
            <p>{bonn ? "Gemischtes Eis, frische Erdbeeren, Sauce und Sahne." : "Vanilleeis, frische Erdbeeren, Sahne und hausgemachte Erdbeersauce."}</p>
            {!previewAvailable(sundae) && <p>Nur in der Erdbeersaison erhältlich.</p>}
            <Link className="primary" href={detail(sundae)}>Erdbeerbecher entdecken <span className="ctaArrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>}
      <section id="lieferung" className={"content "+styles.split+" "+styles.waveSection+" "+styles.matchaWave}><div><h2>Eislieferung in Bonn.</h2>
        <p>Unser Eislieferservice in Bonn ist in Vorbereitung. In der Speisekarte kannst du schon jetzt Eisbecher, Spaghettieis und Getränke entdecken.</p>
        <Link className="primary" href={bonn ? detail(deliveryFeature) : deliveryFeature ? "/menue/getraenke" : "/menue"}>
          {deliveryFeature ? (bonn ? "Atom Waffel entdecken" : "Getränke entdecken") : "Zur Speisekarte"} <span className="ctaArrow" aria-hidden="true">→</span>
        </Link></div>
        {deliveryFeature && (bonn
          ? <div className={styles.deliveryPhoto}>
            <CatalogPhoto product={deliveryFeature} sizes="(max-width: 500px) 90vw, 390px"/>
          </div>
          : <CatalogPhoto product={deliveryFeature} sizes={splitPhotoSizes}/>)}
      </section>
      <div className={styles.friendsSection}>
      <section ref={friendsSection} id="lieblingsmomente"
        className={"content "+styles.friends} aria-labelledby="friends-title">
        <div className={styles.friendsCopy} data-reveal="fade">
          <h2 id="friends-title">Gemeinsam.<br/>Eis genießen.</h2>
          <p>Ob mit Freunden oder Familie – für jeden ist ein Lieblingsbecher dabei.</p>
          <Link className="primary" href="/menue">Eisbecher entdecken <span className="ctaArrow" aria-hidden="true">→</span></Link>
        </div>
        <img className={styles.friendsPhoto} data-reveal="photo"
          src={bonn ? "/images/bonn-lieblingsmomente-menu-1254.webp" : "/images/eis-taxi-friends-v4.webp"}
          srcSet={bonn
            ? "/images/bonn-lieblingsmomente-menu-480.webp 480w, /images/bonn-lieblingsmomente-menu-768.webp 768w, /images/bonn-lieblingsmomente-menu-1254.webp 1254w"
            : "/images/eis-taxi-friends-v4-480.webp 480w, /images/eis-taxi-friends-v4-768.webp 768w, /images/eis-taxi-friends-v4.webp 1254w"}
          sizes={featurePhotoSizes}
          alt={bonn
            ? "Drei Freunde genießen Spaghettieis, Eisschokolade und einen Erdbeerbecher am Cafétisch im Freien."
            : "Eine Frau und zwei M?nner genießen Cookies-Becher, Eisschokolade und Früchtebecher an einem kleinen Cafétisch im Freien."}
          width={1254} height={1254} loading="lazy"/>
      </section>
      </div>
      <OrderFaq/>
    </main>
    {footer}
  </>;
}
