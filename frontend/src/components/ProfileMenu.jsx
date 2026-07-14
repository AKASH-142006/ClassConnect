import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Bell, Settings, Moon, Sun, LogOut } from "lucide-react";
import "../css/ProfileMenu.css";

function ProfileMenu({ handleLogout }) {
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);

  const name = localStorage.getItem("name");

  return (
    <div className="profile-container">

      <button
        className="profile-btn"
        onClick={() => setOpen(!open)}
      >
        <User size={20}/>
        {name}
      </button>

      {open && (

        <div className="profile-dropdown">

          <div onClick={() => navigate("/profile")}>
            <User size={18}/>
            My Profile
          </div>

          <div onClick={() => navigate("/notifications")}>
            <Bell size={18}/>
            Notifications
          </div>

          <div onClick={() => navigate("/settings")}>
            <Settings size={18}/>
            Settings
          </div>

          <div>
            <Moon size={18}/>
            Dark Mode
          </div>

          <div>
            <Sun size={18}/>
            Light Mode
          </div>

          <div
            className="logout-item"
            onClick={handleLogout}
          >
            <LogOut size={18}/>
            Logout
          </div>

        </div>

      )}

    </div>
  );
}

export default ProfileMenu;