"use client";

import {useEffect, useState} from "react";
import {creamBonus, flavorCount, previewAvailable, resolveSelection} from "../../lib/menu-config.mjs";
import {useStoreCart} from "../StoreCart";

const money = cents => (cents / 100).toLocaleString("de-DE", {style: "currency", currency: "EUR"});

function Choose({label,value,onChange,children}) {
  return <label>{label}<select value={value} onChange={e=>onChange(e.target.value)}>{children}</select></label>;
}
export function ProductOptions({products}) {
  const [p] = products;
  const {addItem} = useStoreCart();
  const add = (selection, trigger) => addItem(selection, products, trigger);
  const [variant,setVariant]=useState(p.variants?.[0]?._key || "");
  const [option,setOption]=useState("");
  const [flavors,setFlavors]=useState([]);
  const [extras,setExtras]=useState({});
  const [noCream,setNoCream]=useState(false);
  const availableFlavors=p.key.startsWith("item-") ? (p.portionFlavors?.length ? p.portionFlavors : p.scoopFlavors ?? []).map(name=>({name,key:name})) : products.filter(f=>f.primary==="eissorten" && previewAvailable(f));
  const portion=p.variants?.find(v=>v._key===variant);
  const chosen=Array.from({length:flavorCount(p,portion,option)},(_,i)=>flavors[i] || availableFlavors[0]?.key || "");
  const selection={product:p.key,variant,option,noCream,flavors:chosen,extras:Object.entries(extras)
    .filter(([,v])=>v).sort().map(([group,v])=>({group,variant:v}))};
  const price=resolveSelection(products,selection);
  const scoop=products.find(item=>item.key==="extras-01");
  return <>
    {portion && <Choose label="Portion wählen" value={variant} onChange={setVariant}>{p.variants.map(v=><option key={v._key} value={v._key}>{v.label} · {money(v.priceCents)}</option>)}</Choose>}
    {p.options?.length>0 && <Choose label="Zubereitung" value={option} onChange={setOption}><option value="">Standard</option>{p.options.map(v=><option key={v._key} value={v._key}>{v.label} (+{money(v.priceCents)})</option>)}</Choose>}
    {chosen.map((v,i)=><Choose key={i} label={"Sorte · Kugel "+(i+1)} value={v} onChange={value=>setFlavors(chosen.map((f,j)=>i===j?value:f))}>{availableFlavors.map(f=><option key={f.key} value={f.key}>{f.name}</option>)}</Choose>)}
    {creamBonus(p) && <label><input type="checkbox" checked={noCream} onChange={e=>setNoCream(e.target.checked)}/> Ohne Sahne · eine Kugel zusätzlich</label>}
    {p.extraGroups.map(id=>{const g=products.find(x=>x.key===id);return g && <Choose key={id} label={g.name} value={extras[id]||""} onChange={v=>setExtras({...extras,[id]:v})}><option value="">Keine</option>{g.variants?.map(v=><option key={v._key} value={v._key}>{v.label} (+{money(v.priceCents)})</option>)}</Choose>})}
    {portion ? <button className="primary" disabled={!price} onClick={event => add(selection, event.currentTarget)}>{price?"In den Warenkorb · "+money(price.priceCents):"Derzeit nicht verfügbar"}</button> :
      scoop && previewAvailable(p) && <button className="primary" onClick={event => add({product: scoop.key, variant: scoop.variants[0]._key, flavors: [p.key]}, event.currentTarget)}>Eine Kugel · {money(scoop.variants[0].priceCents)}</button>}
  </>;
}

export function OpenCartOnLoad() {
  const {openCart} = useStoreCart();
  useEffect(() => openCart(null), [openCart]);
  return null;
}
