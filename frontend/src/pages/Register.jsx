
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./Register.css";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("accounts/register/", {
        username: username.trim(),
        email: email.trim(),
        password,
      });

      console.log("REGISTER SUCCESS:", response.data);

      setSuccess("Your account has been created successfully!");

      setUsername("");
      setEmail("");
      setPassword("");

    } catch (error) {
      console.error("REGISTER ERROR:", error);

      const data = error.response?.data;

      let message = "Registration failed. Please check your information.";

      if (data) {
        if (typeof data === "string") {
          message = data;
        } else if (Array.isArray(data)) {
          message = data.join(" | ");
        } else if (typeof data === "object") {
          message = Object.entries(data)
            .map(([key, value]) => {
              const details = Array.isArray(value)
                ? value.join(", ")
                : typeof value === "object" && value !== null
                  ? JSON.stringify(value)
                  : String(value);

              return `${key}: ${details}`;
            })
            .join(" | ");
        }

        console.log("Backend response:", data);

      } else if (error.request) {
        message = "Cannot connect to the server. Please check your backend.";
      }

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      {/* LEFT SIDE */}
      <div className="register-left">

        <div className="register-brand">
          <div className="register-logo">🥗</div>

          <span>
            Frig<span>Lab</span>
          </span>
        </div>

        <div className="register-content">

          <span className="register-tag">
            JOIN THE FRIGLAB COMMUNITY
          </span>

          <h1>
            A smarter way<br />
            to <span>manage your kitchen.</span>
          </h1>

          <p>
            Create your account and start organizing your ingredients,
            discovering recipes and reducing food waste.
          </p>

          <div className="register-benefits">

            <div className="register-benefit">
              <span>✓</span>
              Keep your refrigerator organized
            </div>

            <div className="register-benefit">
              <span>✓</span>
              Find recipes with available ingredients
            </div>

            <div className="register-benefit">
              <span>✓</span>
              Enjoy smarter everyday cooking
            </div>

          </div>

        </div>

        <div className="register-bottom">
          © 2026 FrigLab. All rights reserved.
        </div>

      </div>

      {/* RIGHT SIDE */}
      <div className="register-right">

        <div className="register-form-container">

          <div className="register-mobile-brand">
            🥗 FrigLab
          </div>

          <div className="register-heading">

            <span className="register-welcome">
              GET STARTED
            </span>

            <h2>Create your account</h2>

            <p>
              Join FrigLab and make your kitchen smarter.
            </p>

          </div>

          <form onSubmit={handleRegister}>

            {/* USERNAME */}
            <div className="register-input-group">

              <label htmlFor="register-username">
                Username
              </label>

              <div className="register-input-wrapper">

                <span>♙</span>

                <input
                  id="register-username"
                  name="username"
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />

              </div>

            </div>

            {/* EMAIL */}
            <div className="register-input-group">

              <label htmlFor="register-email">
                Email Address
              </label>

              <div className="register-input-wrapper">

                <span>✉</span>

                <input
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />

              </div>

            </div>

            {/* PASSWORD */}
            <div className="register-input-group">

              <label htmlFor="register-password">
                Password
              </label>

              <div className="register-input-wrapper">

                <span>♙</span>

                <input
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={8}
                />

              </div>

              <small className="password-hint">
                Use at least 8 characters.
              </small>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="register-error">
                ⚠ {error}
              </div>
            )}

            {/* SUCCESS MESSAGE */}
            {success && (
              <div className="register-success">
                ✓ {success}
              </div>
            )}

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading
                ? "Creating account..."
                : "Create Account"}

              {!loading && <span>→</span>}
            </button>

          </form>

          {/* LOGIN LINK */}
          <div className="register-login-link">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <div className="register-divider">
            <span>YOUR SMART KITCHEN STARTS HERE</span>
          </div>

          <div className="register-security">
            <span>🔒</span>
            Your personal information is protected.
          </div>

        </div>

      </div>

    </div>
  );
}

export default Register;





