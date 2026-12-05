"use client";

import Link from "next/link";
import {useEffect, useRef, useState} from "react";
import {menuCartQuantity} from "../lib/menu-cart.mjs";
import {menuCatalogKeys, menuRules, resolveSelection} from "../lib/menu-config.mjs";
import BagIcon from "./BagIcon";
import styles from "./CartDrawer.module.css";

const euro = new Intl.NumberFormat("de-DE", {style: "currency", currency: "EUR"});
const money = cents => euro.format(cents / 100);
const errors = {
  MINIMUM_NOT_MET: "Der Mindestbestellwert beträgt 14,00 €.",
  OUTSIDE_DELIVERY_AREA: "Verwende für die Testbestellung die Postleitzahl 22846.",
  INVALID_ADDRESS: "Gib bitte eine fünfstellige Postleitzahl ein.",
  QUOTE_CHANGED: "Der Preis hat sich geändert. Berechne die Lieferung erneut.",
  PRODUCT_UNAVAILABLE: "Eine Auswahl ist nicht mehr verfügbar. Prüfe deinen Warenkorb.",
  PREVIEW_UNAVAILABLE: "Die Lieferprüfung ist für diese Menüvorschau noch nicht aktiviert.",
  CHECKOUT_NOT_CONFIGURED: "Die Testzahlung ist noch nicht eingerichtet.",
  CHECKOUT_PAUSED: "Die Testzahlung ist derzeit pausiert.",
  INVALID_ORIGIN: "Die Testzahlung ist für diese Adresse noch nicht eingerichtet.",
};

