import "./Navbar.css";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="nav-logo" onClick={() => navigate("/")}>
        Messato
      </div>

      <ul className="nav-links">
        <li onClick={() => navigate("/")}>Home</li>
        <li onClick={() => navigate("/about")}>About</li>
        <li onClick={() => navigate("/contact")}>Contact</li>
        <li onClick={() => navigate("/Menu")}>Menu</li>
        
      </ul>

      <div className="nav-actions">
        <button onClick={() => navigate("/user-login")}>User</button>
        <button onClick={() => navigate("/vendor-auth")} className="vendor-btn">
          Vendor
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
