const DEFAULT_API_BASE_URL = "http://localhost:8000";
const apiStorageKey = "sister-gold-website-api-base-url";
const fallbackImage = "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=700&q=80";

const state = {
  apiBaseUrl: localStorage.getItem(apiStorageKey) || DEFAULT_API_BASE_URL,
  products: [],
  selectedCategory: "All",
  search: "",
  cart: [],
};

const productGrid = document.getElementById("productGrid");
const statusMessage = document.getElementById("statusMessage");
const categoryTabs = document.getElementById("categoryTabs");
const searchInput = document.getElementById("searchInput");
const apiForm = document.getElementById("apiForm");
const apiUrl = document.getElementById("apiUrl");
const productCount = document.getElementById("productCount");
const cartOpenButton = document.getElementById("cartOpenButton");
const cartCloseButton = document.getElementById("cartCloseButton");
const cartDrawer = document.getElementById("cartDrawer");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutMessage = document.getElementById("checkoutMessage");

apiUrl.value = state.apiBaseUrl;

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

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function fetchProducts() {
  statusMessage.textContent = "Loading products...";
  try {
    const response = await fetch(`${cleanBaseUrl(state.apiBaseUrl)}/products/`);
    if (!response.ok) {
      throw new Error(`API returned ${response.status}`);
    }
    state.products = await response.json();
    productCount.textContent = `${state.products.length}+`;
    renderCategories();
    renderProducts();
    updateProductSchema();
  } catch (error) {
    productGrid.innerHTML = "";
    statusMessage.textContent = `Could not load products from ${state.apiBaseUrl}. Check API URL and backend server.`;
  }
}

function filteredProducts() {
  const query = state.search.trim().toLowerCase();
  return state.products.filter((product) => {
    const categoryMatch = state.selectedCategory === "All" || product.category === state.selectedCategory;
    const queryMatch =
      !query ||
      [product.name, product.category, product.description, product.weight, (product.tags || []).join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(query);
    return categoryMatch && queryMatch;
  });
}

function renderCategories() {
  const categories = ["All", ...new Set(state.products.map((product) => product.category).filter(Boolean))];
  categoryTabs.innerHTML = categories
    .map(
      (category) =>
        `<button type="button" class="${category === state.selectedCategory ? "active" : ""}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`
    )
    .join("");
}

function renderProducts() {
  const products = filteredProducts();
  statusMessage.textContent = products.length ? `${products.length} product(s) available` : "No products found";
  productGrid.innerHTML = products
    .map((product) => {
      const image = product.image || fallbackImage;
      const stockText = Number(product.stock || 0) > 0 ? `${product.stock} in stock` : "Sold out";
      return `
        <article class="product-card" itemscope itemtype="https://schema.org/Product">
          <img class="product-image" src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" loading="lazy" itemprop="image" />
          <div class="product-body">
            <div class="product-meta">
              <span>${escapeHtml(product.category)}</span>
              <span>${escapeHtml(stockText)}</span>
            </div>
            <h3 itemprop="name">${escapeHtml(product.name)}</h3>
            <p itemprop="description">${escapeHtml(product.description || product.weight || "1 gram gold plated jewellery")}</p>
            <div class="price-row" itemprop="offers" itemscope itemtype="https://schema.org/Offer">
              <strong>${money(product.price)}</strong>
              ${Number(product.mrp || 0) > Number(product.price || 0) ? `<del>${money(product.mrp)}</del>` : ""}
              <meta itemprop="priceCurrency" content="INR" />
              <meta itemprop="price" content="${Number(product.price || 0)}" />
              <link itemprop="availability" href="https://schema.org/${Number(product.stock || 0) > 0 ? "InStock" : "OutOfStock"}" />
            </div>
            <button type="button" data-add-cart="${escapeHtml(product.id)}" ${Number(product.stock || 0) <= 0 ? "disabled" : ""}>
              ${Number(product.stock || 0) > 0 ? "Add to cart" : "Sold out"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function updateProductSchema() {
  const oldNode = document.getElementById("dynamicProductSchema");
  if (oldNode) {
    oldNode.remove();
  }

  const products = state.products.slice(0, 12).map((product) => ({
    "@type": "Product",
    name: product.name,
    image: product.image || fallbackImage,
    description: product.description || product.weight,
    category: product.category,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: Number(product.price || 0),
      availability: Number(product.stock || 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  }));

  const node = document.createElement("script");
  node.type = "application/ld+json";
  node.id = "dynamicProductSchema";
  node.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: product,
    })),
  });
  document.head.appendChild(node);
}

function addToCart(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) {
    return;
  }
  const existing = state.cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image || fallbackImage,
      quantity: 1,
    });
  }
  renderCart();
  openCart();
}

function renderCart() {
  const totalQuantity = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = state.cart.reduce((sum, item) => sum + item.quantity * Number(item.price || 0), 0);
  cartCount.textContent = totalQuantity;

  if (!state.cart.length) {
    cartItems.innerHTML = `<p>Your cart is empty.</p>`;
    return;
  }

  cartItems.innerHTML = `
    ${state.cart
      .map(
        (item) => `
          <article class="cart-line">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
            <div>
              <h3>${escapeHtml(item.name)}</h3>
              <p>${money(item.price)}</p>
              <div class="qty-row">
                <button class="qty-button" type="button" data-qty="${escapeHtml(item.productId)}" data-step="-1">-</button>
                <strong>${item.quantity}</strong>
                <button class="qty-button" type="button" data-qty="${escapeHtml(item.productId)}" data-step="1">+</button>
              </div>
            </div>
          </article>
        `
      )
      .join("")}
    <div class="cart-total">
      <span>Total</span>
      <span>${money(total)}</span>
    </div>
  `;
}

function changeQuantity(productId, step) {
  const item = state.cart.find((cartItem) => cartItem.productId === productId);
  if (!item) {
    return;
  }
  item.quantity += step;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((cartItem) => cartItem.productId !== productId);
  }
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

async function submitOrder(event) {
  event.preventDefault();
  checkoutMessage.textContent = "";
  if (!state.cart.length) {
    checkoutMessage.textContent = "Add at least one product first.";
    return;
  }

  const formData = new FormData(checkoutForm);
  const payload = {
    customer: {
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: formData.get("address"),
    },
    items: state.cart.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
  };

  try {
    const response = await fetch(`${cleanBaseUrl(state.apiBaseUrl)}/orders/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Order failed");
    }
    state.cart = [];
    checkoutForm.reset();
    renderCart();
    checkoutMessage.textContent = `Order request created: ${data.id}`;
    await fetchProducts();
  } catch (error) {
    checkoutMessage.textContent = error.message;
  }
}

apiForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.apiBaseUrl = cleanBaseUrl(apiUrl.value);
  apiUrl.value = state.apiBaseUrl;
  localStorage.setItem(apiStorageKey, state.apiBaseUrl);
  fetchProducts();
});

categoryTabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) {
    return;
  }
  state.selectedCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

document.querySelectorAll("[data-category-link]").forEach((link) => {
  link.addEventListener("click", () => {
    state.selectedCategory = link.dataset.categoryLink;
    renderCategories();
    renderProducts();
  });
});

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-cart]");
  if (button) {
    addToCart(button.dataset.addCart);
  }
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-qty]");
  if (button) {
    changeQuantity(button.dataset.qty, Number(button.dataset.step));
  }
});

cartOpenButton.addEventListener("click", openCart);
cartCloseButton.addEventListener("click", closeCart);
cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) {
    closeCart();
  }
});
checkoutForm.addEventListener("submit", submitOrder);

renderCart();
fetchProducts();
