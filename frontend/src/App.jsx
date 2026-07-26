import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Timetable from "./pages/Timetable";
import SubjectPage from "./pages/SubjectPage";
import FacultyNotes from "./pages/FacultyNotes";
import StudentNotes from "./pages/StudentNotes";
import FacultyAssignment from "./pages/FacultyAssignment";
import Chat from "./pages/Chat";
import Doubts from "./pages/Doubts";
import FacultySubjects from "./pages/FacultySubjects";
import Announcements from "./pages/Announcements";
import FacultySubjectPage from "./pages/FacultySubjects";
import CRPanel from "./pages/CRDashboard";
import CRSubjects from "./pages/CRSubjects";
import SubmitAssignment from "./pages/SubmitAssignment";
import ViewSubmissions from "./pages/ViewSubmissions";

// Pages
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Attendance from "./pages/Attendance";
import StudentAttendance from "./pages/StudentAttendance";
import EditOldAttendance from "./pages/EditOldAttendance";

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: "Inter, sans-serif",
            borderRadius: "10px",
            background: "#333",
            color: "#fff",
          },
        }}
      />

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/timetable/:day" element={<Timetable />} />
        <Route path="/subject/:subject" element={<SubjectPage />} />

        <Route path="/faculty-notes/:subject" element={<FacultyNotes />} />
        <Route path="/student-notes/:subject" element={<StudentNotes />} />

        <Route path="/chat/:subject" element={<Chat />} />
        <Route path="/doubts/:subject" element={<Doubts />} />

        <Route path="/faculty-subjects" element={<FacultySubjects />} />
        <Route path="/faculty-subject/:subject" element={<FacultySubjectPage />} />
        <Route path="/faculty-assignment/:subject" element={<FacultyAssignment />} />

        <Route path="/announcements/:subject" element={<Announcements />} />

        <Route path="/cr-panel" element={<CRPanel />} />
        <Route path="/cr-subjects" element={<CRSubjects />} />

        <Route
          path="/submit-assignment/:subject/:assignmentId"
          element={<SubmitAssignment />}
        />

        <Route
          path="/view-submissions/:assignmentId"
          element={<ViewSubmissions />}
        />

        {/* New Pages */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/student-attendance" element={<StudentAttendance />} />
        <Route path="/edit-old-attendance" element={<EditOldAttendance />} />
      </Routes>
    </>
  );
}

export default App;