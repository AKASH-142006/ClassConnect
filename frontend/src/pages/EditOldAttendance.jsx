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

function EditOldAttendance() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const facultyId = localStorage.getItem("facultyId") || "";

  // Redirect if unauthorized
  useEffect(() => {
    if (role !== "Faculty" && role !== "CR") {
      navigate("/dashboard");
    }
  }, [role, navigate]);

  const [date, setDate] = useState("");
  const [availablePeriods, setAvailablePeriods] = useState([]);
  const [selectedPeriodObj, setSelectedPeriodObj] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Get today's date string to block it
  const today = new Date().toISOString().split("T")[0];

  // When Date changes, calculate available periods
  useEffect(() => {
    if (!date) {
      setAvailablePeriods([]);
      setSelectedPeriodObj(null);
      setHasLoaded(false);
      return;
    }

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
    setHasLoaded(false);
  }, [date, role, facultyId]);

  // Fetch existing attendance when period changes
  useEffect(() => {
    if (!date || !selectedPeriodObj) {
      setRecords([]);
      setHasLoaded(false);
      return;
    }

    const fetchAttendance = async () => {
      setLoading(true);
      try {
        const { subject, period } = selectedPeriodObj;
        const docId = `${subject}_${date}_Period${period}`;
        const docRef = doc(db, "attendance", docId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setRecords(docSnap.data().records);
          setHasLoaded(true);
          toast.success(`Loaded old attendance for Period ${period}`);
        } else {
          setRecords(DEFAULT_RECORDS.map(r => ({ ...r, isPresent: false })));
          setHasLoaded(true);
          toast("No existing record found for this period. You can create a new one.", { icon: "ℹ️" });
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
    if (!selectedPeriodObj || !date) return;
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
        updatedAt: new Date().toISOString(),
        editedOld: true
      }, { merge: true });

      toast.success("Old attendance updated successfully!");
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
        <h1 className="attendance-title">📝 Edit Old Attendance</h1>
        <p style={{ color: "#666", marginBottom: "20px", fontSize: "14px" }}>
          Select a past date to view or modify attendance records. Today's date is blocked — use the main Attendance page for that.
        </p>

        <div className="attendance-controls card">
          <div className="control-group">
            <label>Select Past Date</label>
            <input
              type="date"
              value={date}
              max={(() => {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                return yesterday.toISOString().split("T")[0];
              })()}
              onChange={(e) => setDate(e.target.value)}
              className="attendance-input"
            />
          </div>

          {date && (
            <div className="control-group">
              <label>Period</label>
              {availablePeriods.length === 0 ? (
                <select className="attendance-select" disabled>
                  <option>No classes scheduled on {getDayOfWeek(date)}</option>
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
          )}
        </div>

        {selectedPeriodObj && hasLoaded && (
          <>
            <div className="summary-cards" style={{ marginTop: '20px' }}>
              <div className="summary-card" style={{ background: '#fef3c7' }}>
                <h3>Editing</h3>
                <p style={{ fontSize: '16px', color: '#92400e' }}>{date} — {getDayOfWeek(date)}</p>
              </div>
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
                disabled={saving || loading}
                style={{ background: "#f59e0b" }}
              >
                {saving ? "Saving..." : "Update Old Attendance"}
              </button>
            </div>
          </>
        )}

        {!date && (
          <div style={{
            textAlign: "center",
            padding: "60px 20px",
            color: "#94a3b8"
          }}>
            <p style={{ fontSize: "48px", marginBottom: "10px" }}>📅</p>
            <p style={{ fontSize: "18px" }}>Select a past date to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default EditOldAttendance;
