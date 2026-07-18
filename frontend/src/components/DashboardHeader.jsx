import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import { GraduationCap, LogOut } from "lucide-react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import toast from "react-hot-toast";

function DashboardHeader() {
  const navigate = useNavigate();

  const name = localStorage.getItem("name") || "User";

  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    const q = query(
      collection(db, "notifications"),
      where("read", "==", false)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotificationCount(snapshot.size);
    });

    return () => unsubscribe();
  }, []);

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
      {/* Left Side */}
      <div className="dashboard-header-left">
        <h1
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <GraduationCap size={32} />
          ClassConnect
        </h1>

        <p>Student Learning Portal</p>
      </div>

      {/* Right Side */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}
      >
        {/* Notification */}
        <div
          style={{
            position: "relative",
            cursor: "pointer",
          }}
          onClick={() => navigate("/notifications")}
        >
          <button
            style={{
              width: "45px",
              height: "45px",
              borderRadius: "50%",
              border: "none",
              background: "#2563eb",
              color: "white",
              fontSize: "20px",
              cursor: "pointer",
            }}
          >
            🔔
          </button>

          {notificationCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-5px",
                right: "-5px",
                background: "red",
                color: "white",
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                fontSize: "12px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: "bold",
              }}
            >
              {notificationCount}
            </span>
          )}
        </div>

        {/* Profile */}
        <button
          onClick={() => navigate("/profile")}
          style={{
            width: "45px",
            height: "45px",
            borderRadius: "50%",
            border: "none",
            background: "#16a34a",
            color: "white",
            fontWeight: "bold",
            fontSize: "18px",
            cursor: "pointer",
          }}
        >
          {name.charAt(0).toUpperCase()}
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