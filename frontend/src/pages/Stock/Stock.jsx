
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Boxes,
  Package,
  X,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./Stock.css";

function Stock() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [stockProduct, setStockProduct] = useState(null);
  const [stockQuantity, setStockQuantity] = useState("");
  const [updatingStock, setUpdatingStock] = useState(false);

  const fetchProducts = async () => {
    setError("");

    try {
      const response = await api.get("/products/");
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load stock"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenStock = (product) => {
    setStockProduct(product);
    setStockQuantity(String(product.quantity));
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const closeStockForm = () => {
    setStockProduct(null);
    setStockQuantity("");
  };

  const handleStockUpdate = async (e) => {
    e.preventDefault();

    if (!isAdmin || !stockProduct) return;

    setUpdatingStock(true);
    setError("");

    try {
      await api.patch(
        `/products/${stockProduct.id}/stock`,
        {
          quantity: Number(stockQuantity),
        }
      );

      closeStockForm();
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to update stock"
      );
    } finally {
      setUpdatingStock(false);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockCount = products.filter(
    (product) => product.quantity > 0 && product.quantity <= 3
  ).length;

  const outOfStockCount = products.filter(
    (product) => product.quantity === 0
  ).length;

  const totalQuantity = products.reduce(
    (total, product) => total + product.quantity,
    0
  );

  const getStockStatus = (quantity) => {
    if (quantity === 0) {
      return {
        label: "Out of Stock",
        className: "out-stock",
      };
    }

    if (quantity <= 3) {
      return {
        label: "Low Stock",
        className: "low-stock",
      };
    }

    return {
      label: "In Stock",
      className: "in-stock",
    };
  };

  if (loading) {
    return (
      <div className="stock-state">
        <RefreshCw className="stock-loading-icon" size={27} />
        <p>Loading stock...</p>
      </div>
    );
  }

  return (
    <div className="stock-page">
      <div className="stock-header">
        <div>
          <span className="stock-eyebrow">
            INVENTORY MANAGEMENT
          </span>
          <h1>Stock Management</h1>
          <p>Monitor stock levels and manage product quantities.</p>
        </div>

        <button
          className="stock-refresh-btn"
          onClick={fetchProducts}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="stock-error">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      <div className="stock-summary">
        <div className="stock-summary-card">
          <div className="stock-summary-icon green">
            <Package size={22} />
          </div>
          <div>
            <span>Total Products</span>
            <h2>{products.length}</h2>
            <p>Products in inventory</p>
          </div>
        </div>

        <div className="stock-summary-card">
          <div className="stock-summary-icon orange">
            <TrendingDown size={22} />
          </div>
          <div>
            <span>Low Stock Products</span>
            <h2>{lowStockCount}</h2>
            <p>Products needing attention</p>
          </div>
        </div>

        <div className="stock-summary-card">
          <div className="stock-summary-icon red">
            <AlertTriangle size={22} />
          </div>
          <div>
            <span>Out of Stock</span>
            <h2>{outOfStockCount}</h2>
            <p>Products unavailable</p>
          </div>
        </div>

        <div className="stock-summary-card">
          <div className="stock-summary-icon purple">
            <Boxes size={22} />
          </div>
          <div>
            <span>Total Stock Units</span>
            <h2>{totalQuantity.toLocaleString("en-PK")}</h2>
            <p>Available inventory units</p>
          </div>
        </div>
      </div>

      {isAdmin && stockProduct && (
        <form
          className="stock-update-form"
          onSubmit={handleStockUpdate}
        >
          <div className="stock-form-heading">
            <div className="stock-form-title">
              <div className="stock-form-icon">
                <Boxes size={21} />
              </div>
              <div>
                <h2>Update Product Stock</h2>
                <p>Change the available quantity of this product.</p>
              </div>
            </div>

            <button
              type="button"
              className="stock-close-btn"
              onClick={closeStockForm}
              aria-label="Close stock form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="stock-product-info">
            <span>Selected Product</span>
            <strong>{stockProduct.name}</strong>
            <span>
              Current Quantity: <strong>{stockProduct.quantity}</strong>
            </span>
          </div>

          <div className="stock-form-field">
            <label>New Stock Quantity</label>
            <input
              type="number"
              min="0"
              placeholder="Enter new stock quantity"
              value={stockQuantity}
              onChange={(e) => setStockQuantity(e.target.value)}
              required
            />
          </div>

          <div className="stock-form-actions">
            <button
              type="button"
              className="stock-cancel-btn"
              onClick={closeStockForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="stock-submit-btn"
              disabled={updatingStock}
            >
              {updatingStock ? "Updating..." : "Update Stock"}
            </button>
          </div>
        </form>
      )}

      <div className="stock-toolbar">
        <div>
          <h2>Product Stock List</h2>
          <p>Check the current availability of your products.</p>
        </div>

        <div className="stock-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="stock-clear-btn"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="stock-table-wrapper">
        <table className="stock-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Available Quantity</th>
              <th>Stock Status</th>
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>

          <tbody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => {
                const stock = getStockStatus(product.quantity);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="stock-product-name">
                        <div className="stock-product-icon">
                          <Package size={18} />
                        </div>
                        <span>{product.name}</span>
                      </div>
                    </td>

                    <td>
                      <span className="stock-category">
                        {product.category}
                      </span>
                    </td>

                    <td className="stock-price">
                      Rs. {Number(product.price).toLocaleString("en-PK")}
                    </td>

                    <td className="stock-quantity">
                      {product.quantity}
                    </td>

                    <td>
                      <span className={`stock-badge ${stock.className}`}>
                        {stock.className === "in-stock" && (
                          <CheckCircle size={13} />
                        )}
                        {stock.className !== "in-stock" && (
                          <AlertTriangle size={13} />
                        )}
                        {stock.label}
                      </span>
                    </td>

                    {isAdmin && (
                      <td>
                        <button
                          className="stock-update-btn"
                          onClick={() => handleOpenStock(product)}
                        >
                          <Boxes size={15} />
                          Update Stock
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={isAdmin ? 6 : 5}
                  className="stock-empty"
                >
                  <Package size={32} />
                  <h3>No products found</h3>
                  <p>Try searching with another product name.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="stock-total">
        Showing <strong>{filteredProducts.length}</strong> of{" "}
        <strong>{products.length}</strong> products
      </div>
    </div>
  );
}

export default Stock;
