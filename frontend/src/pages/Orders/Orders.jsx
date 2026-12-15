
import { useEffect, useState } from "react";
import {
  Plus,
  X,
  Eye,
  Pencil,
  Search,
  Ban,
  Package,
  RefreshCw,
  ShoppingCart,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";

import api from "../../services/api";
import "./Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Search and Filter
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);

  const role = sessionStorage.getItem("user_role");
  const isAdmin = role === "admin";

  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    shipping_address: "",
    items: [{ product_id: "", quantity: 1 }],
  });

  const [editData, setEditData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    shipping_address: "",
  });

  // Fetch paginated orders
  const fetchOrders = async (
    currentPage = page,
    currentSearch = search,
    currentStatus = statusFilter
  ) => {
    setError("");

    try {
      const response = await api.get("/order/", {
        params: {
          page: currentPage,
          limit,
          search: currentSearch.trim() || undefined,
          status_filter:
            currentStatus === "All" ? undefined : currentStatus,
        },
      });

      const data = response.data;

      setOrders(data.orders || []);
      setTotalOrders(data.total || 0);
      setTotalPages(data.total_pages || 0);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // Fetch products
  const fetchProducts = async () => {
    try {
      const response = await api.get("/products/");
      setProducts(response.data.products || []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load products");
    }
  };

  const refreshData = async () => {
    await Promise.all([
      fetchOrders(page, search, statusFilter),
      fetchProducts(),
    ]);
  };

  // Initial products loading
  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch orders when page, search or filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders(page, search, statusFilter);
    }, 300);

    return () => clearTimeout(timer);
  }, [page, search, statusFilter]);

  // Reset form
  const resetForm = () => {
    setFormData({
      customer_name: "",
      customer_email: "",
      customer_phone: "",
      shipping_address: "",
      items: [{ product_id: "", quantity: 1 }],
    });

    setShowForm(false);
  };

  const closePanels = () => {
    setShowForm(false);
    setEditingOrder(null);
    setSelectedOrder(null);
  };

  // Form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items];

    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value,
    };

    setFormData({
      ...formData,
      items: updatedItems,
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_id: "", quantity: 1 }],
    });
  };

  const removeItem = (index) => {
    if (formData.items.length === 1) return;

    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  // Create order
  const handleCreateOrder = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        shipping_address: formData.shipping_address,
        items: formData.items.map((item) => ({
          product_id: item.product_id,
          quantity: Number(item.quantity),
        })),
      };

      await api.post("/order/", payload);

      resetForm();
      setPage(1);

      await fetchProducts();
      await fetchOrders(1, search, statusFilter);

      setSuccess("Order created successfully!");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create order");
    } finally {
      setSaving(false);
    }
  };

  // View order
  const handleView = async (orderId) => {
    setError("");
    setSuccess("");

    try {
      const response = await api.get(`/order/${orderId}`);

      setSelectedOrder(response.data);
      setShowForm(false);
      setEditingOrder(null);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load order details"
      );
    }
  };

  // Edit order
  const handleEdit = (order) => {
    setEditingOrder(order);
    setShowForm(false);
    setSelectedOrder(null);
    setError("");
    setSuccess("");

    setEditData({
      customer_name: order.customer_name || "",
      customer_email: order.customer_email || "",
      customer_phone: order.customer_phone || "",
      shipping_address: order.shipping_address || "",
    });
  };

  // Update order
  const handleUpdate = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await api.patch(`/order/${editingOrder.id}`, editData);

      setEditingOrder(null);
      await fetchOrders(page, search, statusFilter);

      setSuccess("Order details updated successfully!");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update order");
    } finally {
      setSaving(false);
    }
  };

  // Update status
  const handleStatus = async (orderId, newStatus) => {
    setError("");
    setSuccess("");

    try {
      await api.patch(`/order/${orderId}/status`, {
        status: newStatus,
      });

      await fetchOrders(page, search, statusFilter);

      if (selectedOrder?.id === orderId) {
        await handleView(orderId);
      }

      setSuccess("Order status updated successfully!");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update status");
      await fetchOrders(page, search, statusFilter);
    }
  };

  // Cancel order
  const handleCancel = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order? Stock will be restored."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.patch(`/order/${orderId}/cancel`, {});

      await fetchOrders(page, search, statusFilter);
      await fetchProducts();

      if (selectedOrder?.id === orderId) {
        await handleView(orderId);
      }

      setSuccess("Order cancelled successfully. Stock has been restored.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to cancel order");
    }
  };

  // Status class
  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "";
  };

  // Summary counts (current page only)
  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "Cancelled"
  ).length;

  if (loading) {
    return (
      <div className="orders-loading">
        <RefreshCw size={27} className="orders-loading-icon" />
        <p>Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="orders-page">
      {/* Header */}
      <div className="orders-header">
        <div>
          <span className="orders-eyebrow">SALES MANAGEMENT</span>
          <h1>Orders</h1>
          <p>Manage customer orders and track their progress.</p>
        </div>

        <div className="orders-header-actions">
          <button
            className="orders-refresh-btn"
            onClick={refreshData}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="order-add-btn"
            onClick={() => {
              const nextState = !showForm;
              closePanels();
              setShowForm(nextState);
              setError("");
              setSuccess("");
            }}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close" : "Create Order"}
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="orders-alert error">
          <AlertTriangle size={17} />
          {error}
          <button
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="orders-alert success">
          <CheckCircle size={17} />
          {success}
          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="orders-summary">
        <div className="orders-summary-card">
          <div className="orders-summary-icon green">
            <ShoppingCart size={21} />
          </div>
          <div>
            <span>Total Orders</span>
            <h2>{totalOrders}</h2>
            <p>Matching orders</p>
          </div>
        </div>

        <div className="orders-summary-card">
          <div className="orders-summary-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Orders</span>
            <h2>{pendingOrders}</h2>
            <p>On current page</p>
          </div>
        </div>

        <div className="orders-summary-card">
          <div className="orders-summary-icon purple">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Delivered Orders</span>
            <h2>{deliveredOrders}</h2>
            <p>On current page</p>
          </div>
        </div>

        <div className="orders-summary-card">
          <div className="orders-summary-icon red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Cancelled Orders</span>
            <h2>{cancelledOrders}</h2>
            <p>On current page</p>
          </div>
        </div>
      </div>

      {/* Create Order Form */}
      {showForm && (
        <form className="order-form" onSubmit={handleCreateOrder}>
          <div className="order-form-heading">
            <div>
              <h2>Create New Order</h2>
              <p>Enter customer information and select products.</p>
            </div>

            <button
              type="button"
              className="order-panel-close"
              onClick={resetForm}
            >
              <X size={19} />
            </button>
          </div>

          <h3>Customer Information</h3>

          <div className="order-form-grid">
            <div className="order-field">
              <label>Customer Name</label>
              <input
                name="customer_name"
                placeholder="Enter customer name"
                value={formData.customer_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="order-field">
              <label>Customer Email</label>
              <input
                name="customer_email"
                type="email"
                placeholder="Enter customer email"
                value={formData.customer_email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="order-field">
              <label>Customer Phone</label>
              <input
                name="customer_phone"
                placeholder="Enter phone number"
                value={formData.customer_phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="order-field">
              <label>Shipping Address</label>
              <input
                name="shipping_address"
                placeholder="Enter shipping address"
                value={formData.shipping_address}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="order-section-heading">
            <div>
              <h3>Order Items</h3>
              <p>Select products and enter their quantities.</p>
            </div>
            <span>{formData.items.length} item row(s)</span>
          </div>

          {formData.items.map((item, index) => (
            <div className="order-item-row" key={index}>
              <div className="order-field">
                <label>Product</label>
                <select
                  value={item.product_id}
                  onChange={(e) =>
                    handleItemChange(index, "product_id", e.target.value)
                  }
                  required
                >
                  <option value="">Select Product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} (Stock: {product.quantity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="order-field">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Quantity"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(index, "quantity", e.target.value)
                  }
                  required
                />
              </div>

              <button
                type="button"
                className="item-remove-btn"
                onClick={() => removeItem(index)}
                disabled={formData.items.length === 1}
                title="Remove product"
              >
                <X size={17} />
              </button>
            </div>
          ))}

          <button
            type="button"
            className="item-add-btn"
            onClick={addItem}
          >
            <Plus size={16} />
            Add Another Product
          </button>

          {products.length === 0 && (
            <p className="orders-hint">
              No products available. Add products before creating an order.
            </p>
          )}

          <div className="order-form-actions">
            <button
              type="button"
              className="order-cancel-form-btn"
              onClick={resetForm}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="order-submit-btn"
              disabled={saving || products.length === 0}
            >
              {saving ? "Creating..." : "Create Order"}
            </button>
          </div>
        </form>
      )}

      {/* Edit Order Form */}
      {editingOrder && (
        <form className="order-form" onSubmit={handleUpdate}>
          <div className="order-form-heading">
            <div>
              <h2>Edit Customer Details</h2>
              <p>Update customer information for this order.</p>
            </div>

            <button
              type="button"
              className="order-panel-close"
              onClick={() => setEditingOrder(null)}
            >
              <X size={19} />
            </button>
          </div>

          <div className="order-form-grid">
            <div className="order-field">
              <label>Customer Name</label>
              <input
                value={editData.customer_name}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    customer_name: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="order-field">
              <label>Customer Email</label>
              <input
                type="email"
                value={editData.customer_email}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    customer_email: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="order-field">
              <label>Customer Phone</label>
              <input
                value={editData.customer_phone}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    customer_phone: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="order-field">
              <label>Shipping Address</label>
              <input
                value={editData.shipping_address}
                onChange={(e) =>
                  setEditData({
                    ...editData,
                    shipping_address: e.target.value,
                  })
                }
                required
              />
            </div>
          </div>

          <div className="order-form-actions">
            <button
              type="button"
              className="order-cancel-form-btn"
              onClick={() => setEditingOrder(null)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="order-submit-btn"
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Order"}
            </button>
          </div>
        </form>
      )}

      {/* Order Details */}
      {selectedOrder && (
        <div className="order-details">
          <div className="order-details-header">
            <div>
              <span className="orders-eyebrow">ORDER INFORMATION</span>
              <h2>Order Details</h2>
              <p>{selectedOrder.order_number}</p>
            </div>

            <button
              className="order-panel-close"
              onClick={() => setSelectedOrder(null)}
              aria-label="Close order details"
            >
              <X size={20} />
            </button>
          </div>

          <div className="order-detail-grid">
            <div className="order-detail-card">
              <span><Package size={15} /> Order Number</span>
              <strong>{selectedOrder.order_number}</strong>
            </div>

            <div className="order-detail-card">
              <span><ShoppingCart size={15} /> Customer</span>
              <strong>{selectedOrder.customer_name}</strong>
            </div>

            <div className="order-detail-card">
              <span><Mail size={15} /> Email</span>
              <strong>{selectedOrder.customer_email}</strong>
            </div>

            <div className="order-detail-card">
              <span><Phone size={15} /> Phone</span>
              <strong>{selectedOrder.customer_phone}</strong>
            </div>

            <div className="order-detail-card address">
              <span><MapPin size={15} /> Shipping Address</span>
              <strong>{selectedOrder.shipping_address}</strong>
            </div>
          </div>

          <div className="order-detail-bottom">
            <div>
              <span>Order Status</span>
              <span
                className={`order-status ${getStatusClass(selectedOrder.status)}`}
              >
                {selectedOrder.status}
              </span>
            </div>

            <div className="order-detail-total">
              <span>Total Amount</span>
              <strong>
                Rs.{" "}
                {Number(selectedOrder.total_amount || 0).toLocaleString("en-PK")}
              </strong>
            </div>
          </div>

          <h3 className="order-products-heading">
            Products in this Order
          </h3>

          <div className="order-detail-items">
            {selectedOrder.items?.map((item, index) => (
              <div className="order-detail-item" key={index}>
                <div>
                  <strong>{item.product_name}</strong>
                  <span>
                    {item.quantity} × Rs. {item.unit_price}
                  </span>
                </div>

                <strong>
                  Rs.{" "}
                  {Number(item.subtotal || 0).toLocaleString("en-PK")}
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="orders-toolbar">
        <div>
          <h2>All Orders</h2>
          <p>Search and manage your order records.</p>
        </div>

        <div className="orders-toolbar-controls">
          <div className="orders-search">
            <Search size={18} />

            <input
              placeholder="Search order or customer..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            className="orders-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="All">All Orders</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="orders-table-wrapper">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order Number</th>
              <th>Customer</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <span className="order-number">
                      {order.order_number}
                    </span>
                  </td>

                  <td>
                    <div className="order-customer">
                      <strong>{order.customer_name}</strong>
                      <span>{order.customer_email}</span>
                    </div>
                  </td>

                  <td className="order-amount">
                    Rs.{" "}
                    {Number(order.total_amount || 0).toLocaleString("en-PK")}
                  </td>

                  <td>
                    <span
                      className={`order-status ${getStatusClass(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <div className="order-actions">
                      <button
                        className="order-view-btn"
                        onClick={() => handleView(order.id)}
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>

                      {isAdmin && (
                        <>
                          <button
                            className="order-edit-btn"
                            onClick={() => handleEdit(order)}
                            title="Edit Order"
                          >
                            <Pencil size={16} />
                          </button>

                          <select
                            className="order-status-select"
                            value={order.status}
                            onChange={(e) =>
                              handleStatus(order.id, e.target.value)
                            }
                            disabled={order.status === "Cancelled"}
                            title="Update order status"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>

                          {order.status !== "Cancelled" && (
                            <button
                              className="order-cancel-btn"
                              onClick={() => handleCancel(order.id)}
                              title="Cancel Order"
                            >
                              <Ban size={16} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-orders">
                  <Package size={32} />
                  <h3>No orders found</h3>
                  <p>Try changing your search or status filter.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 0 && (
        <div className="orders-pagination">
          <button
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            Previous
          </button>

          <span>
            Page <strong>{page}</strong> of{" "}
            <strong>{totalPages}</strong>
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* Total Records */}
      <div className="orders-total">
        <Package size={16} />
        Showing{" "}
        <strong>
          {totalOrders === 0 ? 0 : (page - 1) * limit + 1}
        </strong>
        {" - "}
        <strong>{Math.min(page * limit, totalOrders)}</strong>
        {" of "}
        <strong>{totalOrders}</strong> orders
      </div>
    </div>
  );
}

export default Orders;
