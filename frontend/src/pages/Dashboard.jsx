import React from "react";
import { useNavigate } from "react-router-dom";
import DayCard from "../components/DayCard";
import FacultyDashboard from "./FacultyDashboard";
import CRDashboard from "./CRDashboard";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { LogOut, GraduationCap } from "lucide-react";
import toast from "react-hot-toast";
import "../css/Dashboard.css";
import DashboardHeader from "../components/DashboardHeader";

function Dashboard() {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name");

  // Faculty Dashboard
  if (role === "Faculty") {
    return <FacultyDashboard />;
  }

  // CR Dashboard
  if (role === "CR") {
    return <CRDashboard />;
  }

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

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="dashboard-container">
      <DashboardHeader />
      <div className="dashboard-content">
        <div className="welcome-section">
          <h2>Welcome Back, {name} 👋</h2>

          <p>
            Select a day to view your timetable and class resources.
            <br />
            Today is <b>{currentDate}</b>.
          </p>
        </div>

        <div className="days-grid">
          {days.map((day) => (
            <DayCard key={day} day={day} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;