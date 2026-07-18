import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import ChatHeader from "../components/ChatHeader";
import { db } from "../firebase";
import { collection, addDoc, onSnapshot, Timestamp, query, orderBy, deleteDoc, doc } from "firebase/firestore";
import toast from "react-hot-toast";
import { Send, Trash2 } from "lucide-react";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import "../css/Chat.css";

function Chat() {
  const { subject } = useParams();
  const userName = localStorage.getItem("name") || "User";

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  
  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!subject) return;

    const q = query(
      collection(db, "chats", decodeURIComponent(subject), "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(data);

      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    });

    return () => unsubscribe();
  }, [subject]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      const docRef = await addDoc(
        collection(db, "chats", decodeURIComponent(subject), "messages"),
        {
          message: message.trim(),
          sender: userName,
          createdAt: Timestamp.now(),
        }
      );
      setMessage("");
      inputRef.current?.focus();
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      console.error(error);
      toast.error("Message Failed");
    }
    await addNotification({
      title: "New chat message",
      message: `${message.substring(0, 30)}...`,
      sender: localStorage.getItem("name"),
      senderId: localStorage.getItem("uid"),
      senderRole: localStorage.getItem("role"),
      subject: decodeURIComponent(subject),
      targetRoles: ["Student", "CR", "Faculty"],
    });
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(
        doc(db, "chats", decodeURIComponent(subject), "messages", deleteId)
      );
      toast.success("Message deleted");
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
        {messages.length === 0 ? (
          <div className="empty-state" style={{ marginTop: "2rem", border: "none", background: "transparent" }}>
            <h3 style={{ color: "var(--text-secondary)" }}>No messages yet</h3>
            <p style={{ color: "var(--text-muted)" }}>Start the discussion 🚀</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isSent = msg.sender === userName;
            return (
              <div
                key={msg.id}
                className={`message-wrapper ${isSent ? "sent" : "received"}`}
              >
                <div className="message-bubble">
                  {!isSent && <div className="message-sender">{msg.sender}</div>}
                  <div className="message-text">{msg.message}</div>
                  <div className="message-footer">
                    <span>{formatTime(msg.createdAt)}</span>
                    {isSent && (
                      <button 
                        className="message-delete-btn" 
                        onClick={() => setDeleteId(msg.id)}
                        title="Delete message"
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
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") sendMessage();
          }}
        />
        <button
          className="send-btn"
          onClick={sendMessage}
          disabled={!message.trim()}
        >
          <Send size={20} style={{ marginLeft: "2px" }} />
        </button>
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Message"
        message="Are you sure you want to delete this message?"
      />
    </div>
  );
}

export default Chat;
