import { useNavigate } from "react-router-dom";
import DashboardHeader from "../components/DashboardHeader";
function CRDashboard() {
  const navigate = useNavigate();

  const cards = [
    {
      title: "📢 Announcements",
      description: "Post important announcements for your class.",
      path: "/cr-subjects",
      color: "#2563eb",
    },
    {
      title: "📝 Assignments",
      description: "Upload assignments for students.",
       path: "/cr-subjects",
      color: "#16a34a",
    },
    {
      title: "📅 Attendance",
      description: "Manage class attendance.",
      path: "/attendance",
      color: "#9333ea",
    },
  ];

 return (
  <div
    style={{
      minHeight: "100vh",
      background: "#f5f7fb",
    }}
  >
    {/* Common Header */}
    <DashboardHeader />

    <div
      style={{
        padding: "40px",
      }}
    >
      <h1
        style={{
          color: "#2563eb",
          marginBottom: "10px",
        }}
      >
        👨‍💼 Class Representative Dashboard
      </h1>

      <p
        style={{
          color: "#666",
          marginBottom: "35px",
        }}
      >
        Manage class announcements, assignments and other activities.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
          gap: "25px",
        }}
      >
        {cards.map((card) => (
          <div
            key={card.title}
            onClick={() => {
              if (card.path !== "#") {
                navigate(card.path);
              }
            }}
            style={{
              background: "white",
              padding: "25px",
              borderRadius: "15px",
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(0,0,0,.08)",
              borderLeft: `6px solid ${card.color}`,
              transition: "0.3s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "translateY(-5px)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.transform = "translateY(0px)")
            }
          >
            <h2>{card.title}</h2>

            <p
              style={{
                marginTop: "15px",
                color: "#666",
              }}
            >
              {card.description}
            </p>

            <button
              style={{
                marginTop: "20px",
                background: card.color,
                color: "white",
                border: "none",
                padding: "10px 18px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Open →
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
);
}
export default CRDashboard;