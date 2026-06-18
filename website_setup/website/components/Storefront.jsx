"use client";

import { useEffect, useMemo, useState } from "react";
import { DEFAULT_API_BASE_URL } from "@/lib/api";

const apiStorageKey = "sister-gold-next-api-base-url";
const fallbackImage = "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80";

function cleanBaseUrl(url) {
  return String(url || DEFAULT_API_BASE_URL).trim().replace(/\/+$/, "");
}

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export default function Storefront({ initialProducts }) {
  const [products, setProducts] = useState(initialProducts || []);
  const [apiBaseUrl, setApiBaseUrl] = useState(DEFAULT_API_BASE_URL);
  const [apiDraft, setApiDraft] = useState(DEFAULT_API_BASE_URL);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [status, setStatus] = useState(`${initialProducts?.length || 0} product(s) available`);
  const [checkoutMessage, setCheckoutMessage] = useState("");

  useEffect(() => {
    const storedUrl = localStorage.getItem(apiStorageKey);
    if (storedUrl) {
      setApiBaseUrl(storedUrl);
      setApiDraft(storedUrl);
    }
  }, []);

  const categories = useMemo(() => {
    return ["All", ...new Set(products.map((product) => product.category).filter(Boolean))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const categoryMatch = selectedCategory === "All" || product.category === selectedCategory;
      const queryMatch =
        !query ||
        [product.name, product.category, product.description, product.weight, product.tags?.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(query);
      return categoryMatch && queryMatch;
    });
  }, [products, search, selectedCategory]);

  const cartTotal = cart.reduce((total, item) => total + Number(item.price || 0) * item.quantity, 0);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  async function refreshProducts(nextUrl = apiBaseUrl) {
    setStatus("Loading products...");
    try {
      const response = await fetch(`${cleanBaseUrl(nextUrl)}/products/`);
      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }
      const nextProducts = await response.json();
      setProducts(nextProducts);
      setStatus(`${nextProducts.length} product(s) available`);
    } catch {
      setStatus(`Could not load products from ${nextUrl}. Check API URL and backend server.`);
    }
  }

  function saveApiUrl(event) {
    event.preventDefault();
    const nextUrl = cleanBaseUrl(apiDraft);
    localStorage.setItem(apiStorageKey, nextUrl);
    setApiBaseUrl(nextUrl);
    refreshProducts(nextUrl);
  }

  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id);
      if (existing) {
        return current.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...current,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image || fallbackImage,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  }

  function changeQuantity(productId, step) {
    setCart((current) =>
      current
        .map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + step } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  async function submitOrder(event) {
    event.preventDefault();
    setCheckoutMessage("");

    if (!cart.length) {
      setCheckoutMessage("Add at least one product first.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const payload = {
      customer: {
        name: formData.get("name"),
        phone: formData.get("phone"),
        address: formData.get("address"),
      },
      items: cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    };

    try {
      const response = await fetch(`${cleanBaseUrl(apiBaseUrl)}/orders/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }
      setCart([]);
      event.currentTarget.reset();
      setCheckoutMessage(`Order request created: ${data.id}`);
      refreshProducts();
    } catch (error) {
      setCheckoutMessage(error.message);
    }
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Sister Gold home">
          <span className="brand-mark">SG</span>
          <span>
            <strong>Sister Gold</strong>
            <small>1 gram gold jewellery</small>
          </span>
        </a>
        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#collections">Collections</a>
          <a href="#shop">Shop</a>
          <a href="#promise">Promise</a>
          <a href="#contact">Contact</a>
        </nav>
        <button className="cart-button" type="button" onClick={() => setCartOpen(true)}>
          Cart <span>{cartCount}</span>
        </button>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-media" aria-hidden="true" />
          <div className="hero-content">
            <p className="eyebrow">New season pieces are live</p>
            <h1>Gold look jewellery made for everyday Indian styling.</h1>
            <p>
              Discover lightweight 1 gram gold plated pieces for workwear, celebrations, gifting, and family functions
              without heavy gold pricing.
            </p>
            <div className="hero-actions">
              <a className="primary-link" href="#shop">Shop products</a>
              <a className="secondary-link" href="#collections">Explore collections</a>
            </div>
          </div>
        </section>

        <section className="signal-strip" aria-label="Store highlights">
          <article><strong>{products.length}+</strong><span>live designs</span></article>
          <article><strong>1g</strong><span>gold plated finish</span></article>
          <article><strong>Gift</strong><span>ready packaging</span></article>
          <article><strong>COD</strong><span>order request flow</span></article>
        </section>

        <section className="section" id="collections">
          <div className="section-heading">
            <p className="eyebrow">Curated edits</p>
            <h2>Collections for how customers actually buy.</h2>
          </div>
          <div className="collection-grid">
            {["Chains", "Earrings", "Bangles", "Rings"].map((category, index) => (
              <a
                className={`collection-card ${index === 0 ? "tall" : ""}`}
                href="#shop"
                key={category}
                onClick={() => setSelectedCategory(category)}
              >
                <span>{category === "Chains" ? "Daily Chains" : category}</span>
                <strong>
                  {category === "Chains" && "Soft shine, low weight, easy styling."}
                  {category === "Earrings" && "Small details that finish the look."}
                  {category === "Bangles" && "Festive stacks with warm polish."}
                  {category === "Rings" && "Gift-friendly statement pieces."}
                </strong>
              </a>
            ))}
          </div>
        </section>

        <section className="section shop-section" id="shop">
          <div className="section-heading shop-heading">
            <div>
              <p className="eyebrow">Live catalogue</p>
              <h2>Shop dynamic products from your backend.</h2>
            </div>
            <form className="api-form" onSubmit={saveApiUrl}>
              <label htmlFor="apiUrl">API</label>
              <input id="apiUrl" value={apiDraft} onChange={(event) => setApiDraft(event.target.value)} />
              <button type="submit">Save</button>
            </form>
          </div>

          <div className="shop-tools">
            <label className="search-box">
              <span>Search</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search chains, rings, earrings..."
              />
            </label>
            <div className="category-tabs" aria-label="Product categories">
              {categories.map((category) => (
                <button
                  className={category === selectedCategory ? "active" : ""}
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="status-message">{status}</div>
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <img
                  className="product-image"
                  src={product.image || fallbackImage}
                  alt={product.name}
                  loading="lazy"
                />
                <div className="product-body">
                  <div className="product-meta">
                    <span>{product.category}</span>
                    <span>{Number(product.stock || 0) > 0 ? `${product.stock} in stock` : "Sold out"}</span>
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.description || product.weight || "1 gram gold plated jewellery"}</p>
                  <div className="price-row">
                    <strong>{money(product.price)}</strong>
                    {Number(product.mrp || 0) > Number(product.price || 0) ? <del>{money(product.mrp)}</del> : null}
                  </div>
                  <button
                    type="button"
                    disabled={Number(product.stock || 0) <= 0}
                    onClick={() => addToCart(product)}
                  >
                    {Number(product.stock || 0) > 0 ? "Add to cart" : "Sold out"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="promise-band" id="promise">
          <div>
            <p className="eyebrow">The Sister Gold promise</p>
            <h2>Built for trust before checkout.</h2>
          </div>
          <div className="promise-list">
            <article><strong>Server SEO first</strong><span>Next.js metadata, schema, sitemap, and robots routes are included.</span></article>
            <article><strong>Fast dynamic catalogue</strong><span>Initial products render from the backend with client refresh controls.</span></article>
            <article><strong>Order-ready cart</strong><span>Customers can submit order requests directly to the Django API.</span></article>
          </div>
        </section>
      </main>

      <footer className="footer" id="contact">
        <div>
          <strong>Sister Gold</strong>
          <p>1 gram gold plated jewellery for daily wear, gifting, and festive shopping.</p>
        </div>
        <div><span>Call / WhatsApp</span><a href="tel:+919999999999">+91 99999 99999</a></div>
        <div><span>Email</span><a href="mailto:orders@sistergold.example">orders@sistergold.example</a></div>
      </footer>

      <aside className={`cart-drawer ${cartOpen ? "open" : ""}`} aria-hidden={!cartOpen}>
        <div className="cart-panel" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <div className="cart-header">
            <h2>Your Cart</h2>
            <button type="button" onClick={() => setCartOpen(false)}>Close</button>
          </div>
          <div className="cart-items">
            {cart.length ? (
              <>
                {cart.map((item) => (
                  <article className="cart-line" key={item.productId}>
                    <img src={item.image} alt={item.name} />
                    <div>
                      <h3>{item.name}</h3>
                      <p>{money(item.price)}</p>
                      <div className="qty-row">
                        <button className="qty-button" type="button" onClick={() => changeQuantity(item.productId, -1)}>-</button>
                        <strong>{item.quantity}</strong>
                        <button className="qty-button" type="button" onClick={() => changeQuantity(item.productId, 1)}>+</button>
                      </div>
                    </div>
                  </article>
                ))}
                <div className="cart-total"><span>Total</span><span>{money(cartTotal)}</span></div>
              </>
            ) : (
              <p>Your cart is empty.</p>
            )}
          </div>
          <form className="checkout-form" onSubmit={submitOrder}>
            <h3>Customer details</h3>
            <input name="name" placeholder="Customer name" required />
            <input name="phone" placeholder="Phone number" required />
            <textarea name="address" placeholder="Delivery address" rows="3" required />
            <button type="submit">Place order request</button>
            <p className="checkout-message">{checkoutMessage}</p>
          </form>
        </div>
      </aside>
    </>
  );
}
