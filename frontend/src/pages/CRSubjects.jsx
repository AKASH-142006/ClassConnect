import { useNavigate } from "react-router-dom";
import { FaBookOpen } from "react-icons/fa";

function CRSubjects() {
  const navigate = useNavigate();

  const subjects = [
    "Machine Learning",
    "Machine Learning Lab",
    "Theory of Computation",
    "Computer Networks",
    "Computer Networks Lab",
    "Fundamentals of Hindi",
    "Professional Skills Training II",
    "Agile Methodologies",
    "Agile Methodologies Lab",
    "UI-UX Lab",
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f7fb",
        padding: "40px",
      }}
    >
      <button
        onClick={() => navigate(-1)}
        style={{
          padding: "10px 20px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          marginBottom: "30px",
        }}
      >
        ← Back
      </button>

      <h1
        style={{
          color: "#2563eb",
          marginBottom: "10px",
        }}
      >
        👨‍💼 Class Representative
      </h1>

      <p
        style={{
          color: "#666",
          marginBottom: "35px",
        }}
      >
        Select a subject to manage announcements and assignments.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
          gap: "25px",
        }}
      >
        {subjects.map((subject) => (
          <div
            key={subject}
            onClick={() =>
              navigate(`/subject/${encodeURIComponent(subject)}`)
            }
            style={{
              background: "white",
              borderRadius: "15px",
              padding: "25px",
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(0,0,0,.08)",
            }}
          >
            <div
              style={{
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                background: "#2563eb",
                color: "white",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "28px",
              }}
            >
              <FaBookOpen />
            </div>

            <h2
              style={{
                marginTop: "20px",
              }}
            >
              {subject}
            </h2>

            <button
              style={{
                marginTop: "20px",
                background: "#2563eb",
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
  );
}

export default CRSubjects;