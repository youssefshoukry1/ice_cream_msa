"use client";

import {createContext, useCallback, useContext, useEffect, useRef, useState} from "react";
import {menuCartKey, readMenuCart} from "../lib/menu-cart.mjs";
import {resolveSelection} from "../lib/menu-config.mjs";
import CartDrawer from "./CartDrawer";

const CartContext = createContext(null);

export function useStoreCart() {
  return useContext(CartContext);
}

export default function StoreCart({children}) {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [catalog, setCatalog] = useState(null);
  const [notice, setNotice] = useState("");
  const currentItems = useRef([]);
  const opener = useRef(null);

  useEffect(() => {
    function restore() {
      const saved = readMenuCart();
      currentItems.current = saved;
      setItems(saved);
    }
    function onStorage(event) {
      if (event.key === menuCartKey || event.key === null) restore();
    }
    restore();
    setReady(true);
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const save = useCallback(next => {
    currentItems.current = next;
    setItems(next);
    try {
      if (next.length) localStorage.setItem(menuCartKey, JSON.stringify(next));
      else localStorage.removeItem(menuCartKey);
    } catch {
      // Keep the in-memory cart usable when browser storage is unavailable.
    }
  }, []);

  const clearCart = useCallback(() => save([]), [save]);

  const openCart = useCallback((trigger, products) => {
    opener.current = trigger ?? null;
    setCatalog(products ?? null);
    setNotice("");
    setOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setOpen(false);
    const url = new URL(window.location.href);
    if (url.searchParams.get("cart") === "open") {
      url.searchParams.delete("cart");
      window.history.replaceState(null, "", url);
    }
  }, []);

  const returnFocus = useCallback(() => {
    const trigger = opener.current?.isConnected ? opener.current : document.querySelector('button[aria-controls="store-cart"]');
    trigger?.focus({preventScroll: true});
  }, []);

  function changeQuantity(index, delta) {
    const next = currentItems.current.map((item, i) => i === index
      ? {...item, quantity: Math.min(99, item.quantity + delta)}
      : item);
    save(next.filter(item => item.quantity > 0));
    setNotice("");
  }

  function addItem(selection, products, trigger) {
    if (!ready) return;
    const product = resolveSelection(products, selection);
    if (!product) return;
    const cart = currentItems.current;
    const index = cart.findIndex(item => item.selection.product === selection.product &&
      resolveSelection(products, item.selection)?.name === product.name);
    openCart(trigger, products);
    if (index < 0 && cart.length >= 20) {
      setNotice("Maximal 20 Positionen pro Bestellung.");
      return;
    }
    if (index < 0) save([...cart, {selection, quantity: 1}]);
    else if (cart[index].quantity < 99) changeQuantity(index, 1);
    else {
      setNotice("Maximal 99 Stück pro Position.");
      return;
    }
    setNotice("Zum Warenkorb hinzugefügt.");
  }

  return (
    <CartContext.Provider value={{items, open, openCart, closeCart, addItem, clearCart}}>
      {children}
      <CartDrawer open={open} items={items} catalog={catalog} notice={notice} closeCart={closeCart}
        returnFocus={returnFocus} changeQuantity={changeQuantity} />
    </CartContext.Provider>
  );
}
