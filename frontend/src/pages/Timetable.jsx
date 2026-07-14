import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { timetable } from "../data/timetable";
import { ArrowLeft, CalendarDays, Coffee, Utensils, BookOpen, ChevronRight } from "lucide-react";
import "../css/Timetable.css";

function Timetable() {
  const { day } = useParams();
  const navigate = useNavigate();

  const todayTimetable = timetable[day] || [];

  return (
    <div className="timetable-container">
      {/* Header */}
      <div className="timetable-header-wrapper">
        <button onClick={() => navigate(-1)} className="btn-back-header">
          <ArrowLeft size={18} />
          Back
        </button>
        <h1 className="timetable-title">
          <CalendarDays size={28} />
          {day} Timetable
        </h1>
      </div>

      <div className="timetable-content">
        <p className="timetable-intro">
          Select a subject to open its resources, notes, and discussions.
        </p>

        {todayTimetable.length === 0 ? (
          <div className="empty-timetable">
            <h2>No classes scheduled</h2>
            <p>Enjoy your free day!</p>
          </div>
        ) : (
          todayTimetable.map((item) => (
            <div key={item.period}>
              {/* Short Break */}
              {item.period === 3 && (
                <div className="break-card break-short">
                  <Coffee size={24} />
                  Short Break (10:25 AM - 10:45 AM)
                </div>
              )}

              {/* Lunch */}
              {item.period === 5 && (
                <div className="break-card break-lunch">
                  <Utensils size={24} />
                  Lunch Break (12:25 PM - 1:25 PM)
                </div>
              )}

              {/* Evening Break */}
              {item.period === 7 && (
                <div className="break-card break-short">
                  <Coffee size={24} />
                  Short Break (3:05 PM - 3:25 PM)
                </div>
              )}

              {/* Subject Card */}
              <div
                className="period-card"
onClick={() => {
  const role = localStorage.getItem("role");

  if (role === "Faculty") {
    navigate(`/faculty-subject/${encodeURIComponent(item.subject)}`);
  } else {
    navigate(`/subject/${encodeURIComponent(item.subject)}`);
  }
}}              >
                <div className="period-header">
                  <h2 className="period-number">
                    <BookOpen size={20} /> Period {item.period}
                  </h2>
                  <span className="period-time">{item.time}</span>
                </div>

                <h1 className="period-subject">{item.subject}</h1>

                <p className="period-hint">
                  Click to open subject resources <ChevronRight size={16} />
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Timetable;
