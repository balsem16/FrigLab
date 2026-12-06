
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("personal");

  const [profile, setProfile] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_new_password: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current_password: false,
    new_password: false,
    confirm_new_password: false,
    delete_password: false,
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("accounts/profile/");
        setProfile(response.data);
      } catch (err) {
        console.error("Profile loading error:", err);
        setError("Impossible de charger votre profil.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (data) {
      return Object.values(data)
        .flat()
        .join(" ");
    }

    return fallback;
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await api.patch("accounts/profile/", {
        username: profile.username,
        email: profile.email,
        first_name: profile.first_name,
        last_name: profile.last_name,
      });

      setProfile(response.data);
      setMessage("Your profile has been updated successfully.");

      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          localStorage.setItem(
            "user",
            JSON.stringify(
              typeof parsed === "string"
                ? response.data.username
                : { ...parsed, ...response.data }
            )
          );
        } catch {
          localStorage.setItem(
            "user",
            JSON.stringify(response.data)
          );
        }
      }
    } catch (err) {
      console.error("Profile update error:", err);
      setError(
        getErrorMessage(
          err,
          "An error occurred while updating your profile."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setChangingPassword(true);
    setPasswordMessage("");
    setPasswordError("");

    if (passwords.new_password !== passwords.confirm_new_password) {
      setPasswordError("The new passwords do not match.");
      setChangingPassword(false);
      return;
    }

    try {
      const response = await api.post(
        "accounts/change-password/",
        passwords
      );

      setPasswordMessage(
        response.data.message || "Password changed successfully."
      );

      setPasswords({
        current_password: "",
        new_password: "",
        confirm_new_password: "",
      });
    } catch (err) {
      console.error("Password change error:", err);
      setPasswordError(
        getErrorMessage(
          err,
          "An error occurred while changing your password."
        )
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();

    setDeleting(true);
    setDeleteError("");

    try {
      await api.post("accounts/delete-account/", {
        password: deletePassword,
      });

      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");
      localStorage.removeItem("isAuthenticated");

      navigate("/login", { replace: true });
      window.location.reload();
    } catch (err) {
      console.error("Account deletion error:", err);
      setDeleteError(
        getErrorMessage(
          err,
          "Unable to delete your account."
        )
      );
    } finally {
      setDeleting(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const getInitials = () => {
    const first = profile.first_name?.charAt(0) || "";
    const last = profile.last_name?.charAt(0) || "";

    return (first + last).toUpperCase() || "U";
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  return (
    <div className="refrigerator-layout profile-page">
      <Sidebar />

      <div className="main-wrapper">
        <Navbar />

        <main className="main-content profile-content">
          <div className="profile-heading">
            <div>
              <h1>Account Settings</h1>
              <p>Manage your personal information and account security.</p>
            </div>
          </div>

          {error && (
            <div className="profile-error">{error}</div>
          )}

          <div className="profile-card">
            <div className="profile-cover"></div>

            <div className="profile-avatar-section">
              <div className="profile-avatar">{getInitials()}</div>

              <div className="profile-user-info">
                <h2>
                  {profile.first_name || profile.last_name
                    ? `${profile.first_name} ${profile.last_name}`.trim()
                    : profile.username}
                </h2>
                <p>@{profile.username}</p>
              </div>
            </div>

            <div className="profile-tabs">
              <button
                type="button"
                className={activeTab === "personal" ? "active" : ""}
                onClick={() => {
                  setActiveTab("personal");
                  setMessage("");
                  setError("");
                }}
              >
                <span>👤</span> Personal Information
              </button>

              <button
                type="button"
                className={activeTab === "security" ? "active" : ""}
                onClick={() => {
                  setActiveTab("security");
                  setPasswordMessage("");
                  setPasswordError("");
                }}
              >
                <span>🔒</span> Change Password
              </button>
            </div>

            {activeTab === "personal" && (
              <form
                className="profile-form"
                onSubmit={handleProfileSubmit}
              >
                <div className="profile-section-title">
                  <h3>Personal Information</h3>
                  <p>Update your account details.</p>
                </div>

                {message && (
                  <div className="profile-success">{message}</div>
                )}

                {error && (
                  <div className="profile-error">{error}</div>
                )}

                <div className="profile-form-grid">
                  <div className="profile-field">
                    <label>Username</label>
                    <input
                      type="text"
                      name="username"
                      value={profile.username}
                      onChange={handleProfileChange}
                      placeholder="Enter your username"
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleProfileChange}
                      placeholder="Enter your email"
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={profile.first_name}
                      onChange={handleProfileChange}
                      placeholder="Enter your first name"
                    />
                  </div>

                  <div className="profile-field">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={profile.last_name}
                      onChange={handleProfileChange}
                      placeholder="Enter your last name"
                    />
                  </div>
                </div>

                <div className="profile-form-actions">
                  <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            )}

            {activeTab === "security" && (
              <div className="profile-form">
                <div className="profile-section-title">
                  <h3>Change Password</h3>
                  <p>
                    Enter your current password and choose a new one.
                  </p>
                </div>

                {passwordMessage && (
                  <div className="profile-success">
                    {passwordMessage}
                  </div>
                )}

                {passwordError && (
                  <div className="profile-error">
                    {passwordError}
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit}>
                  <div className="profile-password-fields">
                    <div className="profile-field">
                      <label>Current Password</label>
                      <div className="password-input-wrapper">
                        <input
                          type={
                            showPasswords.current_password
                              ? "text"
                              : "password"
                          }
                          name="current_password"
                          value={passwords.current_password}
                          onChange={handlePasswordChange}
                          placeholder="Enter current password"
                          autoComplete="current-password"
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            togglePasswordVisibility("current_password")
                          }
                          aria-label="Show or hide current password"
                        >
                          {showPasswords.current_password ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>New Password</label>
                      <div className="password-input-wrapper">
                        <input
                          type={
                            showPasswords.new_password
                              ? "text"
                              : "password"
                          }
                          name="new_password"
                          value={passwords.new_password}
                          onChange={handlePasswordChange}
                          placeholder="Enter new password"
                          autoComplete="new-password"
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            togglePasswordVisibility("new_password")
                          }
                          aria-label="Show or hide new password"
                        >
                          {showPasswords.new_password ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>Confirm New Password</label>
                      <div className="password-input-wrapper">
                        <input
                          type={
                            showPasswords.confirm_new_password
                              ? "text"
                              : "password"
                          }
                          name="confirm_new_password"
                          value={passwords.confirm_new_password}
                          onChange={handlePasswordChange}
                          placeholder="Confirm new password"
                          autoComplete="new-password"
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            togglePasswordVisibility("confirm_new_password")
                          }
                          aria-label="Show or hide confirmation password"
                        >
                          {showPasswords.confirm_new_password ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="profile-form-actions">
                    <button type="submit" disabled={changingPassword}>
                      {changingPassword
                        ? "Updating..."
                        : "Update Password"}
                    </button>
                  </div>
                </form>

                <div className="danger-zone">
                  <div>
                    <h3>Delete Account</h3>
                    <p>
                      Permanently delete your account. This action cannot
                      be undone.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="delete-account-button"
                    onClick={() => {
                      setDeletePassword("");
                      setDeleteError("");
                      setShowDeleteModal(true);
                    }}
                  >
                    Delete My Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {showDeleteModal && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">
            <div className="delete-modal-icon">!</div>

            <h2>Delete your account?</h2>

            <p>
              This action is permanent. Enter your current password to
              confirm that you want to delete your account.
            </p>

            {deleteError && (
              <div className="profile-error">{deleteError}</div>
            )}

            <form onSubmit={handleDeleteAccount}>
              <div className="profile-field">
                <label>Current Password</label>

                <div className="password-input-wrapper">
                  <input
                    type={
                      showPasswords.delete_password ? "text" : "password"
                    }
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      togglePasswordVisibility("delete_password")
                    }
                  >
                    {showPasswords.delete_password ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="delete-modal-actions">
                <button
                  type="button"
                  className="cancel-delete-button"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="confirm-delete-button"
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Confirm Delete"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;