export default function CartDrawer({open, items, catalog, notice, closeCart, returnFocus, changeQuantity}) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const postalInput = useRef(null);
  const attempt = useRef(null);
  const requestInProgress = useRef(false);
  const [lookup, setLookup] = useState(null);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogRetry, setCatalogRetry] = useState(0);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const [postalCode, setPostalCode] = useState("22846");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const hasItems = items.length > 0;
  const seededKeys = new Set(catalog?.map(product => product.key));
  const loadedKeys = new Set(lookup?.keys);
  const missingKeys = menuCatalogKeys(items).filter(key => !seededKeys.has(key) && !loadedKeys.has(key));
  const needsLookup = missingKeys.length > 0;
  const lookupBody = JSON.stringify({keys: missingKeys});
  const products = needsLookup ? null : [
    ...(catalog ?? []),
    ...(lookup?.products.filter(product => !seededKeys.has(product.key)) ?? []),
  ];

  useEffect(() => {
    if (!open) return;
    const panel = dialog.current;
    const previousOverflow = document.body.style.overflow;
    panel.showModal();
    document.body.style.overflow = "hidden";
    heading.current.focus({preventScroll: true});
    return () => {
      panel.close();
      document.body.style.overflow = previousOverflow;
      returnFocus();
    };
  }, [open, returnFocus]);

  useEffect(() => {
    if (!open) {
      setLookup(null);
      setCatalogError(false);
      return;
    }
    if (!needsLookup) return;
    const controller = new AbortController();
    setCatalogError(false);
    fetch("/api/cart/catalog", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: lookupBody,
      signal: controller.signal,
    })
      .then(async response => {
        if (!response.ok) throw new Error("Catalog unavailable");
        const data = await response.json();
        if (!controller.signal.aborted) {
          setLookup(previous => ({
            keys: [...(previous?.keys ?? []), ...JSON.parse(lookupBody).keys],
            products: [...(previous?.products ?? []), ...data.products],
          }));
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalogError(true);
      });
    return () => controller.abort();
  }, [open, needsLookup, lookupBody, catalogRetry]);

  const lines = products ? items.map(item => ({
    ...item,
    source: products.find(product => product.key === item.selection.product),
    resolved: resolveSelection(products, item.selection),
  })) : [];
  const missingItems = lines.some(line => !line.resolved);
  const subtotal = lines.reduce((total, line) => total + (line.resolved?.priceCents ?? 0) * line.quantity, 0);
  const count = menuCartQuantity(items);
  const input = {catalog: "eistaxi-preview", items, country: "DE", postalCode};
  const signature = JSON.stringify(input);
  const quote = result?.signature === signature ? result.quote : null;
  const message = error?.signature === signature ? error.message : "";

  function updateQuantity(index, delta) {
    if (items[index].quantity + delta <= 0) heading.current.focus({preventScroll: true});
    changeQuantity(index, delta);
  }

  useEffect(() => {
    if (deliveryOpen) postalInput.current?.focus();
  }, [deliveryOpen]);

  async function submit(event) {
    event.preventDefault();
    if (requestInProgress.current || missingItems || !hasItems) return;
    if (!/^\d{5}$/.test(postalCode)) {
      setError({signature, message: errors.INVALID_ADDRESS});
      postalInput.current?.focus();
      return;
    }
    requestInProgress.current = true;
    setBusy(true);
    setError(null);
    try {
      if (attempt.current?.signature !== signature) {
        attempt.current = {signature, id: crypto.randomUUID()};
      }
      const response = await fetch(quote ? "/api/checkout/session" : "/api/cart/quote", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(quote ? {...input, attemptId: attempt.current.id, expectedTotalCents: quote.totalCents} : input),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === "QUOTE_CHANGED") {
          setResult(null);
          attempt.current = null;
        }
        throw new Error(errors[data.error] ?? "Der Vorgang ist fehlgeschlagen. Bitte versuche es erneut.");
      }
      if (quote) {
        try {
          sessionStorage.setItem("eistaxi-preview-attempt", JSON.stringify({id: attempt.current.id, cart: JSON.stringify(items)}));
        } catch {}
        window.location.assign(data.url);
      } else {
        setResult({signature, quote: data});
      }
    } catch (failure) {
      setError({signature, message: failure.message});
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  return (
    <dialog id="store-cart" className={styles.drawer} ref={dialog} aria-labelledby="store-cart-title"
      onCancel={event => {event.preventDefault(); closeCart();}}
      onClick={event => {if (event.target === event.currentTarget) closeCart();}}>
      <div className={styles.panel}>
        <div className={styles.top}>
          <div className={styles.title}>
            <BagIcon size={24} />
            <h2 id="store-cart-title" ref={heading} tabIndex={-1}>Warenkorb</h2>
            {count > 0 && <span className={styles.count} aria-label={`${count} Artikel`}>{count}</span>}
          </div>
          <button className={styles.close} type="button" aria-label="Warenkorb schließen" onClick={closeCart}>×</button>
        </div>
        {notice && <p className={styles.notice} role="status">{notice}</p>}
        <div className={styles.items}>
          {!hasItems && <div className={styles.empty}>
            <BagIcon size={40} />
            <p>Dein Warenkorb ist leer.</p>
            <Link className="primary" href="/menue" onClick={closeCart}>Zur Speisekarte</Link>
          </div>}
          {hasItems && !products && (catalogError
            ? <div role="status"><p>Der Warenkorb konnte nicht geladen werden.</p>
              <button className={styles.textButton} type="button" onClick={() => setCatalogRetry(value => value + 1)}>Erneut laden</button>
            </div>
            : <p role="status">Warenkorb wird geladen …</p>)}
          {lines.length > 0 && (
            <ul className={styles.list}>
              {lines.map(({selection, quantity, source, resolved}, index) => {
                const [name, ...choices] = resolved?.name.split(" · ") ?? [source?.name ?? "Auswahl nicht verfügbar"];
                return (
                  <li className={styles.item} key={JSON.stringify(selection)}>
                    {source?.image ? <img className={styles.photo} src={`${source.image}?w=160&auto=format`} alt="" width={64} height={64} loading="lazy" />
                      : <div className={styles.photo} aria-hidden="true"><BagIcon /></div>}
                    <div className={styles.itemCopy}>
                      <div className={styles.itemTop}>
                        <strong>{name}</strong>
                        {resolved && <strong>{money(resolved.priceCents * quantity)}</strong>}
                      </div>
                      {choices.length > 0 && <p>{choices.join(" · ")}</p>}
                      {!resolved && <p className={styles.error}>Diese Auswahl ist derzeit nicht verfügbar.</p>}
                      <div className={styles.itemActions}>
                        <div className={styles.stepper}>
                          <button type="button" disabled={busy || !resolved} aria-label={`Menge verringern: ${name}`}
                            onClick={() => updateQuantity(index, -1)}>−</button>
                          <span aria-live="polite">{quantity}</span>
                          <button type="button" disabled={busy || !resolved || quantity >= 99} aria-label={`Menge erhöhen: ${name}`}
                            onClick={() => updateQuantity(index, 1)}>+</button>
                        </div>
                        <button className={styles.textButton} type="button" disabled={busy}
                          aria-label={`Entfernen: ${name}`} onClick={() => updateQuantity(index, -quantity)}>Entfernen</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {hasItems && products && (
          <div className={styles.summary}>
            <div className={styles.amount}><span>Zwischensumme</span><strong>{money(quote?.subtotalCents ?? subtotal)}</strong></div>
            {deliveryOpen ? (
              <form className={styles.delivery} onSubmit={submit}>
                <label htmlFor="store-cart-postal">Test-Postleitzahl</label>
                <input id="store-cart-postal" ref={postalInput} value={postalCode} onChange={event => setPostalCode(event.target.value)}
                  inputMode="numeric" autoComplete="postal-code" maxLength={5} disabled={busy} />
                {quote && <>
                  <div className={styles.amount}><span>Liefergebühr</span><span>{money(quote.shippingCents)}</span></div>
                  <div className={styles.total}><strong>Gesamtsumme</strong><strong>{money(quote.totalCents)}</strong></div>
                </>}
                {message && <p className={styles.error} role="status">{message}</p>}
                <button className={`primary ${styles.action}`} type="submit" disabled={busy || missingItems}>
                  {busy ? "Bitte warten …" : quote ? "Weiter zu Stripe (Test)" : "Lieferung berechnen"}
                </button>
              </form>
            ) : (
              <button className={`primary ${styles.action}`} type="button" disabled={missingItems}
                onClick={() => setDeliveryOpen(true)}>Lieferung prüfen</button>
            )}
            <p className={styles.rules}>Mindestbestellwert {money(menuRules.minimumSubtotalCents)} · Liefergebühr {money(menuRules.shippingCents)}</p>
            <div className={styles.secondaryActions}>
              <button type="button" className={styles.textButton} onClick={closeCart}>Weiter einkaufen</button>
              <Link href="/versand" onClick={closeCart}>Lieferung &amp; Zahlung</Link>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
