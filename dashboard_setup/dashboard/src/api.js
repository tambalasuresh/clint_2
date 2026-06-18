export const DEFAULT_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

function cleanBaseUrl(baseUrl) {
  return String(baseUrl || DEFAULT_API_BASE_URL).trim().replace(/\/+$/, "");
}

async function request(baseUrl, path, options = {}) {
  const response = await fetch(`${cleanBaseUrl(baseUrl)}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with ${response.status}`;
    try {
      const error = await response.json();
      message = error.message || message;
    } catch {
      // Keep the status-based message when the response is not JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function createApi(baseUrl) {
  const apiBaseUrl = cleanBaseUrl(baseUrl);

  return {
    baseUrl: apiBaseUrl,
    metrics: () => request(apiBaseUrl, "/metrics/"),
    products: () => request(apiBaseUrl, "/products/"),
    orders: () => request(apiBaseUrl, "/orders/"),
    createProduct: (payload) =>
      request(apiBaseUrl, "/products/", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    updateProduct: (id, payload) =>
      request(apiBaseUrl, `/products/${id}/`, {
        method: "PUT",
        body: JSON.stringify(payload),
      }),
    deleteProduct: (id) =>
      request(apiBaseUrl, `/products/${id}/`, {
        method: "DELETE",
      }),
    updateOrderStatus: (id, status) =>
      request(apiBaseUrl, `/orders/${id}/status/`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
  };
}
