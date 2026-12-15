
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  X,
  Pencil,
  Trash2,
  RefreshCw,
  Package,
  Filter,
  Boxes,
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./Products.css";

function Products() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    category: "",
  });

  const fetchProducts = async () => {
    setError("");

    try {
      const response = await api.get("/products/");
      setProducts(response.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = [
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      quantity: "",
      category: "",
    });

    setEditingProduct(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setEditingProduct(null);
    setFormData({
      name: "",
      description: "",
      price: "",
      quantity: "",
      category: "",
    });
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const productData = {
      ...formData,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
    };

    try {
      if (editingProduct) {
        await api.patch(
          `/products/${editingProduct.id}`,
          productData
        );
      } else {
        await api.post("/products/", productData);
      }

      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          (editingProduct
            ? "Failed to update product"
            : "Failed to add product")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      quantity: product.quantity,
      category: product.category,
    });

    setShowForm(true);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (productId) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setDeletingId(productId);
    setError("");

    try {
      await api.delete(`/products/${productId}`);
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to delete product"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const getStockStatus = (quantity) => {
    if (quantity === 0) {
      return { label: "Out of Stock", className: "out-stock" };
    }

    if (quantity <= 3) {
      return { label: "Low Stock", className: "low-stock" };
    }

    return { label: "In Stock", className: "in-stock" };
  };

  if (loading) {
    return (
      <div className="products-state">
        <RefreshCw className="products-loading-icon" size={27} />
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <span className="products-eyebrow">INVENTORY MANAGEMENT</span>
          <h1>Products</h1>
          <p>Manage and monitor all your inventory products.</p>
        </div>

        <div className="products-actions">
          <button
            className="refresh-product-btn"
            onClick={fetchProducts}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            className="add-product-btn"
            onClick={showForm ? resetForm : openAddForm}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Add Product"}
          </button>
        </div>
      </div>

      {error && (
        <div className="products-error">
          {error}
        </div>
      )}

      {showForm && (
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="product-form-header">
            <div className="product-form-icon">
              <Package size={21} />
            </div>
            <div>
              <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
              <p>
                {editingProduct
                  ? "Update the product information below."
                  : "Enter the details to add a new product."}
              </p>
            </div>
          </div>

          <div className="product-form-grid">
            <div className="product-field">
              <label>Product Name</label>
              <input
                name="name"
                placeholder="Enter product name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="product-field">
              <label>Category</label>
              <input
                name="category"
                placeholder="Enter category"
                value={formData.category}
                onChange={handleChange}
                required
              />
            </div>

            <div className="product-field product-field-full">
              <label>Description</label>
              <input
                name="description"
                placeholder="Enter product description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="product-field">
              <label>Price (Rs.)</label>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter price"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="product-field">
              <label>Quantity</label>
              <input
                name="quantity"
                type="number"
                min="0"
                placeholder="Enter quantity"
                value={formData.quantity}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="product-form-actions">
            <button type="button" className="form-cancel-btn" onClick={resetForm}>
              Cancel
            </button>

            <button type="submit" className="form-save-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingProduct
                  ? "Update Product"
                  : "Save Product"}
            </button>
          </div>
        </form>
      )}

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search products by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="clear-search-btn"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="products-filter">
          <Filter size={17} />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="products-summary">
        <div className="products-summary-icon">
          <Boxes size={21} />
        </div>
        <div>
          <h3>{filteredProducts.length} Products</h3>
          <p>Showing matching inventory products</p>
        </div>
      </div>

      <div className="products-table-wrapper">
        <table className="products-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Stock Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => {
                const stock = getStockStatus(product.quantity);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="product-name-cell">
                        <div className="product-row-icon">
                          <Package size={18} />
                        </div>
                        <span>{product.name}</span>
                      </div>
                    </td>

                    <td>
                      <span className="product-category">
                        {product.category}
                      </span>
                    </td>

                    <td className="product-price">
                      Rs. {Number(product.price).toLocaleString("en-PK")}
                    </td>

                    <td className="product-quantity">
                      {product.quantity}
                    </td>

                    <td>
                      <span className={`stock-badge ${stock.className}`}>
                        {stock.label}
                      </span>
                    </td>

                    <td>
                      <div className="product-row-actions">
                        <button
                          className="edit-product-btn"
                          onClick={() => handleEdit(product)}
                          title="Edit product"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        {isAdmin && (
                          <button
                            className="delete-product-btn"
                            onClick={() => handleDelete(product.id)}
                            disabled={deletingId === product.id}
                            title="Delete product"
                          >
                            <Trash2 size={15} />
                            {deletingId === product.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" className="no-products">
                  <Package size={32} />
                  <h3>No products found</h3>
                  <p>Try another search or add a new product.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="products-total">
        Showing <strong>{filteredProducts.length}</strong> of{" "}
        <strong>{products.length}</strong> products
      </div>
    </div>
  );
}

export default Products;
