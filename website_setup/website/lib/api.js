export const DEFAULT_API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export const fallbackProducts = [
  {
    id: "demo-chain",
    name: "Classic Daily Chain",
    category: "Chains",
    price: 1299,
    mrp: 1599,
    stock: 12,
    weight: "1 gram gold plated",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80",
    description: "A lightweight daily chain with a warm gold finish.",
    featured: true,
    tags: ["chain", "daily wear"],
  },
  {
    id: "demo-earring",
    name: "Festive Drop Earrings",
    category: "Earrings",
    price: 899,
    mrp: 1199,
    stock: 8,
    weight: "1 gram gold plated",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80",
    description: "Gift-ready earrings for family functions and celebrations.",
    featured: true,
    tags: ["earrings", "gift"],
  },
  {
    id: "demo-bangle",
    name: "Temple Polish Bangle",
    category: "Bangles",
    price: 1499,
    mrp: 1899,
    stock: 5,
    weight: "1 gram gold plated",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80",
    description: "A festive bangle with traditional styling and soft shine.",
    featured: false,
    tags: ["bangle", "festive"],
  },
];

export async function getProducts(baseUrl = DEFAULT_API_BASE_URL) {
  try {
    const response = await fetch(`${String(baseUrl).replace(/\/+$/, "")}/products/`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Products API returned ${response.status}`);
    }

    return response.json();
  } catch {
    return fallbackProducts;
  }
}
