import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  User,
  DoorOpen,
  Clock,
  FileText,
  UploadCloud,
  Megaphone,
  MessageCircle,
  HelpCircle,
} from "lucide-react";
import "../css/SubjectPage.css";

function SubjectPage() {
  const { subject } = useParams();
  const navigate = useNavigate();

  const subjectName = decodeURIComponent(subject || "");

  const facultyMap = {
    "Machine Learning": "Dr. K. Venu",
    "Machine Learning Lab": "Dr. K. Venu, Ms. P. Santhiya",
    "Theory of Computation": "Ms. M. Kannukkiniyal",
    "Computer Networks": "Ms. S. Karthika",
    "Computer Networks Lab": "Ms. S. Karthika, Mr. K. Sudhakar",
    "Fundamentals of Hindi": "Ms. M. Kaviya",
    "Professional Skills Training II": "Mr. K. Suresh Kumar",
    "Agile Methodologies": "Ms. P. Santhiya",
    "Agile Methodologies Lab":
      "Ms. P. Santhiya, Ms. S. Ramya, Ms. R. Sangeetha",
    "UI-UX Lab": "Dr. M. Geetha, Ms. N. Keerthini",
  };

  const subjectInfo = {
    "Machine Learning": {
      faculty: "Dr. K. Venu",
      room: "Room 502",
      schedule: "Monday & Thursday",
    },

    "Theory of Computation": {
      faculty: "Ms. M. Kannukkiniyal",
      room: "Room 304",
      schedule: "Monday & Friday",
    },

    "Computer Networks": {
      faculty: "Ms. S. Karthika",
      room: "Room 410",
      schedule: "Tuesday & Wednesday",
    },

    "Fundamentals of Hindi": {
      faculty: "Ms. M. Kaviya",
      room: "Room 206",
      schedule: "Tuesday",
    },

    "Professional Skills Training II": {
      faculty: "Mr. K. Suresh Kumar",
      room: "Lab 3",
      schedule: "Wednesday",
    },
  };

  const info = subjectInfo[subjectName] || {
    faculty: facultyMap[subjectName] || "Not Assigned",
    room: "TBA",
    schedule: "TBA",
  };

  const cards = [
    {
      title: "Faculty Notes",
      icon: <FileText size={48} color="var(--primary)" />,
      description: "View notes uploaded by faculty",
      color: "var(--primary)",
      path: `/faculty-notes/${encodeURIComponent(subjectName)}`,
    },

    {
      title: "Student Notes",
      icon: <UploadCloud size={48} color="var(--success)" />,
      description: "Upload and view student notes",
      color: "var(--success)",
      path: `/student-notes/${encodeURIComponent(subjectName)}`,
    },

    {
      title: "Announcements",
      icon: <Megaphone size={48} color="var(--warning)" />,
      description: "View important class announcements",
      color: "var(--warning)",
      path: `/announcements/${encodeURIComponent(subjectName)}`,
    },

    {
      title: "Discussion Chat",
      icon: <MessageCircle size={48} color="#9333ea" />,
      description: "Discuss with classmates",
      color: "#9333ea",
      path: `/chat/${encodeURIComponent(subjectName)}`,
    },

    {
      title: "Assignments",
      icon: <FileText size={48} color="var(--primary)" />,
      description: "View and submit assignments",
      color: "var(--primary)",
      path: `/faculty-assignment/${encodeURIComponent(subjectName)}`,
    },

    {
      title: "Ask Doubts",
      icon: <HelpCircle size={48} color="var(--danger)" />,
      description: "Ask questions and clear doubts",
      color: "var(--danger)",
      path: `/doubts/${encodeURIComponent(subjectName)}`,
    },
  ];

  return (
    <div className="subject-container">
      <div className="subject-header">
        <button onClick={() => navigate(-1)} className="btn-back">
          <ArrowLeft size={18} />
          Back
        </button>

        <h1 className="subject-title">
          <BookOpen size={28} />
          {subjectName}
        </h1>

        <div style={{ width: "80px" }}></div>
      </div>

      <div className="subject-content">
        <div className="info-grid">
          <div className="info-card">
            <User
              size={32}
              color="var(--primary)"
              className="info-icon"
            />
            <h3>Faculty</h3>
            <p>{info.faculty}</p>
          </div>

          <div className="info-card">
            <DoorOpen
              size={32}
              color="var(--success)"
              className="info-icon"
            />
            <h3>Classroom</h3>
            <p>{info.room}</p>
          </div>

          <div className="info-card">
            <Clock
              size={32}
              color="#9333ea"
              className="info-icon"
            />
            <h3>Schedule</h3>
            <p>{info.schedule}</p>
          </div>
        </div>

        <div className="resources-grid">
          {cards.map((card) => (
            <div
              key={card.title}
              className="resource-card"
              style={{
                borderLeft: `6px solid ${card.color}`,
              }}
              onClick={() => navigate(card.path)}
            >
              {card.icon}

              <h2>{card.title}</h2>

              <p>{card.description}</p>

              <button className="btn-open-resource">
                Open
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SubjectPage;