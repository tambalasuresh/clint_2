import { useEffect, useMemo, useState } from "react";
import {
  BadgeIndianRupee,
  Boxes,
  Loader2,
  PackageCheck,
  Plus,
  RefreshCcw,
  Save,
  Search,
  ServerCog,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { DEFAULT_API_BASE_URL, createApi } from "./api";

const emptyProduct = {
  name: "",
  category: "Chains",
  price: "",
  mrp: "",
  stock: "",
  weight: "1 gram gold plated",
  image: "",
  description: "",
  featured: false,
  tags: "",
};

const orderStatuses = ["processing", "packed", "shipped", "delivered", "cancelled"];
const apiStorageKey = "sister-gold-api-base-url";

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function normalizeProduct(form) {
  return {
    ...form,
    price: Number(form.price || 0),
    mrp: Number(form.mrp || form.price || 0),
    stock: Number(form.stock || 0),
    featured: Boolean(form.featured),
    tags: String(form.tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };
}

export default function App() {
  const [apiBaseUrl, setApiBaseUrl] = useState(() => localStorage.getItem(apiStorageKey) || DEFAULT_API_BASE_URL);
  const [apiUrlDraft, setApiUrlDraft] = useState(apiBaseUrl);
  const api = useMemo(() => createApi(apiBaseUrl), [apiBaseUrl]);
  const [metrics, setMetrics] = useState({ revenue: 0, products: 0, orders: 0, lowStock: 0 });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [nextMetrics, nextProducts, nextOrders] = await Promise.all([
        api.metrics(),
        api.products(),
        api.orders(),
      ]);
      setMetrics(nextMetrics);
      setProducts(nextProducts);
      setOrders(nextOrders);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [api]);

  function saveApiUrl(event) {
    event.preventDefault();
    const nextUrl = apiUrlDraft.trim() || DEFAULT_API_BASE_URL;
    localStorage.setItem(apiStorageKey, nextUrl);
    setApiBaseUrl(nextUrl);
  }

  function resetApiUrl() {
    localStorage.removeItem(apiStorageKey);
    setApiUrlDraft(DEFAULT_API_BASE_URL);
    setApiBaseUrl(DEFAULT_API_BASE_URL);
  }

  const filteredProducts = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) {
      return products;
    }
    return products.filter((product) =>
      [product.name, product.category, product.description, product.weight]
        .join(" ")
        .toLowerCase()
        .includes(text)
    );
  }, [products, query]);

  function editProduct(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      category: product.category || "",
      price: product.price || "",
      mrp: product.mrp || "",
      stock: product.stock || "",
      weight: product.weight || "1 gram gold plated",
      image: product.image || "",
      description: product.description || "",
      featured: Boolean(product.featured),
      tags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyProduct);
  }

  async function saveProduct(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = normalizeProduct(form);
      if (editingId) {
        await api.updateProduct(editingId, payload);
      } else {
        await api.createProduct(payload);
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(id) {
    setError("");
    try {
      await api.deleteProduct(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeOrderStatus(id, status) {
    setError("");
    try {
      const updated = await api.updateOrderStatus(id, status);
      setOrders((current) => current.map((order) => (order.id === id ? updated : order)));
      setMetrics((current) => ({ ...current }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-ink">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-gold">Sister Gold</p>
            <h1 className="text-2xl font-semibold tracking-normal">Store Dashboard</h1>
          </div>
          <div className="flex w-full flex-col gap-3 lg:w-auto lg:items-end">
            <form onSubmit={saveApiUrl} className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
              <span className="inline-flex h-10 items-center rounded-md border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-600">
                API
              </span>
              <label className="relative block min-w-0 flex-1 sm:w-80">
                <ServerCog className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                <input
                  value={apiUrlDraft}
                  onChange={(event) => setApiUrlDraft(event.target.value)}
                  className="h-10 w-full rounded-md border border-stone-200 bg-stone-50 pl-9 pr-3 text-sm outline-none focus:border-gold focus:bg-white"
                  placeholder="http://localhost:4000"
                  aria-label="API URL"
                />
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-gold px-4 text-sm font-semibold text-white transition hover:bg-[#9f7224]"
                >
                  Save API
                </button>
                <button
                  type="button"
                  onClick={resetApiUrl}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-stone-200 px-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Reset
                </button>
              </div>
            </form>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              <RefreshCcw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="space-y-6">
          {error ? (
            <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric icon={BadgeIndianRupee} label="Revenue" value={currency(metrics.revenue)} />
            <Metric icon={ShoppingBag} label="Orders" value={metrics.orders} />
            <Metric icon={Boxes} label="Products" value={metrics.products} />
            <Metric icon={PackageCheck} label="Low Stock" value={metrics.lowStock} />
          </div>

          <div className="rounded-md border border-stone-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-stone-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold">Products</h2>
              <label className="relative block w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-10 w-full rounded-md border border-stone-200 bg-stone-50 pl-9 pr-3 text-sm outline-none focus:border-gold focus:bg-white"
                  placeholder="Search products"
                />
              </label>
            </div>

            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead className="bg-stone-50 text-left text-xs uppercase text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Featured</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {loading ? (
                    <tr>
                      <td className="px-4 py-8 text-center text-stone-500" colSpan="6">
                        <Loader2 className="mx-auto mb-2 animate-spin" size={20} />
                        Loading data
                      </td>
                    </tr>
                  ) : filteredProducts.length ? (
                    filteredProducts.map((product) => (
                      <tr key={product.id} className="align-middle">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.image || "https://placehold.co/80x80/f5efe1/18130f?text=Gold"}
                              alt=""
                              className="h-12 w-12 rounded-md border border-stone-200 object-cover"
                            />
                            <div>
                              <p className="font-semibold">{product.name}</p>
                              <p className="line-clamp-1 max-w-xs text-xs text-stone-500">
                                {product.weight}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">{product.category}</td>
                        <td className="px-4 py-3 font-semibold">{currency(product.price)}</td>
                        <td className="px-4 py-3">
                          <span className={product.stock <= 5 ? "font-semibold text-rose" : ""}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="px-4 py-3">{product.featured ? "Yes" : "No"}</td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => editProduct(product)}
                              className="rounded-md border border-stone-200 px-3 py-2 text-xs font-semibold hover:bg-stone-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => removeProduct(product.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 text-rose hover:bg-rose-50"
                              aria-label="Delete product"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-4 py-8 text-center text-stone-500" colSpan="6">
                        No products found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-md border border-stone-200 bg-white">
            <div className="border-b border-stone-200 p-4">
              <h2 className="text-lg font-semibold">Orders</h2>
            </div>
            <div className="divide-y divide-stone-100">
              {orders.length ? (
                orders.map((order) => (
                  <div key={order.id} className="grid gap-3 p-4 lg:grid-cols-[1fr_160px_170px] lg:items-center">
                    <div>
                      <p className="font-semibold">
                        {order.id} - {order.customer?.name || "Customer"}
                      </p>
                      <p className="text-sm text-stone-500">
                        {order.customer?.phone} - {order.items?.length || 0} item(s)
                      </p>
                    </div>
                    <p className="font-semibold">{currency(order.total)}</p>
                    <select
                      value={order.status}
                      onChange={(event) => changeOrderStatus(order.id, event.target.value)}
                      className="h-10 rounded-md border border-stone-200 bg-stone-50 px-3 text-sm outline-none focus:border-gold focus:bg-white"
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                ))
              ) : (
                <p className="p-4 text-sm text-stone-500">No orders yet</p>
              )}
            </div>
          </div>
        </section>

        <aside className="rounded-md border border-stone-200 bg-white p-4 lg:sticky lg:top-6 lg:self-start">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{editingId ? "Update Product" : "New Product"}</h2>
            {editingId ? (
              <button type="button" onClick={resetForm} className="text-sm font-semibold text-gold">
                Clear
              </button>
            ) : null}
          </div>

          <form className="space-y-3" onSubmit={saveProduct}>
            <Field label="Name">
              <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <Field label="Category">
              <input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price">
                <input required type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
              </Field>
              <Field label="MRP">
                <input type="number" min="0" value={form.mrp} onChange={(event) => setForm({ ...form, mrp: event.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Stock">
                <input required type="number" min="0" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} />
              </Field>
              <Field label="Weight">
                <input value={form.weight} onChange={(event) => setForm({ ...form, weight: event.target.value })} />
              </Field>
            </div>
            <Field label="Image URL">
              <input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} />
            </Field>
            <Field label="Description">
              <textarea rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            </Field>
            <Field label="Tags">
              <input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => setForm({ ...form, featured: event.target.checked })}
                className="h-4 w-4 accent-gold"
              />
              Featured product
            </label>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-gold px-4 text-sm font-semibold text-white transition hover:bg-[#9f7224] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : editingId ? <Save size={16} /> : <Plus size={16} />}
              {editingId ? "Update Product" : "Add Product"}
            </button>
          </form>
        </aside>
      </div>
    </main>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-md border border-stone-200 bg-white p-4">
      <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-stone-100 text-gold">
        <Icon size={20} />
      </div>
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block text-sm font-medium text-stone-700">
      <span className="mb-1 block">{label}</span>
      <div className="[&_input]:h-10 [&_input]:w-full [&_input]:rounded-md [&_input]:border [&_input]:border-stone-200 [&_input]:bg-stone-50 [&_input]:px-3 [&_input]:text-sm [&_input]:outline-none [&_input:focus]:border-gold [&_input:focus]:bg-white [&_textarea]:w-full [&_textarea]:rounded-md [&_textarea]:border [&_textarea]:border-stone-200 [&_textarea]:bg-stone-50 [&_textarea]:px-3 [&_textarea]:py-2 [&_textarea]:text-sm [&_textarea]:outline-none [&_textarea:focus]:border-gold [&_textarea:focus]:bg-white">
        {children}
      </div>
    </label>
  );
}
