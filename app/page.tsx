"use client";

import { useMemo, useState } from "react";
import { ArrowRight, ShoppingBag, Search, Menu, X, Plus, Minus, Trash2, Check, ChevronDown } from "lucide-react";

type Product = { id: number; name: string; category: string; price: number; description: string; image: string; tag?: string };
const products: Product[] = [
  { id: 1, name: "Orbit Headset Stand", category: "Gaming", price: 24.90, description: "Ein aufgeräumter Platz für dein Headset. Klar, stabil und modern.", image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1000&q=85", tag: "Bestseller" },
  { id: 2, name: "Arc Desk Organizer", category: "Schreibtisch", price: 14.90, description: "Kleine Dinge. Ein schöner Platz. Mehr Ordnung auf dem Schreibtisch.", image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=85" },
  { id: 3, name: "Loop Cable Holder", category: "Gadgets", price: 6.90, description: "Damit Kabel genau dort bleiben, wo du sie brauchst.", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1000&q=85", tag: "Neu" },
  { id: 4, name: "Pixel Controller Dock", category: "Gaming", price: 19.90, description: "Ein stilvoller Platz für deinen Controller.", image: "https://images.unsplash.com/photo-1605901309584-818e25960a8f?auto=format&fit=crop&w=1000&q=85" },
  { id: 5, name: "Pebble Planter", category: "Wohnen", price: 12.90, description: "Ein ruhiger Akzent für Pflanzen und kleine Räume.", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1000&q=85" },
  { id: 6, name: "Flex Fidget", category: "Fidget Toys", price: 8.90, description: "Ein bewegliches kleines Objekt für kreative Pausen.", image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1000&q=85" }
];
const categories = ["Alle", "Gaming", "Fidget Toys", "Gadgets", "Schreibtisch", "Wohnen"];
const categoryDetails: Record<string, { icon: string; subtitle: string }> = {
  "Gaming": { icon: "🎮", subtitle: "Ständer, Docks & Setup-Zubehör" },
  "Fidget Toys": { icon: "🌀", subtitle: "Bewegliche Designs zum Spielen" },
  "Gadgets": { icon: "✨", subtitle: "Clevere kleine Alltagshelfer" },
  "Schreibtisch": { icon: "🖥️", subtitle: "Mehr Ordnung am Arbeitsplatz" },
  "Wohnen": { icon: "🏠", subtitle: "Besondere Stücke für dein Zuhause" }
};

export default function Home() {
  const [cart, setCart] = useState<Record<number, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [category, setCategory] = useState("Alle");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const filtered = useMemo(() => products.filter(p => (category === "Alle" || p.category === category) && (p.name.toLowerCase().includes(query.toLowerCase()) || p.description.toLowerCase().includes(query.toLowerCase()))), [category, query]);
  const count = Object.values(cart).reduce((a,b) => a+b, 0);
  const total = products.reduce((sum,p) => sum + p.price * (cart[p.id] || 0), 0);
  const add = (id:number) => { setCart(c => ({...c, [id]:(c[id]||0)+1})); setNotice("Zum Warenkorb hinzugefügt"); window.setTimeout(() => setNotice(""), 1800); };
  const change = (id:number, delta:number) => setCart(c => { const n=(c[id]||0)+delta; const next={...c}; if(n<=0) delete next[id]; else next[id]=n; return next; });
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const startCheckout = async () => {
    setCheckoutLoading(true);
    setNotice("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: Object.entries(cart).map(([id, quantity]) => ({ id: Number(id), quantity })) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Checkout konnte nicht gestartet werden.");
      if (data.url) window.location.assign(data.url);
      else throw new Error("Keine Checkout-Adresse erhalten.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Checkout momentan nicht verfügbar.");
      setCheckoutLoading(false);
    }
  };

  return <main>
    <div className="announcement">Kleine Ideen. Groß gemacht. <span>Entdecke Printo <ArrowRight size={13}/></span></div>
    <header className="header">
      <a className="logo" href="#"><img src="/printo-logo.svg" alt="Printo – 3D Druck Online Shop"/></a>
      <nav className={mobileOpen ? "nav nav-open" : "nav"}>
        <a href="#shop" onClick={()=>setMobileOpen(false)}>Shop</a><a href="#about" onClick={()=>setMobileOpen(false)}>Über Printo</a><a href="#faq" onClick={()=>setMobileOpen(false)}>FAQ</a>
      </nav>
      <div className="header-actions">
        <label className="searchbox"><Search size={17}/><input aria-label="Produkte suchen" placeholder="Suchen" value={query} onChange={e=>{setQuery(e.target.value);document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}} /></label>
        <button className="icon-btn bag-btn" aria-label="Warenkorb öffnen" onClick={()=>setCartOpen(true)}><ShoppingBag size={20}/>{count>0&&<span className="count">{count}</span>}</button>
        <button className="icon-btn mobile-toggle" aria-label="Menü" onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<X/>:<Menu/>}</button>
      </div>
    </header>

    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="dot"/> 3D-DESIGN FÜR DEINEN ALLTAG</div>
        <h1>Gute Ideen.<br/><em>Schön gedruckt.</em></h1>
        <p>Entdecke clevere Gadgets, besondere Wohnaccessoires und Gaming-Zubehör – mit Liebe zum Detail gefertigt.</p>
        <div className="hero-buttons"><a className="btn-primary" href="#shop">Produkte entdecken <ArrowRight size={17}/></a><a className="text-link" href="#about">Printo kennenlernen</a></div>
        <div className="hero-note"><span className="note-line"/> Durchdacht. Individuell. 3D-gedruckt.</div>
      </div>
      <div className="hero-art"><div className="orange-orb orb-one"/><div className="orange-orb orb-two"/><div className="hero-product"><div className="product-arch"/><div className="product-object"><div className="object-slot"/></div><div className="product-base"/></div><div className="floating-label">DESIGNED BY PRINTO <span>✳</span></div></div>
    </section>

    <section className="trust-strip"><div><strong>01</strong><span>Mit Liebe gestaltet</span></div><div><strong>02</strong><span>Auf Bestellung gefertigt</span></div><div><strong>03</strong><span>Für deinen Alltag gemacht</span></div></section>

    <section className="category-section" aria-label="Produktkategorien">
      <div className="category-heading"><div><div className="eyebrow">FINDE DEINEN STYLE</div><h2>Shop nach <em>Kategorie.</em></h2></div><button className="category-all" onClick={()=>{setCategory("Alle");document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}}>Alle Produkte <ArrowRight size={15}/></button></div>
      <div className="category-grid">{categories.filter(c=>c!=="Alle").map(c=><button className={category===c?"category-card selected":"category-card"} key={c} onClick={()=>{setCategory(c);document.getElementById("shop")?.scrollIntoView({behavior:"smooth"});}}><span className="category-icon">{categoryDetails[c].icon}</span><strong>{c}</strong><small>{categoryDetails[c].subtitle}</small><span className="category-arrow"><ArrowRight size={16}/></span></button>)}</div>
    </section>

    <section className="shop-section" id="shop"><div className="section-top"><div><div className="eyebrow">DER PRINTO SHOP</div><h2>Kleine Dinge.<br/><em>Große Freude.</em></h2></div><p>Finde dein neues Lieblingsstück – von praktischen Helfern bis zu besonderen Designobjekten.</p></div>
      <div className="filters">{categories.map(c=><button key={c} className={category===c?"filter active":"filter"} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      <div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}><div className="product-image"><img src={p.image} alt={p.name}/>{p.tag&&<span className="product-tag">{p.tag}</span>}<button className="quick-add" onClick={()=>add(p.id)} aria-label={p.name+" in den Warenkorb"}><Plus size={19}/></button></div><div className="product-meta"><span>{p.category}</span><span>{p.price.toFixed(2).replace(".",",")} €</span></div><h3>{p.name}</h3><p>{p.description}</p><button className="add-link" onClick={()=>add(p.id)}>In den Warenkorb <ArrowRight size={15}/></button></article>)}</div>
      {filtered.length===0&&<div className="empty-search">Keine Produkte gefunden. Versuch einen anderen Suchbegriff.</div>}
    </section>

    <section className="feature" id="about"><div className="feature-image"><div className="feature-shape"><span>p.</span></div><div className="feature-stamp">MADE WITH<br/>PURPOSE <b>✳</b></div></div><div className="feature-copy"><div className="eyebrow">WILLKOMMEN BEI PRINTO</div><h2>Design, das<br/><em>Freude macht.</em></h2><p>Wir finden: Alltagsgegenstände dürfen mehr sein als praktisch. Printo verbindet klare Formen mit cleveren Ideen und macht daraus Dinge, die du gerne benutzt.</p><a className="text-link" href="#shop">Entdecke unsere Produkte <ArrowRight size={16}/></a></div></section>

    <section className="newsletter" id="faq"><div><div className="eyebrow">BLEIB AUF DEM LAUFENDEN</div><h2>Neue Ideen kommen.<br/><em>Sei dabei.</em></h2></div><p>Hier entsteht Platz für Neuigkeiten, neue Produkte und besondere Aktionen.</p><a className="btn-dark" href="mailto:hallo@printo-shop.com">Kontakt aufnehmen <ArrowRight size={16}/></a></section>
    <footer><div className="footer-main"><a className="logo" href="#">printo<span>.</span></a><p>Gute Ideen. Schön gedruckt.</p><div className="footer-links"><a href="#shop">Shop</a><a href="#about">Über Printo</a><a href="mailto:hallo@printo-shop.com">Kontakt</a><a href="#impressum">Impressum</a><a href="#datenschutz">Datenschutz</a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Printo. Alle Rechte vorbehalten.</span><span>Designed to make everyday better.</span></div><div className="legal-placeholder" id="impressum">Impressum – Platzhalter (wird vor Veröffentlichung ergänzt)</div><div className="legal-placeholder" id="datenschutz">Datenschutz – Platzhalter (wird vor Veröffentlichung ergänzt)</div></footer>

    {notice&&<div className="toast"><Check size={16}/>{notice}</div>}
    {cartOpen&&<div className="overlay" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="cart-head"><div><span className="eyebrow">DEINE AUSWAHL</span><h2>Warenkorb <span>({count})</span></h2></div><button className="icon-btn" onClick={()=>setCartOpen(false)} aria-label="Schließen"><X/></button></div>
      {count===0?<div className="cart-empty"><ShoppingBag size={34}/><h3>Dein Warenkorb ist leer.</h3><p>Entdecke etwas Schönes für deinen Alltag.</p><button className="btn-primary" onClick={()=>setCartOpen(false)}>Weiter shoppen</button></div>:<><div className="cart-items">{products.filter(p=>cart[p.id]).map(p=><div className="cart-item" key={p.id}><img src={p.image} alt=""/><div className="cart-item-info"><h3>{p.name}</h3><b>{p.price.toFixed(2).replace(".",",")} €</b><div className="quantity"><button onClick={()=>change(p.id,-1)} aria-label="Menge verringern"><Minus size={13}/></button><span>{cart[p.id]}</span><button onClick={()=>change(p.id,1)} aria-label="Menge erhöhen"><Plus size={13}/></button><button className="remove" onClick={()=>setCart(c=>{const n={...c};delete n[p.id];return n;})} aria-label="Entfernen"><Trash2 size={14}/></button></div></div></div>)}</div><div className="cart-summary"><div><span>Zwischensumme</span><strong>{total.toFixed(2).replace(".",",")} €</strong></div><small>Versandkosten werden im nächsten Schritt ergänzt.</small><button className="btn-primary checkout" onClick={startCheckout} disabled={checkoutLoading}>{checkoutLoading ? "Checkout wird geöffnet …" : <>Sicher zur Kasse <ArrowRight size={17}/></>}</button><p className="checkout-hint">Sichere Zahlung über Stripe. Aktuell nur nach Einrichtung der Zahlungsdaten verfügbar.</p></div></>}
    </aside></div>}
  </main>;
}