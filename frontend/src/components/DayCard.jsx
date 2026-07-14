import React from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";

function DayCard({ day }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/timetable/${day}`)}
      className="day-card group"
    >
      <div className="day-card-header">
        <div className="day-icon-wrapper">
          <Calendar size={28} />
        </div>
        <ArrowRight size={24} className="day-arrow" />
      </div>

      <h2>{day}</h2>
      <p>View timetable, notes, chat and doubts.</p>

      <button
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/timetable/${day}`);
        }}
        className="btn-open-timetable"
      >
        Open Timetable
      </button>
    </div>
  );
}

export default DayCard;
