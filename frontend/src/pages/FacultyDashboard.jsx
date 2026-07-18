  import React from "react";
  import { useNavigate } from "react-router-dom";
  import { BookOpen, Users, MessageCircle, HelpCircle, LogOut, GraduationCap } from "lucide-react";
  import { auth } from "../firebase";
  import { signOut } from "firebase/auth";
  import toast from "react-hot-toast";
  import "../css/Dashboard.css";
  import DashboardHeader from "../components/DashboardHeader";
  function FacultyDashboard() {
    const navigate = useNavigate();
    const facultyName = localStorage.getItem("name") || "Faculty";

    const cards = [
      {
        title: "Faculty Notes",
        icon: <BookOpen size={28} />,
        color: "var(--primary)",
        description: "Upload and manage lecture notes.",
        onClick: () => navigate("/faculty-subjects"),
      },
      {
        title: "Student Notes",
        icon: <Users size={28} />,
        color: "var(--success)",
        description: "View notes uploaded by students.",
        onClick: () => navigate("/faculty-subjects"),
      },
      {
        title: "Discussion Chat",
        icon: <MessageCircle size={28} />,
        color: "#9333ea",
        description: "Discuss with students instantly.",
        onClick: () => navigate("/faculty-subjects"),
      },
      
      
      {
        title: "Doubts",
        icon: <HelpCircle size={28} />,
        color: "var(--warning)",
        description: "Answer student doubts.",
        onClick: () => navigate("/faculty-subjects"),
      },
      {
        title: "Attendance",
        icon: <Users size={28} />,
        color: "#16a34a",
        description: "Manage class attendance.",
        onClick: () => navigate("/attendance"),
      },
    ];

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

    const currentDate = new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

   return (
  <div className="dashboard-container">

    <DashboardHeader />

    <div className="dashboard-content">
      <div className="welcome-section">
        <h2>Welcome, Professor {facultyName} 👋</h2>

        <p>
          Manage your classes, notes, and student interactions.
          Today is <b>{currentDate}</b>.
        </p>
      </div>

      <div className="days-grid">
        {cards.map((card) => (
          <div
            key={card.title}
            className="day-card group"
            onClick={card.onClick}
            style={{
              borderTop: `4px solid ${card.color}`,
            }}
          >
            <div className="day-card-header">
              <div
                className="day-icon-wrapper"
                style={{
                  backgroundColor: `${card.color}20`,
                  color: card.color,
                }}
              >
                {card.icon}
              </div>
            </div>

            <h2>{card.title}</h2>

            <p>{card.description}</p>
          </div>
        ))}
      </div>
    </div>

  </div>
);
  }

  export default FacultyDashboard;
