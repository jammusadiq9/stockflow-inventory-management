
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import Products from "./pages/Products/Products";
import Orders from "./pages/Orders/Orders";
import Stock from "./pages/Stock/Stock";
import StaffRequests from "./pages/StaffRequests/StaffRequests";
import Signup from "./pages/Signup/Signup";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import Layout from "./components/Layout/Layout";

import { useAuth } from "./context/AuthContext";

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Login */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate
              to={user.role === "admin" ? "/dashboard" : "/products"}
              replace
            />
          ) : (
            <Login />
          )
        }
      />
      <Route path="/signup" element={<Signup />} />
      {/* Protected Routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["admin", "staff"]} />
        }
      >
        <Route element={<Layout />}>
          
          {/* Admin Only Routes */}
          <Route
            element={<ProtectedRoute allowedRoles={["admin"]} />}
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/staff-requests"
              element={<StaffRequests />}
            />
          </Route>

          {/* Admin and Staff Routes */}
          <Route path="/products" element={<Products />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="/orders" element={<Orders />} />

        </Route>
      </Route>

      {/* Default Redirect */}
      <Route
        path="*"
        element={
          <Navigate
            to={
              user
                ? user.role === "admin"
                  ? "/dashboard"
                  : "/products"
                : "/login"
            }
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
