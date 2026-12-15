
import { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  LogOut,
  Boxes,
  UserCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getPendingStaff } from "../../services/staffService";
import "./Sidebar.css";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [pendingCount, setPendingCount] = useState(0);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Fetch pending staff count
  useEffect(() => {
    if (user?.role !== "admin") return;

    const fetchPendingCount = async () => {
      try {
        const data = await getPendingStaff();
        setPendingCount(data.length);
      } catch (error) {
        console.error("Failed to fetch pending staff count:", error);
      }
    };

    fetchPendingCount();

    const interval = setInterval(fetchPendingCount, 15000);

    return () => clearInterval(interval);
  }, [user?.role, location.pathname]);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>Inventory</h2>
        <span>Management System</span>
      </div>

      <div className="sidebar-user">
        <h4>{user?.name}</h4>
        <span>{user?.role}</span>
      </div>

      <nav className="sidebar-nav">
        {user?.role === "admin" && (
          <>
            <NavLink to="/dashboard" className="sidebar-link">
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/staff-requests" className="sidebar-link">
              <UserCheck size={20} />
              <span>Staff Requests</span>

              {pendingCount > 0 && (
                <span className="sidebar-badge">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          </>
        )}

        <NavLink to="/products" className="sidebar-link">
          <Package size={20} />
          <span>Products</span>
        </NavLink>

        <NavLink to="/stock" className="sidebar-link">
          <Boxes size={20} />
          <span>Stock</span>
        </NavLink>

        <NavLink to="/orders" className="sidebar-link">
          <ShoppingCart size={20} />
          <span>Orders</span>
        </NavLink>
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;
