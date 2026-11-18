
import React from "react";
import "./Navbar.css";

function Navbar() {
  const username = localStorage.getItem("user");

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h2>Welcome to FrigLab 👋</h2>
        <p>Manage your fridge smartly</p>
      </div>

      <div className="navbar-right">
        <button className="notification-btn" title="Notifications">
          <span>🔔</span>
        </button>

        <div className="navbar-profile">
          <div className="profile-avatar">👤</div>
          <div className="profile-info">
            <strong>{username || "User"}</strong>
            <span>My Account</span>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
