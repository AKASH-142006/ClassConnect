import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import addNotification from "../utils/addNotification";
import { collection, addDoc, Timestamp, getDocs, deleteDoc, doc } from "firebase/firestore";
import toast from "react-hot-toast";
import { ArrowLeft, BookOpen, Clock, ExternalLink, Plus, Search, Trash2, Calendar, FileText } from "lucide-react";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import "../css/FacultyAssignment.css";

function FacultyAssignment() {
  const { subject } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
const [dueDate, setDueDate] = useState("");
const [link, setLink] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [deleteId, setDeleteId] = useState(null);
  
  // Form State


  const fetchAssignments = async () => {
    if (!subject) return;
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, "assignments", decodeURIComponent(subject), "assignments"));
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setAssignments(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [subject]);
  const uploadedBy = localStorage.getItem("name") || "Faculty";

  const handleUpload = async (e) => {
  e.preventDefault();

  if (!title || !description || !dueDate || !link) {
    toast.error("Please fill all fields");
    return;
  }

  const uploadPromise = async () => {

    // Create Assignment
    const assignmentRef = await addDoc(
      collection(
        db,
        "assignments",
        decodeURIComponent(subject),
        "assignments"
      ),
      {
        title,
        description,
        dueDate,
        link,
        uploadedBy: localStorage.getItem("name") || "Faculty",
        uploadedAt: Timestamp.now(),
      }
    );

    // Create Notification
    await addNotification({
      title: "New Assignment",
      message: `${title} has been uploaded.`,
      sender: localStorage.getItem("name"),
      senderId: localStorage.getItem("uid"),
      senderRole: "Faculty",
      targetRoles: ["Student", "CR"],
      subject: decodeURIComponent(subject),
      assignmentId: assignmentRef.id,
    });

    setTitle("");
    setDescription("");
    setDueDate("");
    setLink("");
    setShowForm(false);

    fetchAssignments();
  };

  toast.promise(uploadPromise(), {
    loading: "Creating assignment...",
    success: "Assignment created successfully!",
    error: "Failed to create assignment.",
  });
};

  const handleDelete = async () => {
    if (!deleteId) return;
    const deletePromise = async () => {
      // Find the assignment title before deleting
      const assignmentToDelete = assignments.find(a => a.id === deleteId);
      const assignmentTitle = assignmentToDelete ? assignmentToDelete.title : "An assignment";
      
      await deleteDoc(doc(db, "assignments", decodeURIComponent(subject), "assignments", deleteId));
      
      await addNotification({
        title: "Assignment Deleted",
        message: `${assignmentTitle} has been removed.`,
        sender: localStorage.getItem("name"),
        senderId: localStorage.getItem("uid"),
        senderRole: localStorage.getItem("role"),
        subject: decodeURIComponent(subject),
        targetRoles: ["Student", "CR"],
      });
      
      fetchAssignments();
    };
    
    toast.promise(deletePromise(), {
      loading: "Deleting assignment...",
      success: "Assignment deleted.",
      error: "Failed to delete.",
    });
    setDeleteId(null);
  };

  const filteredAndSortedAssignments = assignments
    .filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.description.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "latest") return b.uploadedAt.seconds - a.uploadedAt.seconds;
      if (sortBy === "oldest") return a.uploadedAt.seconds - b.uploadedAt.seconds;
      // Sort by due date (assuming yyyy-mm-dd string comparison works)
      if (sortBy === "dueDate") return new Date(a.dueDate) - new Date(b.dueDate);
      return 0;
    });

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> Back
          </button>
          <h1 className="page-title mt-4">
            <BookOpen size={28} color="var(--primary)" />
            {decodeURIComponent(subject)} Assignments
          </h1>
        </div>
        
        {role === "Faculty" && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} style={{ display: 'inline', marginRight: '0.5rem' }} /> 
            Create Assignment
          </button>
        )}
      </div>

      <div className="controls-section">
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search assignments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select 
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="latest">Latest First</option>
          <option value="oldest">Oldest First</option>
          <option value="dueDate">Due Date</option>
        </select>
      </div>

      {filteredAndSortedAssignments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FileText size={32} />
          </div>
          <h3>No Assignments Found</h3>
          <p>There are currently no assignments posted for this subject.</p>
        </div>
      ) : (
        <div className="assignments-grid">
          {filteredAndSortedAssignments.map((assignment) => (
            <div key={assignment.id} className="card assignment-card">
              <div className="assignment-header">
                <div>
                  <h3 className="assignment-title">{assignment.title}</h3>
                  <div className="assignment-meta">
                    <Clock size={14} /> Posted by {assignment.uploadedBy} on {new Date(assignment.uploadedAt.seconds * 1000).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              <div className="assignment-due">
                <Calendar size={14} /> Due: {new Date(assignment.dueDate).toLocaleDateString()}
              </div>
              
              <p className="assignment-desc">{assignment.description}</p>
              
             <div className="assignment-actions">
  <a
    href={assignment.link}
    target="_blank"
    rel="noopener noreferrer"
    className="btn-open"
  >
    <ExternalLink size={16} />
    Open Link
  </a>

  {/* Student & CR */}
  {(role === "Student" || role === "CR") && (
    <button
      className="btn-primary"
      onClick={() =>
        navigate(
          `/submit-assignment/${encodeURIComponent(subject)}/${assignment.id}`
        )
      }
    >
      Submit Assignment
    </button>
  )}

  {/* Faculty */}
  {role === "Faculty" && (
    <>
      <button
        className="btn-primary"
        onClick={() =>
          navigate(`/view-submissions/${assignment.id}`)
        }
      >
        View Submissions
      </button>

      <button
        className="btn-icon-danger"
        onClick={() => setDeleteId(assignment.id)}
      >
        <Trash2 size={18} />
      </button>
    </>
  )}
</div>
            </div>
          ))}
        </div>
      )}

      {/* Create Assignment Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="text-xl font-bold mb-4">Create New Assignment</h2>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label>Assignment Title</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Chapter 1 Exercise"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="input-field"
                  placeholder="Details about the assignment..."
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Google Drive Link</label>
                <input
                  type="url"
                  className="input-field"
                  placeholder="https://drive.google.com/..."
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  required
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Assignment"
        message="Are you sure you want to delete this assignment? This action cannot be undone."
      />
    </div>
  );
}

export default FacultyAssignment;
