import React from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { GraduationCap, LogOut } from "lucide-react";
import toast from "react-hot-toast";

function DashboardHeader() {
  const navigate = useNavigate();

  const name = localStorage.getItem("name");

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.clear();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  return (
    <header className="dashboard-header">
      <div className="dashboard-header-left">
        <h1>
          <GraduationCap size={32} />
          ClassConnect
        </h1>

        <p>Student Learning Portal</p>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}
      >
        {/* Notification */}

        <button
          onClick={() => navigate("/notifications")}
          style={{
            width: "45px",
            height: "45px",
            borderRadius: "50%",
            border: "none",
            cursor: "pointer",
            background: "#2563eb",
            color: "white",
            fontSize: "20px",
          }}
        >
          🔔
        </button>

        {/* Profile */}

        <button
          onClick={() => navigate("/profile")}
          style={{
            width: "45px",
            height: "45px",
            borderRadius: "50%",
            border: "none",
            cursor: "pointer",
            background: "#16a34a",
            color: "white",
            fontWeight: "bold",
            fontSize: "18px",
          }}
        >
          {name ? name.charAt(0).toUpperCase() : "U"}
        </button>

        {/* Logout */}

        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 16px",
            background: "#ef4444",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default DashboardHeader;