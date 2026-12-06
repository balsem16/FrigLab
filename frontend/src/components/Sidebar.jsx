
import { useLocation, Link, useNavigate } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const storedUser = JSON.parse(
  localStorage.getItem("user") || "{}"
);

const isAdmin = storedUser.is_staff === true;

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    localStorage.removeItem("isAuthenticated");

    navigate("/login");
    window.location.reload();
  };

  const links = [
  { name: "Dashboard", icon: "📊", path: "/dashboard" },
  { name: "Ingredients", icon: "🥬", path: "/ingredients" },
  { name: "Recipes", icon: "🍲", path: "/recipes" },
  { name: "Shopping List", icon: "🛒", path: "/shopping-list" },
  { name: "Profile", icon: "👤", path: "/profile" },
  ...(isAdmin
    ? [{ name: "Admin Dashboard", icon: "🛡️", path: "/admin-dashboard" }]
    : []),
];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">❄️</span>
        <h2>FrigLab</h2>
      </div>

      <div className="sidebar-menu">
        <p className="menu-title">MAIN MENU</p>

        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={`sidebar-link ${
              location.pathname === link.path ? "active" : ""
            }`}
          >
            <span>{link.icon}</span>
            {link.name}
          </Link>
        ))}
      </div>

      <div className="sidebar-bottom">
        <button onClick={handleLogout} className="logout-link">
          <span>↪</span>
          Log out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

