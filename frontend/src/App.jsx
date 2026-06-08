import { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";

const API_BASE = "http://localhost:5000/api";

// ── Context ──────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

const FRUITS_DEMO = [
  { _id:"1", name:"Fresh Bananas", nameHindi:"केला", category:"daily", price:60, discount:0, unit:"1 dozen", stock:100, image:"https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400", rating:4.5, isFeatured:true, description:"Farm-fresh organic bananas, naturally ripened" },
  { _id:"2", name:"Red Apples", nameHindi:"सेब", category:"daily", price:180, discount:10, unit:"1 kg", stock:80, image:"https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400", rating:4.7, isFeatured:true, description:"Crispy Shimla apples, rich in antioxidants" },
  { _id:"3", name:"Sweet Oranges", nameHindi:"संतरा", category:"daily", price:120, discount:0, unit:"1 kg", stock:90, image:"https://images.unsplash.com/photo-1547514701-42782101795e?w=400", rating:4.6, isFeatured:false, description:"Juicy Nagpur oranges, high Vitamin C" },
  { _id:"4", name:"Fresh Grapes", nameHindi:"अंगूर", category:"daily", price:150, discount:5, unit:"500 g", stock:60, image:"https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400", rating:4.4, isFeatured:true, description:"Seedless green grapes, sweet & crunchy" },
  { _id:"5", name:"Alphonso Mangoes", nameHindi:"आम", category:"seasonal", price:350, discount:0, unit:"1 kg", stock:40, image:"https://images.unsplash.com/photo-1553279768-865429fa0078?w=400", rating:4.9, isFeatured:true, description:"King of fruits - Ratnagiri Alphonso, premium quality" },
  { _id:"6", name:"Watermelon", nameHindi:"तरबूज", category:"seasonal", price:40, discount:15, unit:"per kg", stock:30, image:"https://images.unsplash.com/photo-1563114773-84221bd62daa?w=400", rating:4.6, isFeatured:true, description:"Sweet seedless watermelon, summer special" },
  { _id:"7", name:"Strawberries", nameHindi:"स्ट्रॉबेरी", category:"seasonal", price:200, discount:0, unit:"250 g", stock:35, image:"https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400", rating:4.8, isFeatured:true, description:"Fresh Mahabaleshwar strawberries, sweet & tangy" },
  { _id:"8", name:"Dragon Fruit", nameHindi:"ड्रैगन फ्रूट", category:"exotic", price:280, discount:0, unit:"1 pc (~400g)", stock:20, image:"https://images.unsplash.com/photo-1527325678964-54921661f888?w=400", rating:4.6, isFeatured:true, description:"Vibrant pink dragon fruit, superfood rich in nutrients" },
  { _id:"9", name:"Avocado", nameHindi:"एवोकाडो", category:"exotic", price:250, discount:0, unit:"2 pcs", stock:25, image:"https://images.unsplash.com/photo-1589927986089-35812388d1f4?w=400", rating:4.7, isFeatured:false, description:"Creamy Hass avocados, healthy fats & protein" },
  { _id:"10", name:"Kiwi", nameHindi:"कीवी", category:"exotic", price:220, discount:10, unit:"6 pcs", stock:30, image:"https://images.unsplash.com/photo-1616684000067-36952fde56ec?w=400", rating:4.5, isFeatured:true, description:"Imported New Zealand kiwis, tangy & nutritious" },
  { _id:"11", name:"Blueberries", nameHindi:"ब्लूबेरी", category:"exotic", price:400, discount:0, unit:"125 g", stock:15, image:"https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=400", rating:4.8, isFeatured:false, description:"Premium imported blueberries, antioxidant powerhouse" },
  { _id:"12", name:"Papaya", nameHindi:"पपीता", category:"daily", price:80, discount:0, unit:"1 pc (~800g)", stock:50, image:"https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=400", rating:4.3, isFeatured:false, description:"Ripe papaya, excellent for digestion" },
];

const DEMO_ORDERS = {
  "FB123ABC": { orderId:"FB123ABC", deliveryStatus:"Out for Delivery", paymentStatus:"Paid", totalAmount:540, customer:{ name:"Rahul Sharma", city:"Mumbai" }, items:[{ name:"Red Apples", quantity:2, image:"https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=100" },{ name:"Alphonso Mangoes", quantity:1, image:"https://images.unsplash.com/photo-1553279768-865429fa0078?w=100" }], statusHistory:[{ status:"Order Placed", message:"Order placed successfully", timestamp:"2024-01-15T10:00:00Z" },{ status:"Preparing", message:"Your fruits are being freshly packed", timestamp:"2024-01-15T10:15:00Z" },{ status:"Packed", message:"Order packed and ready for dispatch", timestamp:"2024-01-15T10:45:00Z" },{ status:"Out for Delivery", message:"Our delivery partner is heading your way!", timestamp:"2024-01-15T11:30:00Z" }], estimatedDelivery:"2024-01-15T12:30:00Z" }
};

const LANGS = { en: "English", hi: "हिंदी", ta: "தமிழ்" };

function getDiscountedPrice(p) {
  return p.discount > 0 ? Math.round(p.price * (1 - p.discount / 100)) : p.price;
}

// ── Global Styles ─────────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600&display=swap');
    *{margin:0;padding:0;box-sizing:border-box;}
    :root{
      --g1:#1a472a;--g2:#2d6a4f;--g3:#40916c;--g4:#52b788;--g5:#74c69d;
      --o1:#e85d04;--o2:#f48c06;--o3:#faa307;
      --bg:#fafaf7;--card:#fff;--border:#e8e8e2;--text:#1a1a1a;--muted:#6b7280;
      --radius:14px;--shadow:0 2px 16px rgba(0,0,0,0.07);
    }
    body{font-family:'Sora',sans-serif;background:var(--bg);color:var(--text);min-height:100vh;}
    button{cursor:pointer;font-family:'Sora',sans-serif;border:none;outline:none;}
    input,select,textarea{font-family:'Sora',sans-serif;outline:none;}
    img{object-fit:cover;}
    .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}
    @keyframes fadeIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
    @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
    @keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
    @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    .animate-in{animation:fadeIn 0.4s ease forwards;}
    .toast{position:fixed;top:20px;right:20px;z-index:9999;background:var(--g1);color:#fff;padding:12px 20px;border-radius:10px;font-size:14px;font-weight:500;animation:slideIn 0.3s ease;box-shadow:0 8px 24px rgba(0,0,0,0.2);}
    .badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;}
    .badge-green{background:#dcfce7;color:#15803d;}
    .badge-orange{background:#fef3c7;color:#d97706;}
    .badge-blue{background:#dbeafe;color:#1d4ed8;}
    .badge-red{background:#fee2e2;color:#dc2626;}
    ::-webkit-scrollbar{width:6px;}
    ::-webkit-scrollbar-track{background:transparent;}
    ::-webkit-scrollbar-thumb{background:#ccc;border-radius:10px;}
  `}</style>
);

// ── Toast System ──────────────────────────────────────────────────────────────
function Toast({ message, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  const bg = type === "error" ? "#dc2626" : type === "warning" ? "#d97706" : "#1a472a";
  return <div className="toast" style={{ background: bg }}>
    {type === "success" ? "✓" : type === "error" ? "✗" : "⚠"} {message}
  </div>;
}

// ── Navigation ────────────────────────────────────────────────────────────────
function Navbar({ page, setPage, cart, lang, setLang }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <nav style={{ background: "#fff", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 12px rgba(0,0,0,0.05)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => setPage("home")}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#40916c,#52b788)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🍎</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: "var(--g1)", letterSpacing: "-0.3px" }}>FreshBazaar</div>
            <div style={{ fontSize: 10, color: "var(--muted)", marginTop: -2 }}>Farm to Doorstep</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          {[["home","🏠 Home"],["shop","🍉 Shop"],["track","🚚 Track"]].map(([p, label]) => (
            <button key={p} onClick={() => setPage(p)} style={{ padding: "6px 14px", borderRadius: 8, background: page === p ? "var(--g3)" : "transparent", color: page === p ? "#fff" : "var(--muted)", fontSize: 13, fontWeight: 500, transition: "all 0.2s" }}>{label}</button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <select value={lang} onChange={e => setLang(e.target.value)} style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "4px 8px", fontSize: 12, color: "var(--muted)", background: "var(--bg)" }}>
            {Object.entries(LANGS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button onClick={() => setPage("cart")} style={{ position: "relative", padding: "8px 16px", background: "var(--g1)", color: "#fff", borderRadius: 10, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            🛒 Cart
            {cartCount > 0 && <span style={{ background: "var(--o1)", borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{cartCount}</span>}
          </button>
          <button onClick={() => setPage("admin")} style={{ padding: "8px 14px", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 12, color: "var(--muted)" }}>👑 Admin</button>
        </div>
      </div>
    </nav>
  );
}

// ── Home Page ─────────────────────────────────────────────────────────────────
function HomePage({ setPage, addToCart, lang }) {
  const featured = FRUITS_DEMO.filter(f => f.isFeatured).slice(0, 6);
  const categories = [
    { id: "daily", label: "Daily Fruits", emoji: "🍌", desc: "Bananas, Apples, Oranges & more", color: "#dcfce7", border: "#86efac" },
    { id: "seasonal", label: "Seasonal", emoji: "🥭", desc: "Mangoes, Watermelon, Litchi", color: "#fef3c7", border: "#fcd34d" },
    { id: "exotic", label: "Exotic", emoji: "🐉", desc: "Dragon Fruit, Kiwi, Avocado", color: "#ede9fe", border: "#a78bfa" },
  ];

  return (
    <div>
      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #1a472a 0%, #2d6a4f 50%, #40916c 100%)", padding: "60px 20px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%)" }} />
        <div style={{ position: "relative", maxWidth: 700, margin: "0 auto" }}>
          <div style={{ display: "inline-flex", gap: 8, background: "rgba(255,255,255,0.1)", padding: "6px 16px", borderRadius: 20, marginBottom: 20, fontSize: 13, color: "rgba(255,255,255,0.9)" }}>
            🚚 Free delivery on orders above ₹500 • 🌿 100% Fresh & Organic
          </div>
          <h1 style={{ fontSize: 48, fontWeight: 700, color: "#fff", lineHeight: 1.15, marginBottom: 16, letterSpacing: "-1px" }}>
            Fresh Fruits<br />
            <span style={{ color: "#74c69d" }}>Delivered in 45 mins</span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 18, marginBottom: 32, fontWeight: 300 }}>
            Farm-fresh fruits sourced directly from local farms. <br />Pay via UPI, Cards, or Cash on Delivery.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => setPage("shop")} style={{ padding: "14px 32px", background: "#fff", color: "var(--g1)", borderRadius: 12, fontSize: 16, fontWeight: 700, transition: "transform 0.2s", boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}
              onMouseEnter={e => e.target.style.transform = "scale(1.03)"} onMouseLeave={e => e.target.style.transform = "scale(1)"}>
              🛒 Shop Now
            </button>
            <button onClick={() => setPage("track")} style={{ padding: "14px 32px", background: "transparent", color: "#fff", border: "2px solid rgba(255,255,255,0.4)", borderRadius: 12, fontSize: 16, fontWeight: 600 }}>
              📦 Track Order
            </button>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 40 }}>
            {[["500+", "Fruits & Products"], ["10K+", "Happy Customers"], ["45 min", "Avg. Delivery"]].map(([n, l]) => (
              <div key={n} style={{ color: "#fff", textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 700 }}>{n}</div>
                <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 20px" }}>
        {/* Categories */}
        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20, color: "var(--text)" }}>Shop by Category</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 48 }}>
          {categories.map(c => (
            <div key={c.id} onClick={() => setPage("shop")}
              style={{ background: c.color, border: `1.5px solid ${c.border}`, borderRadius: 16, padding: 24, cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>{c.emoji}</div>
              <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>{c.desc}</div>
            </div>
          ))}
        </div>

        {/* Featured Products */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>🌟 Featured Fruits</h2>
          <button onClick={() => setPage("shop")} style={{ color: "var(--g3)", fontSize: 14, fontWeight: 600, background: "none", border: "none" }}>View all →</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 20 }}>
          {featured.map(f => <ProductCard key={f._id} product={f} addToCart={addToCart} lang={lang} />)}
        </div>

        {/* Why Us */}
        <div style={{ marginTop: 64, background: "#fff", borderRadius: 20, padding: 40, border: "1px solid var(--border)" }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, textAlign: "center", marginBottom: 32 }}>Why FreshBazaar?</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 24, textAlign: "center" }}>
            {[["🌿","100% Organic","Sourced from certified organic farms"],["🚚","Fast Delivery","Hot & fresh in 45 minutes"],["💳","Secure Payments","UPI, Cards, COD accepted"],["📱","Live Tracking","Real-time order tracking"]].map(([e,t,d]) => (
              <div key={t}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>{e}</div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{t}</div>
                <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ product: p, addToCart, lang }) {
  const [added, setAdded] = useState(false);
  const discPrice = getDiscountedPrice(p);
  const name = lang === "hi" && p.nameHindi ? p.nameHindi : p.name;

  const handleAdd = () => {
    addToCart(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="animate-in" style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden", transition: "transform 0.2s, box-shadow 0.2s" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
      <div style={{ position: "relative", height: 160, overflow: "hidden" }}>
        <img src={p.image} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />
        {p.discount > 0 && <span style={{ position: "absolute", top: 10, left: 10, background: "var(--o1)", color: "#fff", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700 }}>{p.discount}% OFF</span>}
        <span style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.5)", color: "#fff", padding: "2px 8px", borderRadius: 6, fontSize: 10, textTransform: "uppercase" }}>{p.category}</span>
      </div>
      <div style={{ padding: 14 }}>
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, color: "var(--text)" }}>{name}</div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 8 }}>{p.unit}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <span style={{ fontSize: 17, fontWeight: 700, color: "var(--g1)" }}>₹{discPrice}</span>
          {p.discount > 0 && <span style={{ fontSize: 12, color: "var(--muted)", textDecoration: "line-through" }}>₹{p.price}</span>}
          <span style={{ marginLeft: "auto", fontSize: 12, color: "#f59e0b" }}>{"★".repeat(Math.floor(p.rating))} {p.rating}</span>
        </div>
        <button onClick={handleAdd} style={{ width: "100%", padding: "8px", background: added ? "#15803d" : "var(--g1)", color: "#fff", borderRadius: 9, fontSize: 13, fontWeight: 600, transition: "all 0.2s", transform: added ? "scale(1.02)" : "scale(1)" }}>
          {added ? "✓ Added!" : "+ Add to Cart"}
        </button>
      </div>
    </div>
  );
}

// ── Shop Page ─────────────────────────────────────────────────────────────────
function ShopPage({ addToCart, lang }) {
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState(500);

  const filtered = FRUITS_DEMO
    .filter(p => category === "all" || p.category === category)
    .filter(p => search === "" || p.name.toLowerCase().includes(search.toLowerCase()) || (p.nameHindi || "").includes(search))
    .filter(p => getDiscountedPrice(p) <= maxPrice)
    .sort((a, b) => {
      if (sortBy === "price_asc") return getDiscountedPrice(a) - getDiscountedPrice(b);
      if (sortBy === "price_desc") return getDiscountedPrice(b) - getDiscountedPrice(a);
      if (sortBy === "rating") return b.rating - a.rating;
      return 0;
    });

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 20px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 24 }}>🍉 Fresh Fruit Shop</h1>

      {/* Filters */}
      <div style={{ background: "#fff", borderRadius: 16, padding: 20, border: "1px solid var(--border)", marginBottom: 28, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search fruits..." style={{ flex: 1, minWidth: 180, padding: "10px 16px", border: "1px solid var(--border)", borderRadius: 10, fontSize: 14 }} />

        <div style={{ display: "flex", gap: 6 }}>
          {[["all","All"],["daily","Daily"],["seasonal","Seasonal"],["exotic","Exotic"]].map(([v,l]) => (
            <button key={v} onClick={() => setCategory(v)} style={{ padding: "8px 16px", borderRadius: 8, background: category === v ? "var(--g1)" : "var(--bg)", color: category === v ? "#fff" : "var(--text)", border: category === v ? "none" : "1px solid var(--border)", fontSize: 13, fontWeight: 500, transition: "all 0.2s" }}>{l}</button>
          ))}
        </div>

        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: "10px 14px", border: "1px solid var(--border)", borderRadius: 10, fontSize: 13, background: "#fff" }}>
          <option value="default">Sort: Default</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>

        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--muted)" }}>
          Max: <input type="range" min={40} max={500} value={maxPrice} onChange={e => setMaxPrice(+e.target.value)} style={{ width: 80 }} /> <b style={{ color: "var(--text)" }}>₹{maxPrice}</b>
        </div>
      </div>

      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>Showing {filtered.length} products</div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 20 }}>
        {filtered.map(p => <ProductCard key={p._id} product={p} addToCart={addToCart} lang={lang} />)}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--muted)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <p style={{ fontSize: 16 }}>No fruits found matching your filters</p>
        </div>
      )}
    </div>
  );
}

// ── Cart Page ─────────────────────────────────────────────────────────────────
function CartPage({ cart, setCart, setPage, showToast }) {
  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => i._id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i));
  };
  const remove = (id) => {
    setCart(prev => prev.filter(i => i._id !== id));
    showToast("Item removed from cart", "warning");
  };

  const subtotal = cart.reduce((s, i) => s + getDiscountedPrice(i) * i.quantity, 0);
  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const total = subtotal + deliveryFee;

  if (cart.length === 0) return (
    <div style={{ maxWidth: 600, margin: "80px auto", textAlign: "center", padding: "0 20px" }}>
      <div style={{ fontSize: 80, marginBottom: 20 }}>🛒</div>
      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Your cart is empty</h2>
      <p style={{ color: "var(--muted)", marginBottom: 24 }}>Add some fresh fruits to get started!</p>
      <button onClick={() => setPage("shop")} style={{ padding: "12px 28px", background: "var(--g1)", color: "#fff", borderRadius: 12, fontSize: 15, fontWeight: 600 }}>Browse Fruits</button>
    </div>
  );

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px" }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 24 }}>🛒 Your Cart ({cart.length} items)</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {cart.map(item => (
            <div key={item._id} style={{ background: "#fff", borderRadius: 14, border: "1px solid var(--border)", padding: 16, display: "flex", gap: 14, alignItems: "center" }}>
              <img src={item.image} alt={item.name} style={{ width: 70, height: 70, borderRadius: 10, objectFit: "cover" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 2 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{item.unit}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--g1)", marginTop: 4 }}>₹{getDiscountedPrice(item)} × {item.quantity} = <span style={{ color: "var(--o1)" }}>₹{getDiscountedPrice(item) * item.quantity}</span></div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button onClick={() => updateQty(item._id, -1)} style={{ width: 30, height: 30, borderRadius: "50%", border: "1px solid var(--border)", background: "#fff", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>−</button>
                <span style={{ fontWeight: 700, fontSize: 16, minWidth: 20, textAlign: "center" }}>{item.quantity}</span>
                <button onClick={() => updateQty(item._id, 1)} style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--g1)", color: "#fff", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>+</button>
              </div>
              <button onClick={() => remove(item._id)} style={{ color: "#dc2626", background: "#fee2e2", border: "none", width: 32, height: 32, borderRadius: 8, fontSize: 16, cursor: "pointer" }}>✕</button>
            </div>
          ))}
        </div>

        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24, position: "sticky", top: 80 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid var(--border)" }}>Order Summary</h3>
          {[["Subtotal", `₹${subtotal}`], ["Delivery Fee", deliveryFee === 0 ? "🎉 FREE" : `₹${deliveryFee}`]].map(([l, v]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, fontSize: 14, color: "var(--muted)" }}>
              <span>{l}</span><span style={{ color: "var(--text)", fontWeight: 500 }}>{v}</span>
            </div>
          ))}
          {subtotal < 500 && <div style={{ background: "#f0fdf4", border: "1px dashed #86efac", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#15803d", marginBottom: 12 }}>
            Add ₹{500 - subtotal} more for FREE delivery! 🚚
          </div>}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 700, borderTop: "1px solid var(--border)", paddingTop: 14, marginTop: 4 }}>
            <span>Total</span><span style={{ color: "var(--g1)" }}>₹{total}</span>
          </div>
          <button onClick={() => setPage("checkout")} style={{ width: "100%", marginTop: 20, padding: "14px", background: "var(--g1)", color: "#fff", borderRadius: 12, fontSize: 16, fontWeight: 700 }}>
            Proceed to Checkout →
          </button>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 14, fontSize: 11, color: "var(--muted)" }}>
            🔒 Secure checkout • 💳 UPI / Cards / COD
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Checkout Page ─────────────────────────────────────────────────────────────
function CheckoutPage({ cart, setCart, setPage, setLastOrder, showToast }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", street: "", city: "", state: "Maharashtra", pincode: "", landmark: "" });
  const [payMethod, setPayMethod] = useState("razorpay");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=address, 2=payment, 3=confirm

  const subtotal = cart.reduce((s, i) => s + getDiscountedPrice(i) * i.quantity, 0);
  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const total = subtotal + deliveryFee;

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const validateStep1 = () => {
    const required = ["name","email","phone","street","city","pincode"];
    return required.every(k => form[k].trim() !== "");
  };

  const placeOrder = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(r => setTimeout(r, 1500));
      const orderId = "FB" + Date.now().toString(36).toUpperCase().slice(-6);
      const order = { orderId, customer: form, items: cart, totalAmount: total, paymentStatus: payMethod === "cod" ? "Pending" : "Paid", deliveryStatus: "Order Placed" };
      setLastOrder(order);
      setCart([]);
      showToast("🎉 Order placed successfully! Order ID: " + orderId);
      setPage("ordersuccess");
    } catch (err) {
      showToast("Order failed: " + err.message, "error");
    }
    setLoading(false);
  };

  const IndianStates = ["Andhra Pradesh","Assam","Bihar","Delhi","Goa","Gujarat","Haryana","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Odisha","Punjab","Rajasthan","Tamil Nadu","Telangana","Uttar Pradesh","West Bengal"];

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px" }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>📦 Checkout</h1>

      {/* Steps */}
      <div style={{ display: "flex", gap: 0, marginBottom: 32, background: "#fff", borderRadius: 12, border: "1px solid var(--border)", overflow: "hidden" }}>
        {[["1","Delivery Address"],["2","Payment Method"],["3","Confirm Order"]].map(([n, label], i) => (
          <div key={n} style={{ flex: 1, padding: "14px 20px", background: step > i ? "var(--g4)" : step === i + 1 ? "var(--g1)" : "#fff", color: step >= i + 1 ? "#fff" : "var(--muted)", display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, transition: "all 0.3s" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: step > i ? "#fff" : step === i + 1 ? "rgba(255,255,255,0.2)" : "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: step > i ? "var(--g1)" : step === i + 1 ? "#fff" : "var(--muted)" }}>
              {step > i ? "✓" : n}
            </div>
            {label}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>
        <div>
          {step === 1 && (
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 28 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Delivery Address</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                {[["name","Full Name","text"],["email","Email Address","email"],["phone","Phone Number","tel"],["street","Street Address","text"]].map(([k, label, type]) => (
                  <div key={k} style={k === "street" ? { gridColumn: "span 2" } : {}}>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</label>
                    <input name={k} value={form[k]} onChange={handleChange} type={type} placeholder={label} style={{ width: "100%", padding: "11px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 14, transition: "border-color 0.2s" }}
                      onFocus={e => e.target.style.borderColor = "var(--g3)"} onBlur={e => e.target.style.borderColor = "var(--border)"} />
                  </div>
                ))}
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>City</label>
                  <input name="city" value={form.city} onChange={handleChange} placeholder="City" style={{ width: "100%", padding: "11px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 14 }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>State</label>
                  <select name="state" value={form.state} onChange={handleChange} style={{ width: "100%", padding: "11px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 14, background: "#fff" }}>
                    {IndianStates.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>PIN Code</label>
                  <input name="pincode" value={form.pincode} onChange={handleChange} maxLength={6} placeholder="400001" style={{ width: "100%", padding: "11px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 14 }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Landmark (optional)</label>
                  <input name="landmark" value={form.landmark} onChange={handleChange} placeholder="Near temple, hospital..." style={{ width: "100%", padding: "11px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 14 }} />
                </div>
              </div>
              <button onClick={() => validateStep1() ? setStep(2) : showToast("Please fill all required fields", "error")}
                style={{ marginTop: 20, padding: "13px 28px", background: "var(--g1)", color: "#fff", borderRadius: 11, fontSize: 15, fontWeight: 700 }}>
                Continue to Payment →
              </button>
            </div>
          )}

          {step === 2 && (
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 28 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Choose Payment Method</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[["razorpay","💳 Online Payment","UPI / Google Pay / PhonePe / Debit & Credit Cards","Instant confirmation"],["cod","💵 Cash on Delivery","Pay when your order arrives","No online transaction needed"]].map(([v,title,desc,note]) => (
                  <label key={v} style={{ display: "flex", gap: 14, padding: 18, border: `2px solid ${payMethod === v ? "var(--g3)" : "var(--border)"}`, borderRadius: 14, cursor: "pointer", background: payMethod === v ? "#f0fdf4" : "#fff", transition: "all 0.2s" }}>
                    <input type="radio" name="payment" value={v} checked={payMethod === v} onChange={() => setPayMethod(v)} style={{ marginTop: 2 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
                      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{desc}</div>
                      <div style={{ fontSize: 11, color: "var(--g3)", marginTop: 4, fontWeight: 600 }}>{note}</div>
                    </div>
                    {payMethod === v && <span style={{ color: "var(--g3)", fontSize: 22 }}>✓</span>}
                  </label>
                ))}
              </div>

              {payMethod === "razorpay" && (
                <div style={{ marginTop: 16, background: "#f8faff", borderRadius: 10, padding: 14, fontSize: 12, color: "var(--muted)" }}>
                  <b>Accepted:</b> 🏦 All UPI apps • 💳 Visa/Mastercard • 🏧 Net Banking • 📱 Wallets
                  <br /><span style={{ fontSize: 11, color: "#15803d", marginTop: 4, display: "block" }}>🔒 Secured by Razorpay • 256-bit SSL Encryption</span>
                </div>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button onClick={() => setStep(1)} style={{ padding: "12px 20px", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 11, fontSize: 14, fontWeight: 600, color: "var(--muted)" }}>← Back</button>
                <button onClick={() => setStep(3)} style={{ flex: 1, padding: "13px 28px", background: "var(--g1)", color: "#fff", borderRadius: 11, fontSize: 15, fontWeight: 700 }}>Review Order →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 28 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>Order Confirmation</h3>
              <div style={{ background: "var(--bg)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>Delivering to</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{form.name}</div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{form.street}, {form.city}, {form.state} - {form.pincode}</div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>📞 {form.phone} • ✉️ {form.email}</div>
              </div>
              <div style={{ background: "var(--bg)", borderRadius: 10, padding: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.5px" }}>Items ({cart.length})</div>
                {cart.map(i => <div key={i._id} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 6 }}>
                  <span>{i.name} × {i.quantity}</span><span style={{ fontWeight: 600 }}>₹{getDiscountedPrice(i) * i.quantity}</span>
                </div>)}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setStep(2)} style={{ padding: "12px 20px", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 11, fontSize: 14, fontWeight: 600, color: "var(--muted)" }}>← Back</button>
                <button onClick={placeOrder} disabled={loading} style={{ flex: 1, padding: "14px 28px", background: loading ? "#9ca3af" : "var(--g1)", color: "#fff", borderRadius: 11, fontSize: 16, fontWeight: 700, transition: "all 0.2s" }}>
                  {loading ? "⏳ Placing Order..." : payMethod === "cod" ? "🚚 Place Order (COD)" : `💳 Pay ₹${total} & Order`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary sidebar */}
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 22, position: "sticky", top: 80 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Order Summary</h3>
          {cart.slice(0, 3).map(i => (
            <div key={i._id} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              <img src={i.image} style={{ width: 42, height: 42, borderRadius: 8, objectFit: "cover" }} />
              <div style={{ fontSize: 12 }}><div style={{ fontWeight: 600 }}>{i.name}</div><div style={{ color: "var(--muted)" }}>×{i.quantity} • ₹{getDiscountedPrice(i) * i.quantity}</div></div>
            </div>
          ))}
          {cart.length > 3 && <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>+ {cart.length - 3} more items</div>}
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginTop: 4 }}>
            {[["Subtotal", `₹${subtotal}`],["Delivery", deliveryFee === 0 ? "FREE 🎉" : `₹${deliveryFee}`]].map(([l,v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)", marginBottom: 8 }}><span>{l}</span><span>{v}</span></div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18, borderTop: "1px solid var(--border)", paddingTop: 10 }}>
              <span>Total</span><span style={{ color: "var(--g1)" }}>₹{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Order Success Page ────────────────────────────────────────────────────────
function OrderSuccessPage({ order, setPage }) {
  if (!order) return null;
  return (
    <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 20px", textAlign: "center" }} className="animate-in">
      <div style={{ fontSize: 80, marginBottom: 16, animation: "bounce 1s ease 3" }}>🎉</div>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--g1)", marginBottom: 8 }}>Order Placed Successfully!</h1>
      <p style={{ color: "var(--muted)", marginBottom: 28, fontSize: 16 }}>Your fresh fruits are being prepared! You'll receive a WhatsApp confirmation shortly.</p>

      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24, marginBottom: 24, textAlign: "left" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700, fontSize: 16 }}>Order Details</h3>
          <span className="badge badge-green">✓ Confirmed</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[["Order ID", order.orderId],["Total Amount", `₹${order.totalAmount}`],["Payment", order.paymentStatus],["Delivery", order.deliveryStatus]].map(([l,v]) => (
            <div key={l} style={{ background: "var(--bg)", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 4 }}>{l}</div>
              <div style={{ fontWeight: 700, color: "var(--g1)" }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button onClick={() => setPage("track")} style={{ padding: "13px 24px", background: "var(--g1)", color: "#fff", borderRadius: 12, fontSize: 15, fontWeight: 700 }}>Track My Order 📦</button>
        <button onClick={() => setPage("shop")} style={{ padding: "13px 24px", background: "#fff", border: "1.5px solid var(--border)", borderRadius: 12, fontSize: 15, fontWeight: 600 }}>Shop More 🍎</button>
      </div>
    </div>
  );
}

// ── Tracking Page ─────────────────────────────────────────────────────────────
function TrackingPage({ lastOrder }) {
  const [orderId, setOrderId] = useState(lastOrder?.orderId || "");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const STATUSES = ["Order Placed","Preparing","Packed","Out for Delivery","Delivered"];

  const trackOrder = async () => {
    if (!orderId.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);
    await new Promise(r => setTimeout(r, 800));

    // Check demo orders or last order
    if (DEMO_ORDERS[orderId.trim()]) {
      setOrder(DEMO_ORDERS[orderId.trim()]);
    } else if (lastOrder && orderId === lastOrder.orderId) {
      setOrder({ ...lastOrder, statusHistory: [{ status: "Order Placed", message: "Order placed successfully", timestamp: new Date().toISOString() }], estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000).toISOString() });
    } else {
      setError("Order not found. Try: FB123ABC");
    }
    setLoading(false);
  };

  const currentIdx = order ? STATUSES.indexOf(order.deliveryStatus) : -1;

  const statusIcons = { "Order Placed":"📋","Preparing":"👨‍🍳","Packed":"📦","Out for Delivery":"🚴‍♂️","Delivered":"✅" };
  const statusColors = { "Order Placed":"#3b82f6","Preparing":"#f59e0b","Packed":"#8b5cf6","Out for Delivery":"#f97316","Delivered":"#22c55e" };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "40px 20px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8, textAlign: "center" }}>🚚 Track Your Order</h1>
      <p style={{ textAlign: "center", color: "var(--muted)", marginBottom: 32 }}>Enter your Order ID to get live updates</p>

      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24, marginBottom: 24, display: "flex", gap: 10 }}>
        <input value={orderId} onChange={e => setOrderId(e.target.value.toUpperCase())} placeholder="Enter Order ID (e.g. FB123ABC)" onKeyDown={e => e.key === "Enter" && trackOrder()}
          style={{ flex: 1, padding: "13px 16px", border: "1.5px solid var(--border)", borderRadius: 11, fontSize: 15, fontWeight: 600, letterSpacing: "1px" }} />
        <button onClick={trackOrder} disabled={loading} style={{ padding: "13px 24px", background: "var(--g1)", color: "#fff", borderRadius: 11, fontSize: 15, fontWeight: 700 }}>
          {loading ? "⏳" : "Track →"}
        </button>
      </div>

      {error && <div style={{ background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 12, padding: 14, color: "#dc2626", marginBottom: 20, textAlign: "center" }}>{error}</div>}

      {order && (
        <div className="animate-in">
          {/* Order Header */}
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>Order ID</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--g1)", letterSpacing: "1px" }}>{order.orderId}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Total Amount</div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>₹{order.totalAmount}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <span className={`badge ${order.paymentStatus === "Paid" ? "badge-green" : "badge-orange"}`}>💳 {order.paymentStatus}</span>
              <span className="badge badge-blue">🏠 {order.customer?.city || "Mumbai"}</span>
            </div>
          </div>

          {/* Live Status Banner */}
          <div style={{ background: `${statusColors[order.deliveryStatus]}15`, border: `2px solid ${statusColors[order.deliveryStatus]}40`, borderRadius: 16, padding: 20, marginBottom: 20, textAlign: "center" }}>
            <div style={{ fontSize: 42, marginBottom: 8 }}>{statusIcons[order.deliveryStatus]}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: statusColors[order.deliveryStatus] }}>{order.deliveryStatus}</div>
            {order.deliveryStatus === "Out for Delivery" && <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>🏃 Our delivery partner is on the way! Please be available.</div>}
            {order.deliveryStatus === "Delivered" && <div style={{ fontSize: 13, color: "#15803d", marginTop: 4 }}>🎉 Enjoy your fresh fruits!</div>}
          </div>

          {/* Progress Bar */}
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 28, marginBottom: 20 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 24 }}>Delivery Progress</h3>
            <div style={{ position: "relative" }}>
              {/* Track line */}
              <div style={{ position: "absolute", top: 20, left: "10%", right: "10%", height: 3, background: "var(--border)", borderRadius: 2 }} />
              <div style={{ position: "absolute", top: 20, left: "10%", height: 3, background: "var(--g3)", borderRadius: 2, width: `${Math.max(0, currentIdx / (STATUSES.length - 1)) * 80}%`, transition: "width 0.8s ease" }} />

              <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
                {STATUSES.map((status, i) => {
                  const done = i <= currentIdx;
                  const active = i === currentIdx;
                  return (
                    <div key={status} style={{ textAlign: "center", flex: 1 }}>
                      <div style={{ width: 40, height: 40, borderRadius: "50%", background: done ? "var(--g1)" : "#fff", border: `3px solid ${done ? "var(--g1)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", fontSize: 16, transition: "all 0.5s", transform: active ? "scale(1.2)" : "scale(1)", boxShadow: active ? "0 0 0 4px rgba(64,145,108,0.2)" : "none" }}>
                        {done ? (i < currentIdx ? "✓" : statusIcons[status]) : <span style={{ fontSize: 10, color: "var(--muted)" }}>{i + 1}</span>}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: done ? "var(--g1)" : "var(--muted)", lineHeight: 1.3, maxWidth: 70, margin: "0 auto" }}>{status}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Status History */}
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Order Timeline</h3>
            {order.statusHistory.map((h, i) => (
              <div key={i} style={{ display: "flex", gap: 14, marginBottom: i < order.statusHistory.length - 1 ? 20 : 0 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: i === order.statusHistory.length - 1 ? "var(--g1)" : "#f0fdf4", border: `2px solid ${i === order.statusHistory.length - 1 ? "var(--g1)" : "#86efac"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
                    {statusIcons[h.status] || "📱"}
                  </div>
                  {i < order.statusHistory.length - 1 && <div style={{ width: 2, flex: 1, background: "#e2e8f0", marginTop: 4 }} />}
                </div>
                <div style={{ paddingTop: 6, flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: i === order.statusHistory.length - 1 ? "var(--g1)" : "var(--text)" }}>{h.status}</div>
                  <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{h.message}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>{new Date(h.timestamp).toLocaleString("en-IN")}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!order && !loading && !error && (
        <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--muted)" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📦</div>
          <p style={{ fontSize: 16, marginBottom: 8 }}>Enter your order ID to track delivery</p>
          <p style={{ fontSize: 13 }}>Demo Order ID: <b style={{ color: "var(--g1)", cursor: "pointer" }} onClick={() => { setOrderId("FB123ABC"); }}>FB123ABC</b></p>
        </div>
      )}
    </div>
  );
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────
function AdminPage({ showToast }) {
  const [adminTab, setAdminTab] = useState("dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "admin@freshbazaar.com", password: "" });
  const [orders, setOrders] = useState([
    { _id: "o1", orderId: "FB123ABC", customer: { name: "Rahul Sharma", phone: "9876543210" }, totalAmount: 540, paymentStatus: "Paid", deliveryStatus: "Out for Delivery", createdAt: new Date(Date.now() - 2 * 3600000).toISOString() },
    { _id: "o2", orderId: "FBXYZ789", customer: { name: "Priya Patel", phone: "9812345678" }, totalAmount: 320, paymentStatus: "Paid", deliveryStatus: "Preparing", createdAt: new Date(Date.now() - 1 * 3600000).toISOString() },
    { _id: "o3", orderId: "FBMNP456", customer: { name: "Amit Kumar", phone: "9701234567" }, totalAmount: 180, paymentStatus: "Pending", deliveryStatus: "Order Placed", createdAt: new Date(Date.now() - 30 * 60000).toISOString() },
    { _id: "o4", orderId: "FBQRS012", customer: { name: "Sneha Reddy", phone: "9611111111" }, totalAmount: 750, paymentStatus: "Paid", deliveryStatus: "Delivered", createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
  ]);
  const [products, setProducts] = useState(FRUITS_DEMO.slice(0, 6));
  const [newProduct, setNewProduct] = useState({ name: "", price: "", category: "daily", unit: "1 kg", stock: "", image: "", description: "" });
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [search, setSearch] = useState("");

  const handleLogin = () => {
    if (loginForm.email === "admin@freshbazaar.com" && loginForm.password === "Admin@123456") {
      setIsLoggedIn(true);
      showToast("👑 Welcome, Admin!");
    } else {
      showToast("Invalid credentials. Use: admin@freshbazaar.com / Admin@123456", "error");
    }
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o._id === orderId ? { ...o, deliveryStatus: newStatus } : o));
    showToast(`✓ Order status updated to "${newStatus}"`);
    setUpdatingOrder(null);
  };

  const sendWhatsApp = (order) => {
    showToast(`📱 WhatsApp sent to ${order.customer.phone} (Demo mode)`);
  };

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p._id !== id));
    showToast("Product deleted", "warning");
  };

  const addProduct = () => {
    if (!newProduct.name || !newProduct.price) { showToast("Name and price required", "error"); return; }
    setProducts(prev => [...prev, { ...newProduct, _id: Date.now().toString(), price: +newProduct.price, stock: +newProduct.stock, rating: 4.5, isFeatured: false, discount: 0, image: newProduct.image || "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400" }]);
    setNewProduct({ name: "", price: "", category: "daily", unit: "1 kg", stock: "", image: "", description: "" });
    showToast("Product added successfully! 🍎");
  };

  const STATUSES = ["Order Placed","Preparing","Packed","Out for Delivery","Delivered"];
  const totalRevenue = orders.filter(o => o.paymentStatus === "Paid").reduce((s, o) => s + o.totalAmount, 0);
  const filteredOrders = orders.filter(o => search === "" || o.orderId.includes(search.toUpperCase()) || o.customer.phone.includes(search) || o.customer.name.toLowerCase().includes(search.toLowerCase()));

  if (!isLoggedIn) return (
    <div style={{ maxWidth: 420, margin: "80px auto", padding: "0 20px" }}>
      <div style={{ background: "#fff", borderRadius: 20, border: "1px solid var(--border)", padding: 36, boxShadow: "0 8px 40px rgba(0,0,0,0.08)" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👑</div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Admin Login</h2>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>FreshBazaar Control Panel</p>
        </div>
        {[["email","Email","email"],["password","Password","password"]].map(([k,l,t]) => (
          <div key={k} style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>{l}</label>
            <input type={t} value={loginForm[k]} onChange={e => setLoginForm(f => ({ ...f, [k]: e.target.value }))} onKeyDown={e => e.key === "Enter" && handleLogin()}
              style={{ width: "100%", padding: "11px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 14 }} />
          </div>
        ))}
        <button onClick={handleLogin} style={{ width: "100%", padding: "13px", background: "var(--g1)", color: "#fff", borderRadius: 12, fontSize: 15, fontWeight: 700, marginTop: 8 }}>Login to Admin Panel</button>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 16 }}>
          Demo: <b>admin@freshbazaar.com</b> / <b>Admin@123456</b>
        </p>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - 64px)" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: "var(--g1)", color: "#fff", padding: "24px 0", flexShrink: 0 }}>
        <div style={{ padding: "0 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)", marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>👑 Admin Panel</div>
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>admin@freshbazaar.com</div>
        </div>
        {[["dashboard","📊 Dashboard"],["orders","📦 Orders"],["products","🍎 Products"],["analytics","📈 Analytics"]].map(([t, label]) => (
          <button key={t} onClick={() => setAdminTab(t)} style={{ display: "block", width: "100%", textAlign: "left", padding: "11px 20px", background: adminTab === t ? "rgba(255,255,255,0.15)" : "transparent", color: "#fff", fontSize: 14, fontWeight: adminTab === t ? 600 : 400, borderLeft: adminTab === t ? "3px solid #fff" : "3px solid transparent", transition: "all 0.2s" }}>
            {label}
          </button>
        ))}
        <div style={{ position: "absolute", bottom: 0, padding: "0 0 20px 0", width: 220 }}>
          <button onClick={() => setIsLoggedIn(false)} style={{ display: "block", width: "100%", textAlign: "left", padding: "11px 20px", background: "transparent", color: "rgba(255,255,255,0.6)", fontSize: 13 }}>
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: "28px", background: "var(--bg)", overflow: "auto" }}>
        {adminTab === "dashboard" && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Dashboard Overview</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
              {[["₹" + totalRevenue.toLocaleString("en-IN"), "Total Revenue", "💰", "#f0fdf4", "#15803d"],
                [orders.length, "Total Orders", "📦", "#eff6ff", "#1d4ed8"],
                [orders.filter(o => o.paymentStatus === "Pending").length, "Pending Payments", "⏳", "#fef3c7", "#d97706"],
                [orders.filter(o => ["Preparing","Packed","Out for Delivery"].includes(o.deliveryStatus)).length, "Active Deliveries", "🚴", "#fdf4ff", "#7c3aed"]
              ].map(([val, label, icon, bg, color]) => (
                <div key={label} style={{ background: "#fff", borderRadius: 14, border: "1px solid var(--border)", padding: 20 }}>
                  <div style={{ background: bg, width: 42, height: 42, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: 12 }}>{icon}</div>
                  <div style={{ fontSize: 26, fontWeight: 700, color }}>{val}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>

            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>Recent Orders</h3>
            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}>
                    {["Order ID","Customer","Amount","Payment","Status","Actions"].map(h => <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 4).map(o => (
                    <tr key={o._id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "12px 16px", fontWeight: 700, color: "var(--g1)", fontSize: 13 }}>{o.orderId}</td>
                      <td style={{ padding: "12px 16px" }}><div style={{ fontSize: 13, fontWeight: 600 }}>{o.customer.name}</div><div style={{ fontSize: 11, color: "var(--muted)" }}>{o.customer.phone}</div></td>
                      <td style={{ padding: "12px 16px", fontWeight: 700 }}>₹{o.totalAmount}</td>
                      <td style={{ padding: "12px 16px" }}><span className={`badge ${o.paymentStatus === "Paid" ? "badge-green" : "badge-orange"}`}>{o.paymentStatus}</span></td>
                      <td style={{ padding: "12px 16px" }}><span style={{ fontSize: 12, fontWeight: 600, color: o.deliveryStatus === "Delivered" ? "#15803d" : o.deliveryStatus === "Out for Delivery" ? "#d97706" : "#3b82f6" }}>{o.deliveryStatus}</span></td>
                      <td style={{ padding: "12px 16px" }}>
                        <button onClick={() => sendWhatsApp(o)} style={{ padding: "5px 10px", background: "#f0fdf4", color: "#15803d", borderRadius: 6, fontSize: 11, fontWeight: 600, border: "none" }}>📱 WhatsApp</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {adminTab === "orders" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>All Orders</h2>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by ID, phone, name..." style={{ padding: "9px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13, width: 260 }} />
            </div>
            <div style={{ background: "#fff", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}>
                    {["Order ID","Customer","Amount","Payment","Delivery Status","Actions"].map(h => <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(o => (
                    <tr key={o._id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "14px 16px", fontWeight: 700, color: "var(--g1)", fontSize: 13 }}>{o.orderId}</td>
                      <td style={{ padding: "14px 16px" }}><div style={{ fontSize: 13, fontWeight: 600 }}>{o.customer.name}</div><div style={{ fontSize: 11, color: "var(--muted)" }}>📞 {o.customer.phone}</div></td>
                      <td style={{ padding: "14px 16px", fontWeight: 700, fontSize: 15 }}>₹{o.totalAmount}</td>
                      <td style={{ padding: "14px 16px" }}><span className={`badge ${o.paymentStatus === "Paid" ? "badge-green" : "badge-orange"}`}>{o.paymentStatus}</span></td>
                      <td style={{ padding: "14px 16px" }}>
                        {updatingOrder === o._id ? (
                          <select autoFocus onChange={e => updateOrderStatus(o._id, e.target.value)} defaultValue={o.deliveryStatus} style={{ padding: "6px 10px", border: "1.5px solid var(--g3)", borderRadius: 8, fontSize: 12, background: "#fff" }}>
                            {STATUSES.map(s => <option key={s}>{s}</option>)}
                          </select>
                        ) : (
                          <button onClick={() => setUpdatingOrder(o._id)} style={{ padding: "6px 12px", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                            {o.deliveryStatus} ✏️
                          </button>
                        )}
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button onClick={() => sendWhatsApp(o)} style={{ padding: "5px 8px", background: "#f0fdf4", color: "#15803d", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>📱</button>
                          <button onClick={() => showToast(`Order ${o.orderId} details loaded`)} style={{ padding: "5px 8px", background: "#eff6ff", color: "#1d4ed8", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>👁</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {adminTab === "products" && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Manage Products</h2>

            {/* Add Product */}
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24, marginBottom: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>➕ Add New Product</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {[["name","Product Name"],["price","Price (₹)"],["unit","Unit"],["stock","Stock Qty"],["image","Image URL"]].map(([k, l]) => (
                  <input key={k} placeholder={l} value={newProduct[k]} onChange={e => setNewProduct(f => ({ ...f, [k]: e.target.value }))}
                    style={{ padding: "10px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13 }} />
                ))}
                <select value={newProduct.category} onChange={e => setNewProduct(f => ({ ...f, category: e.target.value }))} style={{ padding: "10px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13, background: "#fff" }}>
                  <option value="daily">Daily</option>
                  <option value="seasonal">Seasonal</option>
                  <option value="exotic">Exotic</option>
                </select>
              </div>
              <input placeholder="Product description" value={newProduct.description} onChange={e => setNewProduct(f => ({ ...f, description: e.target.value }))}
                style={{ width: "100%", padding: "10px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13, marginTop: 12 }} />
              <button onClick={addProduct} style={{ marginTop: 12, padding: "11px 24px", background: "var(--g1)", color: "#fff", borderRadius: 10, fontSize: 14, fontWeight: 700 }}>
                + Add Product
              </button>
            </div>

            {/* Products Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 16 }}>
              {products.map(p => (
                <div key={p._id} style={{ background: "#fff", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden" }}>
                  <img src={p.image} alt={p.name} style={{ width: "100%", height: 130, objectFit: "cover" }} />
                  <div style={{ padding: 14 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{p.name}</div>
                    <div style={{ fontSize: 13, color: "var(--muted)" }}>{p.unit} • {p.category}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                      <span style={{ fontWeight: 700, color: "var(--g1)" }}>₹{p.price}</span>
                      <span style={{ fontSize: 12, color: p.stock > 20 ? "#15803d" : "#dc2626", fontWeight: 600 }}>Stock: {p.stock}</span>
                    </div>
                    <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                      <button onClick={() => showToast("Edit functionality - connect to backend")} style={{ flex: 1, padding: "7px", background: "#eff6ff", color: "#1d4ed8", borderRadius: 8, fontSize: 12, fontWeight: 600 }}>Edit</button>
                      <button onClick={() => deleteProduct(p._id)} style={{ flex: 1, padding: "7px", background: "#fee2e2", color: "#dc2626", borderRadius: 8, fontSize: 12, fontWeight: 600 }}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "analytics" && (
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Revenue Analytics</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Orders by Status</h3>
                {[["Order Placed","#3b82f6",1],["Preparing","#f59e0b",1],["Packed","#8b5cf6",0],["Out for Delivery","#f97316",1],["Delivered","#22c55e",1]].map(([status, color, count]) => {
                  const c = orders.filter(o => o.deliveryStatus === status).length;
                  return (
                    <div key={status} style={{ marginBottom: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600 }}>{status}</span><span style={{ fontWeight: 700 }}>{c}</span>
                      </div>
                      <div style={{ height: 8, background: "var(--bg)", borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", background: color, borderRadius: 4, width: `${orders.length > 0 ? (c / orders.length) * 100 : 0}%`, transition: "width 0.8s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Top Products (Demo)</h3>
                {[["Alphonso Mangoes","🥭",1050,3],["Red Apples","🍎",720,4],["Strawberries","🍓",600,3],["Dragon Fruit","🐉",560,2],["Kiwi","🥝",440,2]].map(([name, emoji, rev, qty]) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    <span style={{ fontSize: 22 }}>{emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{name}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>{qty} units sold</div>
                    </div>
                    <div style={{ fontWeight: 700, color: "var(--g1)" }}>₹{rev}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--border)", padding: 24, gridColumn: "span 2" }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>WhatsApp Notification Status</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
                  {[["Order Confirmations","4","📋","#f0fdf4","#15803d"],["Payment Alerts","3","💳","#eff6ff","#1d4ed8"],["Status Updates","8","📊","#fef3c7","#d97706"],["Delivery Complete","1","✅","#f0fdf4","#15803d"]].map(([l,n,e,bg,c]) => (
                    <div key={l} style={{ background: bg, borderRadius: 12, padding: 16, textAlign: "center" }}>
                      <div style={{ fontSize: 24, marginBottom: 6 }}>{e}</div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: c }}>{n}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [cart, setCart] = useState([]);
  const [lang, setLang] = useState("en");
  const [lastOrder, setLastOrder] = useState(null);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addToCart = useCallback((product) => {
    setCart(prev => {
      const exists = prev.find(i => i._id === product._id);
      if (exists) {
        showToast(`${product.name} quantity updated`);
        return prev.map(i => i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      showToast(`${product.name} added to cart! 🛒`);
      return [...prev, { ...product, quantity: 1 }];
    });
  }, [showToast]);

  return (
    <div style={{ minHeight: "100vh" }}>
      <GlobalStyles />

      <Navbar page={page} setPage={setPage} cart={cart} lang={lang} setLang={setLang} />

      {page === "home" && <HomePage setPage={setPage} addToCart={addToCart} lang={lang} />}
      {page === "shop" && <ShopPage addToCart={addToCart} lang={lang} />}
      {page === "cart" && <CartPage cart={cart} setCart={setCart} setPage={setPage} showToast={showToast} />}
      {page === "checkout" && <CheckoutPage cart={cart} setCart={setCart} setPage={setPage} setLastOrder={setLastOrder} showToast={showToast} />}
      {page === "ordersuccess" && <OrderSuccessPage order={lastOrder} setPage={setPage} />}
      {page === "track" && <TrackingPage lastOrder={lastOrder} />}
      {page === "admin" && <AdminPage showToast={showToast} />}

      {/* Footer */}
      {!["admin"].includes(page) && (
        <footer style={{ background: "var(--g1)", color: "rgba(255,255,255,0.8)", padding: "40px 20px 24px", marginTop: 60 }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 32, marginBottom: 32 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 12 }}>🍎 FreshBazaar</div>
                <div style={{ fontSize: 13, lineHeight: 1.7 }}>Farm-fresh fruits delivered to your doorstep in 45 minutes.</div>
              </div>
              {[["Quick Links",["Home","Shop","Track Order","Cart"]],["Categories",["Daily Fruits","Seasonal","Exotic","Organic"]],["Support",["Contact Us","FAQ","Return Policy","WhatsApp: +91 9999999999"]]].map(([title, links]) => (
                <div key={title}>
                  <div style={{ fontWeight: 700, color: "#fff", marginBottom: 12, fontSize: 14 }}>{title}</div>
                  {links.map(l => <div key={l} style={{ fontSize: 13, marginBottom: 6, cursor: "pointer" }}>{l}</div>)}
                </div>
              ))}
            </div>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: 20, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span>© 2024 FreshBazaar. Made with ❤️ for fresh fruit lovers.</span>
              <span>💳 Powered by Razorpay • 📱 WhatsApp Notifications • 🔒 SSL Secured</span>
            </div>
          </div>
        </footer>
      )}

      {/* Toasts */}
      <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
        {toasts.map(t => <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />)}
      </div>
    </div>
  );
}
