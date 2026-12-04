const API_BASE_URL = "http://127.0.0.1:8000";

export async function fetchProducts(searchTerm = "") {
  const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/products${query}`);
  if (!response.ok) {
    throw new Error("Unable to load products");
  }
  return response.json();
}

export async function updateProductStock(productId, stockQuantity) {
  const response = await fetch(`${API_BASE_URL}/api/products/${productId}/stock`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stock_quantity: stockQuantity }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = body?.detail;
    const message = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : detail;
    throw new Error(message || "Unable to update product stock");
  }

  return response.json();
}
