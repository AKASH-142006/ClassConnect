import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { collection, addDoc, Timestamp, getDocs, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import toast from "react-hot-toast";
import { ArrowLeft, Bell, Clock, Plus, Search, Trash2, Megaphone } from "lucide-react";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import "../css/FacultyAssignment.css"; // Reuse general page layout styles
import "../css/Announcements.css";

function Announcements() {
  const { subject } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [deleteId, setDeleteId] = useState(null);
  
  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const fetchAnnouncements = async () => {
    if (!subject) return;
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, "announcements", decodeURIComponent(subject), "announcements"));
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setAnnouncements(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load announcements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [subject]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      toast.error("Please fill all fields");
      return;
    }

    const uploadPromise = async () => {
      await addDoc(collection(db, "announcements", decodeURIComponent(subject), "announcements"), {
        title,
        description,
uploadedBy: localStorage.getItem("name"),
role: localStorage.getItem("role"),
        uploadedAt: Timestamp.now(),
      });
      await addNotification({
        title: "New Announcement",
        message: title,
        sender: localStorage.getItem("name"),
        senderId: localStorage.getItem("uid"),
        senderRole: localStorage.getItem("role"),
        subject: decodeURIComponent(subject),
        targetRoles: ["Student", "CR"],
        announcementId: announcementRef.id,
      });
      setTitle("");
      setDescription("");
      setShowForm(false);
      fetchAnnouncements();
    };

    toast.promise(uploadPromise(), {
      loading: "Posting announcement...",
      success: "Announcement posted successfully!",
      error: "Failed to post announcement.",
    });
    
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const deletePromise = async () => {
      const annToDelete = announcements.find(a => a.id === deleteId);
      const annTitle = annToDelete ? annToDelete.title : "An announcement";
      
      await deleteDoc(doc(db, "announcements", decodeURIComponent(subject), "announcements", deleteId));
      
      await addNotification({
        title: "Announcement Deleted",
        message: `${annTitle} has been removed.`,
        sender: localStorage.getItem("name"),
        senderId: localStorage.getItem("uid"),
        senderRole: localStorage.getItem("role"),
        subject: decodeURIComponent(subject),
        targetRoles: ["Student", "CR"],
      });
      
      fetchAnnouncements();
    };
    
    toast.promise(deletePromise(), {
      loading: "Deleting announcement...",
      success: "Announcement deleted.",
      error: "Failed to delete.",
    });
    setDeleteId(null);
  };

  const filteredAndSortedAnnouncements = announcements
    .filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.description.toLowerCase().includes(searchQuery.toLowerCase()))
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
            <Bell size={28} color="var(--primary)" />
            {decodeURIComponent(subject)} Announcements
          </h1>
        </div>
        
        {(role === "Faculty" || role === "CR") && (
  <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} style={{ display: 'inline', marginRight: '0.5rem' }} /> 
            Post Announcement
          </button>
        )}
      </div>

      <div className="controls-section">
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search announcements..."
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

      {filteredAndSortedAnnouncements.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Megaphone size={32} />
          </div>
          <h3>No Announcements</h3>
          <p>There are currently no announcements for this subject.</p>
        </div>
      ) : (
        <div className="announcements-list">
          {filteredAndSortedAnnouncements.map((announcement) => (
            <div key={announcement.id} className="card announcement-card">
              <div className="announcement-header">
                <div className="announcement-user-info">
                  <div className="user-avatar">
                    {announcement.uploadedBy.charAt(0)}
                  </div>
                  <div className="announcement-meta">
                    <span className="announcement-author">
  {announcement.uploadedBy} ({announcement.role})
</span>
                    <span className="announcement-time">
                      <Clock size={12} />
                      {new Date(announcement.uploadedAt.seconds * 1000).toLocaleString()}
                    </span>
                  </div>
                </div>
                
                {(role === "Faculty" || role === "CR") && (
  <button
    className="delete-btn"
    onClick={() => setDeleteId(announcement.id)}
  >
    <Trash2 size={18} />
  </button>
)}
              </div>
              
              <h3 className="announcement-title">{announcement.title}</h3>
              <p className="announcement-content">{announcement.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Post Announcement Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="text-xl font-bold mb-4">Post New Announcement</h2>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Exam Schedule Update"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="input-field"
                  placeholder="Details about the announcement..."
                  rows="5"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Post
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
        title="Delete Announcement"
        message="Are you sure you want to delete this announcement? This action cannot be undone."
      />
    </div>
  );
}

export default Announcements;
