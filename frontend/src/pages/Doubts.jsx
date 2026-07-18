import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import ChatHeader from "../components/ChatHeader";
import { db } from "../firebase";
import { collection, addDoc, onSnapshot, Timestamp, query, orderBy, deleteDoc, doc } from "firebase/firestore";
import toast from "react-hot-toast";
import { Send, Trash2 } from "lucide-react";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import "../css/Chat.css"; // Reuse chat CSS for doubts

function Doubts() {
  const { subject } = useParams();
  const currentUser = localStorage.getItem("name") || "Student";

  const [doubt, setDoubt] = useState("");
  const [doubts, setDoubts] = useState([]);
  const [deleteId, setDeleteId] = useState(null);

  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!subject) return;

    const q = query(
      collection(db, "doubts", decodeURIComponent(subject), "questions"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setDoubts(data);

      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    });

    return () => unsubscribe();
  }, [subject]);

  const postDoubt = async () => {
    if (!doubt.trim()) return;

    try {
      const docRef = await addDoc(
        collection(db, "doubts", decodeURIComponent(subject), "questions"),
        {
          doubt: doubt.trim(),
          sender: currentUser,
          createdAt: Timestamp.now(),
        }
      );
      setDoubt("");
      inputRef.current?.focus();
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      console.error(error);
      toast.error("Failed to post doubt");
    }
    const role = localStorage.getItem("role");
    await addNotification({
      title: role === "Student" || role === "CR" ? "New Doubt Posted" : "Faculty Reply to Doubt",
      message: `${doubt.substring(0, 30)}...`,
      sender: localStorage.getItem("name"),
      senderId: localStorage.getItem("uid"),
      senderRole: role,
      subject: decodeURIComponent(subject),
      targetRoles: role === "Faculty" ? ["Student", "CR"] : ["Faculty"],
      doubtId: docRef.id,
    });
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(
        doc(db, "doubts", decodeURIComponent(subject), "questions", deleteId)
      );
      toast.success("Doubt deleted");
    } catch (error) {
      console.error(error);
      toast.error("Delete Failed");
    } finally {
      setDeleteId(null);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate();
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="chat-container">
      <ChatHeader subject={subject || ""} />

      <div className="messages-area">
        {doubts.length === 0 ? (
          <div className="empty-state" style={{ marginTop: "2rem", border: "none", background: "transparent" }}>
            <h3 style={{ color: "var(--text-secondary)" }}>No doubts posted yet</h3>
            <p style={{ color: "var(--text-muted)" }}>Ask your first doubt 🚀</p>
          </div>
        ) : (
          doubts.map((item) => {
            const isSent = item.sender === currentUser;
            return (
              <div
                key={item.id}
                className={`message-wrapper ${isSent ? "sent" : "received"}`}
              >
                <div className="message-bubble" style={{ backgroundColor: isSent ? "#e0e7ff" : "white" }}>
                  {!isSent && <div className="message-sender">{item.sender}</div>}
                  <div className="message-text">{item.doubt}</div>
                  <div className="message-footer">
                    <span>{formatTime(item.createdAt)}</span>
                    {isSent && (
                      <button 
                        className="message-delete-btn" 
                        onClick={() => setDeleteId(item.id)}
                        title="Delete doubt"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} style={{ height: "1px" }}></div>
      </div>

      <div className="input-area">
        <input
          ref={inputRef}
          type="text"
          className="chat-input"
          placeholder="Ask your doubt..."
          value={doubt}
          onChange={(e) => setDoubt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") postDoubt();
          }}
        />
        <button
          className="send-btn"
          onClick={postDoubt}
          disabled={!doubt.trim()}
          style={{ backgroundColor: "var(--primary)" }}
        >
          <Send size={20} style={{ marginLeft: "2px" }} />
        </button>
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Doubt"
        message="Are you sure you want to delete this doubt?"
      />
    </div>
  );
}

export default Doubts;
