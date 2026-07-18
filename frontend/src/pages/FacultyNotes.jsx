import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { collection, addDoc, Timestamp, getDocs, deleteDoc, doc } from "firebase/firestore";
import toast from "react-hot-toast";
import { ArrowLeft, Book, Clock, ExternalLink, Plus, Search, Trash2, FileText, User } from "lucide-react";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import "../css/FacultyAssignment.css";
import "../css/Notes.css";
import addNotification from "../utils/addNotification";

function FacultyNotes() {
  const { subject } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [deleteId, setDeleteId] = useState(null);

  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");

 const fetchNotes = async () => {
  if (!subject) return;

  try {
    setLoading(true);

    const subjectName = decodeURIComponent(subject).trim();

    console.log("Reading Subject:", subjectName);

    const snapshot = await getDocs(
      collection(db, "facultyNotes", subjectName, "notes")
    );

    console.log("Documents Found:", snapshot.size);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    console.log("Notes:", data);

    setNotes(data);
  } catch (error) {
    console.error(error);
    toast.error("Failed to load notes");
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchNotes();
  }, [subject]);

 const handleUpload = async (e) => {
  e.preventDefault();

  if (!title || !link) {
    toast.error("Please fill all fields");
    return;
  }

  const uploadPromise = async () => {

    // Upload Note
    const noteRef = await addDoc(
  collection(
    db,
    "facultyNotes",
    decodeURIComponent(subject),
    "notes"
  ),
  {
    title,
    link,
    uploadedBy: localStorage.getItem("name") || "Faculty",
    uploadedAt: Timestamp.now(),
  }
);
    // Create Notification
    await addNotification({
      title: "Faculty Notes Uploaded",
      message: `${title} has been uploaded.`,
      sender: localStorage.getItem("name"),
      senderId: localStorage.getItem("uid"),
      senderRole: localStorage.getItem("role"),
      subject: decodeURIComponent(subject),
      targetRoles: ["Student", "CR"],
      noteId: noteRef.id,
    });
    setTitle("");
    setLink("");
    setShowForm(false);

    fetchNotes();
  };

  toast.promise(uploadPromise(), {
    loading: "Uploading note...",
    success: "Note uploaded successfully!",
    error: "Failed to upload note.",
  });
};

  const handleDelete = async () => {
    if (!deleteId) return;
    const deletePromise = async () => {
      // Find the note title before deleting
      const noteToDelete = notes.find(n => n.id === deleteId);
      const noteTitle = noteToDelete ? noteToDelete.title : "A note";
      
      await deleteDoc(
        doc(db, "facultyNotes", decodeURIComponent(subject), "notes", deleteId)
      );
      
      await addNotification({
        title: "Notes Deleted",
        message: `${noteTitle} has been removed.`,
        sender: localStorage.getItem("name"),
        senderId: localStorage.getItem("uid"),
        senderRole: localStorage.getItem("role"),
        subject: decodeURIComponent(subject),
        targetRoles: ["Student", "CR"],
      });
      
      fetchNotes();
    };

    toast.promise(deletePromise(), {
      loading: "Deleting note...",
      success: "Note deleted.",
      error: "Failed to delete note.",
    });
    setDeleteId(null);
  };

  const filteredAndSortedNotes = notes
    .filter((n) => n.title.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "latest") return b.uploadedAt.seconds - a.uploadedAt.seconds;
      if (sortBy === "oldest") return a.uploadedAt.seconds - b.uploadedAt.seconds;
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
            <Book size={28} color="var(--primary)" />
            {decodeURIComponent(subject)} - Faculty Notes
          </h1>
        </div>

        {role === "Faculty" && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} style={{ display: 'inline', marginRight: '0.5rem' }} /> 
            Add Notes
          </button>
        )}
      </div>

      <div className="controls-section">
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search notes..."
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
        </select>
      </div>

      {filteredAndSortedNotes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <FileText size={32} />
          </div>
          <h3>No Notes Found</h3>
          <p>There are currently no faculty notes available for this subject.</p>
        </div>
      ) : (
        <div className="notes-grid">
          {filteredAndSortedNotes.map((note) => (
            <div key={note.id} className="card note-card">
              <div className="note-header">
                <h3 className="note-title">{note.title}</h3>
              </div>
              
              <div className="note-meta-container">
                <div className="note-meta">
                  <User size={14} /> {note.uploadedBy}
                </div>
                <div className="note-meta">
                  <Clock size={14} /> {new Date(note.uploadedAt.seconds * 1000).toLocaleString()}
                </div>
              </div>

              <div className="note-actions">
                <a href={note.link} target="_blank" rel="noopener noreferrer" className="btn-open">
                  <ExternalLink size={16} /> Open Note
                </a>

                {role === "Faculty" && (
                  <button className="btn-icon-danger" onClick={() => setDeleteId(note.id)}>
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Note Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="text-xl font-bold mb-4">Upload Faculty Note</h2>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label>Topic Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Chapter 1"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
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
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Note"
        message="Are you sure you want to delete this note? This action cannot be undone."
      />
    </div>
  );
}

export default FacultyNotes;
