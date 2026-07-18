import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import toast from "react-hot-toast";
import DashboardHeader from "../components/DashboardHeader";
import "../css/Attendance.css";

const SUBJECTS = [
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

function Attendance() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  // Redirect if unauthorized
  useEffect(() => {
    if (role !== "Faculty" && role !== "CR") {
      navigate("/dashboard");
    }
  }, [role, navigate]);

  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [records, setRecords] = useState(DEFAULT_RECORDS);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!subject || !date) return;
    
    const fetchAttendance = async () => {
      setLoading(true);
      try {
        const docId = `${subject}_${date}`;
        const docRef = doc(db, "attendance", docId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setRecords(docSnap.data().records);
          toast.success("Loaded existing attendance record");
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
  }, [subject, date]);

  const handleToggle = (registerNo) => {
    setRecords(records.map(r => 
      r.registerNo === registerNo ? { ...r, isPresent: !r.isPresent } : r
    ));
  };

  const markAll = (isPresent) => {
    setRecords(records.map(r => ({ ...r, isPresent })));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const docId = `${subject}_${date}`;
      const presentCount = records.filter(r => r.isPresent).length;
      const absentCount = records.length - presentCount;
      
      await setDoc(doc(db, "attendance", docId), {
        subject,
        date,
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

        <div className="attendance-controls card">
          <div className="control-group">
            <label>Subject</label>
            <select 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)}
              className="attendance-select"
            >
              {SUBJECTS.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label>Date</label>
            <input 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)}
              className="attendance-input"
            />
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
          >
            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Attendance;
