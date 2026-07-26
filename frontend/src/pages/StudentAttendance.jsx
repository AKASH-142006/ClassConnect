import React, { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import DashboardHeader from "../components/DashboardHeader";
import toast from "react-hot-toast";
import { User, ClipboardList, CheckCircle, XCircle, X } from "lucide-react";
import "../css/StudentAttendance.css";

function StudentAttendance() {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const [registerNo, setRegisterNo] = useState(localStorage.getItem("registerNo") || "");
  const name = localStorage.getItem("name") || "Student";
  const uid = localStorage.getItem("uid");

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    setLoading(true);
    let currentRegNo = registerNo;

    // Fallback: if not in localStorage, fetch from DB
    if (!currentRegNo && uid) {
      try {
        const userDoc = await getDoc(doc(db, "users", uid));
        if (userDoc.exists() && userDoc.data().registerNo) {
          currentRegNo = userDoc.data().registerNo;
          setRegisterNo(currentRegNo);
          localStorage.setItem("registerNo", currentRegNo);
        }
      } catch (err) {
        console.error("Failed to fetch user profile", err);
      }
    }

    if (!currentRegNo) {
      setError("Register number not found. Please update your profile.");
      setLoading(false);
      return;
    }

    try {
      const snapshot = await getDocs(collection(db, "attendance"));
      const subjectMap = {};

      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data();
        
        // Find if student exists in this specific attendance record
        const studentRecord = data.records?.find(
          (record) => record.registerNo === currentRegNo
        );

        if (!studentRecord) return;

        if (!subjectMap[data.subject]) {
          subjectMap[data.subject] = {
            subject: data.subject,
            present: 0,
            absent: 0,
            history: [],
          };
        }

        const session = data.session || "Forenoon";
        const period = data.period || 1;

        // Add to history
        subjectMap[data.subject].history.push({
          date: data.date,
          session: session,
          period: period,
          isPresent: studentRecord.isPresent,
        });

        // Update counts
        if (studentRecord.isPresent) {
          subjectMap[data.subject].present++;
        } else {
          subjectMap[data.subject].absent++;
        }
      });

      // Sort history by date descending
      Object.values(subjectMap).forEach(sub => {
        sub.history.sort((a, b) => new Date(b.date) - new Date(a.date));
      });

      setAttendanceData(Object.values(subjectMap));
    } catch (err) {
      console.error(err);
      setError("Failed to load attendance data.");
      toast.error("Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  const overall = attendanceData.reduce(
    (acc, curr) => {
      acc.present += curr.present;
      acc.absent += curr.absent;
      acc.total += curr.present + curr.absent;
      
      curr.history.forEach(h => {
        if (h.session === "Forenoon") {
          acc.forenoon.total++;
          if (h.isPresent) acc.forenoon.present++;
        } else {
          acc.afternoon.total++;
          if (h.isPresent) acc.afternoon.present++;
        }
      });

      return acc;
    },
    { 
      present: 0, absent: 0, total: 0,
      forenoon: { present: 0, total: 0 },
      afternoon: { present: 0, total: 0 }
    }
  );

  const overallPercentage =
    overall.total > 0
      ? ((overall.present / overall.total) * 100).toFixed(1)
      : "0.0";

  const forenoonPercentage =
    overall.forenoon.total > 0
      ? ((overall.forenoon.present / overall.forenoon.total) * 100).toFixed(1)
      : "0.0";

  const afternoonPercentage =
    overall.afternoon.total > 0
      ? ((overall.afternoon.present / overall.afternoon.total) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="student-attendance-page">
      <DashboardHeader />

      <div className="student-attendance-container">
        <div className="attendance-header">
          <h1>
            <ClipboardList size={32} />
            My Attendance
          </h1>
        </div>

        {loading ? (
          <div className="loading-state">Loading attendance details...</div>
        ) : error ? (
          <div className="error-state">
            <h3>Error</h3>
            <p>{error}</p>
          </div>
        ) : attendanceData.length === 0 ? (
          <div className="empty-state">
            <h3>No Attendance Records</h3>
            <p>Attendance has not been recorded for you yet.</p>
          </div>
        ) : (
          <>
            {/* Overall Summary - Linways Style */}
            <div className="summary-section">
              <div className="summary-card profile">
                <div className="summary-icon" style={{ color: "#8b5cf6" }}>
                  <User />
                </div>
                <div className="summary-info">
                  <h3>Student Info</h3>
                  <p>{name}</p>
                  <span className="sub-text">{registerNo}</span>
                </div>
              </div>

              <div className="summary-card overall">
                <div className="summary-icon" style={{ color: "#2563eb" }}>
                  <ClipboardList />
                </div>
                <div className="summary-info">
                  <h3>Total Overall</h3>
                  <p>{overallPercentage}%</p>
                  <span className="sub-text">Classes: {overall.total}</span>
                </div>
              </div>

              <div className="summary-card present">
                <div className="summary-icon" style={{ color: "#10b981" }}>
                  <ClipboardList />
                </div>
                <div className="summary-info">
                  <h3>Morning Overall</h3>
                  <p>{forenoonPercentage}%</p>
                  <span className="sub-text">Classes: {overall.forenoon.total}</span>
                </div>
              </div>

              <div className="summary-card absent">
                <div className="summary-icon" style={{ color: "#f59e0b" }}>
                  <ClipboardList />
                </div>
                <div className="summary-info">
                  <h3>Evening Overall</h3>
                  <p>{afternoonPercentage}%</p>
                  <span className="sub-text">Classes: {overall.afternoon.total}</span>
                </div>
              </div>
            </div>

            {/* Subject-wise Cards */}
            <div className="subjects-grid">
              {attendanceData.map((item) => {
                const total = item.present + item.absent;
                const percentage = total > 0 ? (item.present / total) * 100 : 0;
                let statusClass = "good";
                if (percentage < 75) statusClass = "poor";
                else if (percentage < 85) statusClass = "average";

                return (
                  <div
                    key={item.subject}
                    className="subject-card"
                    onClick={() => setSelectedSubject(item)}
                  >
                    <div className="subject-title">{item.subject}</div>

                    <div className="subject-stats">
                      <div className="stat-item">
                        <span className="stat-label">Conducted</span>
                        <span className="stat-value">{total}</span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Attended</span>
                        <span className="stat-value">{item.present}</span>
                      </div>
                    </div>

                    <div className="progress-bar-container">
                      <div
                        className={`progress-bar ${statusClass}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    
                    <div className={`attendance-percentage ${statusClass}`}>
                      {percentage.toFixed(1)}%
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Detailed History Modal */}
      {selectedSubject && (
        <div className="modal-overlay" onClick={() => setSelectedSubject(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{selectedSubject.subject}</h2>
                <p>Attendance History</p>
              </div>
              <button className="close-btn" onClick={() => setSelectedSubject(null)}>
                <X />
              </button>
            </div>
            
            <div className="modal-body">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Period</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSubject.history.map((record, index) => {
                    // Format date (e.g., 2026-07-18 to 18-07-2026)
                    let formattedDate = record.date;
                    if (record.date.includes("-")) {
                      const parts = record.date.split("-");
                      if (parts.length === 3 && parts[0].length === 4) {
                        formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
                      }
                    }

                    return (
                      <tr key={index}>
                        <td>{formattedDate}</td>
                        <td>
                          Period {record.period} <br/>
                          <span style={{fontSize: '12px', color: '#666'}}>
                            ({record.session === "Forenoon" ? "Morning" : "Evening"})
                          </span>
                        </td>
                        <td>
                          {record.isPresent ? (
                            <span className="status-badge present">
                              <CheckCircle size={14} /> Present
                            </span>
                          ) : (
                            <span className="status-badge absent">
                              <XCircle size={14} /> Absent
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentAttendance;
