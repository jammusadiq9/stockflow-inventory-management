
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Boxes,
} from "lucide-react";

import api from "../../services/api";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/users/signup", formData);

      setMessage(
        "Registration successful! Your account is waiting for admin approval."
      );

      setFormData({
        name: "",
        email: "",
        password: "",
      });

      setTimeout(() => {
        navigate("/login");
      }, 2500);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-card">

        <div className="signup-brand">
          <div className="signup-brand-icon">
            <Boxes size={30} />
          </div>
          <h1>StockFlow</h1>
          <p>Inventory Management System</p>
        </div>

        <div className="signup-heading">
          <h2>Create Staff Account</h2>
          <p>Register your account to get started.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="signup-form-group">
            <label>Full Name</label>

            <div className="signup-input-wrapper">
              <User size={19} />

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="signup-form-group">
            <label>Email Address</label>

            <div className="signup-input-wrapper">
              <Mail size={19} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="signup-form-group">
            <label>Password</label>

            <div className="signup-input-wrapper">
              <LockKeyhole size={19} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="signup-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && <p className="signup-error">{error}</p>}

          {message && <p className="signup-success">{message}</p>}

          <button
            type="submit"
            className="signup-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <div className="signup-login-link">
          Already have an account?{" "}
          <Link to="/login">Sign In</Link>
        </div>

        <div className="signup-footer">
          <p>Your account requires admin approval before login.</p>
          <span>© 2026 StockFlow. All rights reserved.</span>
        </div>

      </div>
    </div>
  );
}

export default Signup;
