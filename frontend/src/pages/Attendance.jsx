import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import toast from "react-hot-toast";
import DashboardHeader from "../components/DashboardHeader";
import { facultySubjectsMap } from "../data/facultySubjects";
import { timetable } from "../data/timetable";
import "../css/Attendance.css";

const generateRegisterNumbers = () => {
  const students = [];
  for (let i = 1; i <= 59; i++) {
    if (i === 47 || i === 49) continue;
    const padded = i.toString().padStart(3, "0");
    students.push({ registerNo: `24CSR${padded}`, isPresent: false });
  }
  const laterals = ["24CSL359", "24CSL360", "24CSL361", "24CSL362", "24CSL370"];
  laterals.forEach((lat) => {
    students.push({ registerNo: lat, isPresent: false });
  });
  return students;
};

const DEFAULT_RECORDS = generateRegisterNumbers();

function getDayOfWeek(dateString) {
  const date = new Date(dateString);
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[date.getDay()];
}

function Attendance() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const facultyId = localStorage.getItem("facultyId") || "";

  // Redirect if unauthorized
  useEffect(() => {
    if (role !== "Faculty" && role !== "CR") {
      navigate("/dashboard");
    }
  }, [role, navigate]);

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [availablePeriods, setAvailablePeriods] = useState([]);
  const [selectedPeriodObj, setSelectedPeriodObj] = useState(null);
  const [records, setRecords] = useState(DEFAULT_RECORDS);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // When Date changes, calculate available periods based on Timetable and Faculty
  useEffect(() => {
    const dayName = getDayOfWeek(date);
    const daySchedule = timetable[dayName] || [];
    
    let filteredPeriods = daySchedule;
    if (role === "Faculty") {
      const allowedSubjects = facultySubjectsMap[facultyId] || [];
      filteredPeriods = daySchedule.filter(p => allowedSubjects.includes(p.subject));
    }
    
    setAvailablePeriods(filteredPeriods);
    if (filteredPeriods.length > 0) {
      setSelectedPeriodObj(filteredPeriods[0]);
    } else {
      setSelectedPeriodObj(null);
    }
  }, [date, role, facultyId]);

  useEffect(() => {
    if (!date || !selectedPeriodObj) {
      setRecords(DEFAULT_RECORDS.map(r => ({ ...r, isPresent: false })));
      return;
    }
    
    const fetchAttendance = async () => {
      setLoading(true);
      try {
        const { subject, period } = selectedPeriodObj;
        // Document ID is now based on period to prevent overlaps
        const docId = `${subject}_${date}_Period${period}`;
        const docRef = doc(db, "attendance", docId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setRecords(docSnap.data().records);
          toast.success(`Loaded attendance for Period ${period}`);
        } else {
          // Reset to default (absent)
          setRecords(DEFAULT_RECORDS.map(r => ({ ...r, isPresent: false })));
        }
      } catch (error) {
        console.error("Error fetching attendance:", error);
        toast.error("Failed to load attendance");
      }
      setLoading(false);
    };

    fetchAttendance();
  }, [date, selectedPeriodObj]);

  const handleToggle = (registerNo) => {
    setRecords(records.map(r => 
      r.registerNo === registerNo ? { ...r, isPresent: !r.isPresent } : r
    ));
  };

  const markAll = (isPresent) => {
    setRecords(records.map(r => ({ ...r, isPresent })));
  };

  const handlePeriodChange = (e) => {
    const p = parseInt(e.target.value, 10);
    const found = availablePeriods.find(x => x.period === p);
    if (found) setSelectedPeriodObj(found);
  };

  const handleSave = async () => {
    if (!selectedPeriodObj) return;
    setSaving(true);
    try {
      const { subject, period } = selectedPeriodObj;
      const session = period <= 4 ? "Forenoon" : "Afternoon";
      const docId = `${subject}_${date}_Period${period}`;
      const presentCount = records.filter(r => r.isPresent).length;
      const absentCount = records.length - presentCount;
      
      await setDoc(doc(db, "attendance", docId), {
        subject,
        date,
        session,
        period,
        records,
        total: records.length,
        present: presentCount,
        absent: absentCount,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      toast.success("Attendance saved successfully");
    } catch (error) {
      console.error("Error saving attendance:", error);
      toast.error("Failed to save attendance");
    }
    setSaving(false);
  };

  const presentCount = records.filter(r => r.isPresent).length;
  const absentCount = records.length - presentCount;

  return (
    <div className="attendance-page">
      <DashboardHeader />
      
      <div className="attendance-container">
        <h1 className="attendance-title">📋 Manage Attendance</h1>
        <button
          onClick={() => navigate("/edit-old-attendance")}
          style={{
            background: "none",
            border: "1px solid #f59e0b",
            color: "#f59e0b",
            padding: "8px 16px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            fontSize: "14px",
            marginBottom: "20px",
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => { e.target.style.background = "#f59e0b"; e.target.style.color = "white"; }}
          onMouseLeave={(e) => { e.target.style.background = "none"; e.target.style.color = "#f59e0b"; }}
        >
          📝 Edit Old Attendance
        </button>

        <div className="attendance-controls card">
          <div className="control-group">
            <label>Date (Today)</label>
            <input 
              type="date" 
              value={date} 
              readOnly
              className="attendance-input"
              style={{ backgroundColor: "#f3f4f6", cursor: "not-allowed" }}
              title="Date is locked to today. Modifying past attendance requires the Edit Old Attendance module."
            />
          </div>

          <div className="control-group">
            <label>Period</label>
            {availablePeriods.length === 0 ? (
              <select className="attendance-select" disabled>
                <option>No classes scheduled</option>
              </select>
            ) : (
              <select 
                value={selectedPeriodObj ? selectedPeriodObj.period : ""} 
                onChange={handlePeriodChange}
                className="attendance-select"
              >
                {availablePeriods.map(p => (
                  <option key={p.period} value={p.period}>
                    Period {p.period} ({p.time}) - {p.subject}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {selectedPeriodObj && (
          <div className="summary-cards" style={{ marginTop: '20px' }}>
            <div className="summary-card" style={{ background: '#e0f2fe' }}>
              <h3>Subject</h3>
              <p style={{ fontSize: '18px', color: '#0369a1' }}>{selectedPeriodObj.subject}</p>
            </div>
            <div className="summary-card" style={{ background: '#fce7f3' }}>
              <h3>Session</h3>
              <p style={{ fontSize: '18px', color: '#be185d' }}>
                {selectedPeriodObj.period <= 4 ? "Morning (Forenoon)" : "Evening (Afternoon)"}
              </p>
            </div>
          </div>
        )}

        <div className="summary-cards">
          <div className="summary-card total">
            <h3>Total Students</h3>
            <p>{records.length}</p>
          </div>
          <div className="summary-card present">
            <h3>Present</h3>
            <p>{presentCount}</p>
          </div>
          <div className="summary-card absent">
            <h3>Absent</h3>
            <p>{absentCount}</p>
          </div>
        </div>

        <div className="attendance-actions">
          <button onClick={() => markAll(true)} className="btn-mark-present">Mark All Present</button>
          <button onClick={() => markAll(false)} className="btn-mark-absent">Mark All Absent</button>
        </div>

        {loading ? (
          <div className="loading-state">Loading attendance data...</div>
        ) : (
          <div className="records-grid">
            {records.map(record => (
              <div 
                key={record.registerNo} 
                className={`record-card ${record.isPresent ? 'present' : 'absent'}`}
                onClick={() => handleToggle(record.registerNo)}
              >
                <span className="register-no">{record.registerNo}</span>
                <span className="status-badge">
                  {record.isPresent ? "Present" : "Absent"}
                </span>
                <input 
                  type="checkbox" 
                  checked={record.isPresent} 
                  onChange={() => {}} 
                  className="status-checkbox"
                  onClick={(e) => e.stopPropagation()} 
                />
              </div>
            ))}
          </div>
        )}

        <div className="save-container">
          <button 
            onClick={handleSave} 
            className="btn-save-attendance"
            disabled={saving || loading || !selectedPeriodObj}
          >
            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Attendance;
