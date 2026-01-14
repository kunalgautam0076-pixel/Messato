import { useState } from "react";
import "./profile.css";

const Profile = () => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [showEdit, setShowEdit] = useState(false);
  const [activeSection, setActiveSection] = useState("reviews");

  if (!user) return <p style={{ padding: 20 }}>User not logged in</p>;

  /* ===== SAVE USER ===== */
  const saveUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  /* ===== LOGOUT ===== */
  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  return (
    <div className="profile-page">
      {/* COVER */}
      <div className="profile-cover">
        <div className="profile-info">
          <div className="avatar">
            <img
              src={
                user.avatar ||
                "https://cdn-icons-png.flaticon.com/512/847/847969.png"
              }
              alt="profile"
            />
          </div>
          <h2>{user.name}</h2>
        </div>

        <div className="profile-actions">
          <div className="stats">
            <div>
              <strong>{user.reviews.length}</strong>
              <span>Reviews</span>
            </div>
            <div>
              <strong>0</strong>
              <span>Photos</span>
            </div>
            <div>
              <strong>0</strong>
              <span>Followers</span>
            </div>
          </div>

          <button className="edit-btn" onClick={() => setShowEdit(true)}>
            ✏️ Edit profile
          </button>

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="profile-content">
        {/* SIDEBAR */}
        <div className="profile-sidebar">
          <p className="sidebar-title">ACTIVITY</p>
          <ul>
            <li
              className={activeSection === "reviews" ? "active" : ""}
              onClick={() => setActiveSection("reviews")}
            >
              Reviews
            </li>
            <li>Photos</li>
            <li>Followers</li>
            <li>Recently Viewed</li>
          </ul>
        </div>

        {/* MAIN */}
        <div className="profile-main">
          {activeSection === "reviews" && (
            <>
              <h3>Reviews</h3>

              {user.reviews.length === 0 ? (
                <div className="empty-state">
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png"
                    alt="empty"
                  />
                  <p>You haven’t written any reviews yet</p>
                </div>
              ) : (
                user.reviews.map((r, i) => (
                  <div key={i} className="review-card">
                    <strong>{r.restaurant}</strong>
                    <p>{r.comment}</p>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>

      {/* EDIT PROFILE MODAL */}
      {showEdit && (
        <EditProfile
          user={user}
          onClose={() => setShowEdit(false)}
          onSave={saveUser}
        />
      )}
    </div>
  );
};

/* ================= MODAL ================= */

const EditProfile = ({ user, onClose, onSave }) => {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [avatar, setAvatar] = useState(user.avatar);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSave({ ...user, name, phone, avatar });
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h3>Edit Profile</h3>

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        <input type="file" onChange={handleImage} />

        <div className="modal-actions">
          <button onClick={handleSave}>Save</button>
          <button className="cancel" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
