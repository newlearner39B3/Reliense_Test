import React, { useEffect, useState } from "react";
import { fetchProducts, updateProductStock } from "./api.js";

export default function App() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [stockInputs, setStockInputs] = useState({});
  const [orderQuantities, setOrderQuantities] = useState({});
  const [stockError, setStockError] = useState("");
  const [stockMessage, setStockMessage] = useState("");
  const [updatingProductId, setUpdatingProductId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        const result = await fetchProducts(searchTerm);
        if (isMounted) {
          setProducts(result);
          setErrorMessage("");
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(error.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      isMounted = false;
    };
  }, [searchTerm]);

  async function handleStockUpdate(event, productId) {
    event.preventDefault();
    const input = stockInputs[productId] ?? String(
      products.find((product) => product.id === productId)?.stock_quantity ?? "",
    );
    const quantity = Number(input);

    setStockError("");
    setStockMessage("");
    if (input.trim() === "" || !Number.isSafeInteger(quantity) || quantity < 0) {
      setStockError("Enter a whole number of 0 or greater.");
      return;
    }

    try {
      setUpdatingProductId(productId);
      const updatedProduct = await updateProductStock(productId, quantity);
      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === updatedProduct.id ? updatedProduct : product,
        ),
      );
      setStockInputs((currentInputs) => ({
        ...currentInputs,
        [productId]: String(updatedProduct.stock_quantity),
      }));
      setStockMessage(`Stock updated for ${updatedProduct.name}.`);
    } catch (error) {
      setStockError(error.message);
    } finally {
      setUpdatingProductId(null);
    }
  }

  async function handleOrderMore(event, product) {
    event.preventDefault();
    const input = orderQuantities[product.id] ?? "";
    const quantity = Number(input);

    setStockError("");
    setStockMessage("");
    if (input.trim() === "" || !Number.isSafeInteger(quantity) || quantity <= 0) {
      setStockError("Enter a whole number greater than 0 to order.");
      return;
    }

    const newStockQuantity = product.stock_quantity + quantity;
    if (!Number.isSafeInteger(newStockQuantity)) {
      setStockError("The resulting stock quantity is too large.");
      return;
    }

    try {
      setUpdatingProductId(product.id);
      const updatedProduct = await updateProductStock(product.id, newStockQuantity);
      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.id === updatedProduct.id ? updatedProduct : item,
        ),
      );
      setStockInputs((currentInputs) => ({
        ...currentInputs,
        [product.id]: String(updatedProduct.stock_quantity),
      }));
      setOrderQuantities((currentQuantities) => ({
        ...currentQuantities,
        [product.id]: "",
      }));
      setStockMessage(
        `Added ${quantity} ${quantity === 1 ? "unit" : "units"} to ${updatedProduct.name}. Available stock is now ${updatedProduct.stock_quantity}.`,
      );
    } catch (error) {
      setStockError(error.message);
    } finally {
      setUpdatingProductId(null);
    }
  }

  return (
    <main style={{ fontFamily: "Arial, sans-serif", margin: "2rem auto", maxWidth: 900, padding: "0 1rem" }}>
      <h1>Reliance Digital – Store Operations</h1>
      <p>Product catalogue and inventory overview</p>

      <label htmlFor="product-search">Search products</label>
      <input
        id="product-search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search by product name"
        style={{ display: "block", margin: "0.5rem 0 1.5rem", padding: "0.6rem", width: "min(100%, 360px)" }}
      />

      {isLoading && <p>Loading products...</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {stockError && <p role="alert">{stockError}</p>}
      {stockMessage && <p role="status">{stockMessage}</p>}

      {!isLoading && !errorMessage && (
        <table cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Product</th>
              <th align="left">Category</th>
              <th align="right">Price (INR)</th>
              <th align="right">Available stock</th>
              <th align="left">Manage stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} style={{ borderTop: "1px solid #ddd" }}>
                <td>{product.name}</td>
                <td>{product.category}</td>
                <td align="right">{product.price.toLocaleString("en-IN")}</td>
                <td align="right">{product.stock_quantity}</td>
                <td>
                  <form onSubmit={(event) => handleStockUpdate(event, product.id)}>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={stockInputs[product.id] ?? product.stock_quantity}
                      onChange={(event) =>
                        setStockInputs((currentInputs) => ({
                          ...currentInputs,
                          [product.id]: event.target.value,
                        }))
                      }
                      aria-label={`Stock quantity for ${product.name}`}
                    />{" "}
                    <button type="submit" disabled={updatingProductId === product.id}>
                      {updatingProductId === product.id ? "Saving..." : "Update"}
                    </button>
                  </form>
                  <form
                    onSubmit={(event) => handleOrderMore(event, product)}
                    style={{ marginTop: "0.5rem" }}
                  >
                    <label>
                      <span>Order more: </span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={orderQuantities[product.id] ?? ""}
                        onChange={(event) =>
                          setOrderQuantities((currentQuantities) => ({
                            ...currentQuantities,
                            [product.id]: event.target.value,
                          }))
                        }
                        aria-label={`Additional units to order for ${product.name}`}
                      />
                    </label>{" "}
                    <button type="submit" disabled={updatingProductId === product.id}>
                      {updatingProductId === product.id ? "Saving..." : "Order more"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!isLoading && !errorMessage && products.length === 0 && <p>No products found.</p>}
    </main>
  );
}
