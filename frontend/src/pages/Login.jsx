
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("accounts/login/", {
        username,
        password,
      });

      localStorage.setItem("access", response.data.access);
      localStorage.setItem("refresh", response.data.refresh);
      const user = response.data.user;

localStorage.setItem(
  "user",
  JSON.stringify(user || { username, is_staff: false })
);

localStorage.setItem("isAuthenticated", "true");

      if (onLogin) {
        onLogin();
      }

      navigate("/ingredients", { replace: true });

    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Invalid username or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* LEFT SIDE */}
      <div className="login-left">

        <div className="login-brand">
          <div className="login-logo">🥗</div>
          <span>Frig<span>Lab</span></span>
        </div>

        <div className="login-content">
          <span className="login-tag">
            SMART KITCHEN MANAGEMENT
          </span>

          <h1>
            Your kitchen,<br />
            <span>your creativity.</span>
          </h1>

          <p>
            Manage your ingredients, discover delicious recipes
            and make every meal count.
          </p>

          <div className="login-features">
            <div className="login-feature">
              <span>✓</span>
              Organize your ingredients
            </div>

            <div className="login-feature">
              <span>✓</span>
              Discover personalized recipes
            </div>

            <div className="login-feature">
              <span>✓</span>
              Reduce food waste
            </div>
          </div>
        </div>

        <div className="login-bottom-text">
          © 2026 FrigLab. All rights reserved.
        </div>

      </div>

      {/* RIGHT SIDE */}
      <div className="login-right">

        <div className="login-form-container">

          <div className="login-mobile-brand">
            🥗 FrigLab
          </div>

          <div className="login-heading">
            <span className="welcome-label">
              WELCOME BACK
            </span>

            <h2>Sign in to your account</h2>

            <p>
              Enter your credentials to access your kitchen.
            </p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="login-input-group">
              <label htmlFor="username">Username</label>

              <div className="login-input-wrapper">
                <span>♙</span>

                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="login-input-group">
              <label htmlFor="password">Password</label>

              <div className="login-input-wrapper">
                <span>♙</span>

                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="login-error">
                ⚠ {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>

          </form>

          {/* REGISTER LINK */}
          <div className="register-link">
            Don't have an account?
            <Link to="/register"> Create an account</Link>
          </div>

          <div className="login-divider">
            <span>YOUR SMART KITCHEN STARTS HERE</span>
          </div>

          <div className="login-security">
            <span>🔒</span>
            Your information is protected and secure.
          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;


