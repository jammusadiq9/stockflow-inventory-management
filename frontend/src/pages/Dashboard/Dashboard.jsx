
import { useEffect, useState } from "react";
import {
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";
import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      // api.js interceptor automatically attaches JWT token
      const response = await api.get("/dashboard/");

      setStats(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const today = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const cards = [
    {
      title: "Total Products",
      value: stats?.total_products ?? 0,
      icon: Package,
      color: "green",
      description: "Products in inventory",
    },
    {
      title: "Total Orders",
      value: stats?.total_orders ?? 0,
      icon: ShoppingCart,
      color: "purple",
      description: "Orders received",
    },
    {
      title: "Total Sales",
      value: `Rs. ${Number(stats?.total_sales ?? 0).toLocaleString("en-PK")}`,
      icon: DollarSign,
      color: "orange",
      description: "Total sales amount",
    },
    {
      title: "Low Stock Products",
      value: stats?.low_stock_products ?? 0,
      icon: AlertTriangle,
      color: "red",
      description: "Products needing attention",
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-state">
        <RefreshCw className="loading-icon" size={28} />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-state dashboard-error">
        <AlertTriangle size={30} />
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <button onClick={fetchDashboard}>
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            OVERVIEW
          </span>
          <h1>Dashboard</h1>
          <p>
            Welcome back! Here's what's happening with your inventory.
          </p>
        </div>

        <div className="dashboard-date">
          <CalendarDays size={18} />
          <span>{today}</span>
        </div>
      </div>

      <div className="dashboard-section-heading">
        <div>
          <h2>Business Overview</h2>
          <p>Summary of your inventory and sales performance</p>
        </div>
      </div>

      <div className="dashboard-cards">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="dashboard-card" key={card.title}>
              <div className="dashboard-card-top">
                <div className={`dashboard-icon ${card.color}`}>
                  <Icon size={23} />
                </div>
                <span className="dashboard-card-label">
                  {card.title}
                </span>
              </div>

              <h2 className="dashboard-card-value">
                {card.value}
              </h2>

              <p className="dashboard-card-description">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="dashboard-footer">
        <div className="dashboard-footer-icon">
          <Package size={21} />
        </div>
        <div>
          <h3>StockFlow Inventory Management</h3>
          <p>
            Manage your products, stock and orders from one place.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
