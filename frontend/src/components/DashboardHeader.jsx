import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import { GraduationCap, LogOut, ClipboardList } from "lucide-react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import toast from "react-hot-toast";

function DashboardHeader() {
  const navigate = useNavigate();

  const name = localStorage.getItem("name") || "User";
  const role = localStorage.getItem("role");
  const isStudent = role !== "Faculty" && role !== "CR";

  const [notificationCount, setNotificationCount] = useState(0);

useEffect(() => {
  const uid = localStorage.getItem("uid");

  // Fetch only notifications where user's role or uid is in targets array
  const q = query(
    collection(db, "notifications"),
    where("targets", "array-contains-any", [role, uid])
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter((item) => {
        // Don't show to the sender
        if (item.senderId === uid) return false;

        // Already read by this user
        if (item.readBy && item.readBy.includes(uid)) return false;

        return true;
      });

    setNotificationCount(notifications.length);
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

        {/* Attendance Button (Students Only) */}
        {isStudent && (
          <button
            onClick={() => navigate("/student-attendance")}
            title="My Attendance"
            style={{
              width: "45px",
              height: "45px",
              borderRadius: "50%",
              border: "none",
              background: "#8b5cf6", // Purple
              color: "white",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              cursor: "pointer",
            }}
          >
            <ClipboardList size={22} />
          </button>
        )}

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