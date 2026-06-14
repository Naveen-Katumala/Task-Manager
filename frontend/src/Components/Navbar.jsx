import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiLogOut } from "react-icons/fi";
import { toast } from "react-toastify";

function Navbar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.info("Logged out successfully");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <h2>ApexFlow</h2>
      </div>

      <button
        className="logout-btn"
        onClick={handleLogout}
      >
        <FiLogOut size={16} />
        <span>Logout</span>
      </button>
    </nav>
  );
}

export default Navbar;