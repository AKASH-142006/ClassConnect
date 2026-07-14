import { useNavigate } from "react-router-dom";
import { FaBookOpen } from "react-icons/fa";

function FacultySubjects() {
  const navigate = useNavigate();

  const facultyName = localStorage.getItem("name") || "Faculty";
  const facultyId = localStorage.getItem("facultyId") || "";

  // Map faculty name to subjects
  const facultySubjects = {
    venu: [
      "Machine Learning",
      "Machine Learning Lab",
    ],

    karthika: [
      "Computer Networks",
      "Computer Networks Lab",
    ],

    kannukkiniyal: [
      "Theory of Computation",
    ],

    ramyas: [
      "Agile Methodologies Lab",
      "Placement Training",
    ],

    geetha: [
      "UI-UX Lab",
    ],

    sureshkumar: [
      "Professional Skills Training II",
    ],

    kaviya: [
      "Fundamentals of Hindi",
    ],
  };

  const subjects = facultySubjects[facultyId] || [];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f7fb",
        padding: "40px",
      }}
    >
      <h1
        style={{
          color: "#2563eb",
          marginBottom: "10px",
        }}
      >
        👨‍🏫 Welcome, {facultyName}
      </h1>

      <p
        style={{
          color: "#555",
          marginBottom: "35px",
          fontSize: "18px",
        }}
      >
        Your Teaching Subjects
      </p>

      {subjects.length === 0 ? (
        <h3>No subjects assigned.</h3>
      ) : (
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
                transition: "0.3s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-5px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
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
                  marginBottom: "10px",
                }}
              >
                {subject}
              </h2>

              <p
                style={{
                  color: "#666",
                  marginBottom: "8px",
                }}
              >
                👨‍🎓 Students : 60
              </p>

              <button
                style={{
                  marginTop: "15px",
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  padding: "10px 18px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Manage Subject →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FacultySubjects;
