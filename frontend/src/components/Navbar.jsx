
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const storedUser = localStorage.getItem("user");
  let username = "User";

  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);
      username = typeof parsed === "string"
        ? parsed
        : parsed?.username || "User";
    } catch {
      username = storedUser;
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h2>Welcome to FrigLab 👋</h2>
        <p>Manage your fridge smartly</p>
      </div>

      <div className="navbar-right">
        <div className="navbar-notifications">
          <button
            className="notification-btn"
            title="Notifications"
            type="button"
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((current) => !current)}
          >
            <span>🔔</span>
          </button>
          {showNotifications && (
            <div className="notification-popover" role="status">
              Aucun nouveau message.
            </div>
          )}
        </div>

        <button
          type="button"
          className="navbar-profile"
          onClick={() => navigate("/profile")}
          aria-label="Ouvrir le profil"
        >
          <div className="profile-avatar">👤</div>
          <div className="profile-info">
            <strong>{username || "User"}</strong>
            <span>My Account</span>
          </div>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
