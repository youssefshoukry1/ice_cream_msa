"use client";
import {useEffect} from "react";
import {menuCartKey} from "../../../lib/menu-cart.mjs";
import {useStoreCart} from "../../StoreCart";

export default function MenuCartReceipt({attempt}) {
  const {clearCart} = useStoreCart();
  useEffect(()=>{
    try {
      const saved=JSON.parse(sessionStorage.getItem("eistaxi-preview-attempt"));
      if (saved?.id===attempt && localStorage.getItem(menuCartKey)===saved.cart) {
        clearCart();
        sessionStorage.removeItem("eistaxi-preview-attempt");
      }
    } catch {}
  },[attempt,clearCart]);
  return null;
}
