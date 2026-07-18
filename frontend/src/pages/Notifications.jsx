import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  orderBy,
  doc,
  updateDoc,
  where,
  onSnapshot,
  arrayUnion
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem("role");
    const uid = localStorage.getItem("uid");

    const q = query(
      collection(db, "notifications"),
      where("targets", "array-contains-any", [role, uid]),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      const filtered = data.filter((item) => {
        if (item.senderId === uid) return false;
        return true;
      });

      setNotifications(filtered);
    });

    return () => unsubscribe();
  }, []);

const openNotification = async (item) => {
  const uid = localStorage.getItem("uid");
  
  if (!item.readBy || !item.readBy.includes(uid)) {
    await updateDoc(doc(db, "notifications", item.id), {
      readBy: arrayUnion(uid),
    });
  }

  if (item.assignmentId) {
    navigate(`/submit-assignment/${encodeURIComponent(item.subject)}/${item.assignmentId}`);
    return;
  }

  if (item.noteId) {
    navigate(`/faculty-notes/${encodeURIComponent(item.subject)}`);
    return;
  }
  
  if (item.studentNoteId) {
    navigate(`/student-notes/${encodeURIComponent(item.subject)}`);
    return;
  }

  if (item.announcementId) {
    navigate(`/announcements/${encodeURIComponent(item.subject)}`);
    return;
  }

  if (item.doubtId) {
    navigate(`/doubts/${encodeURIComponent(item.subject)}`);
    return;
  }
  
  // Discussion chat redirect (if we pass subject)
  if (item.subject) {
     navigate(`/chat/${encodeURIComponent(item.subject)}`);
  }
};

  const uid = localStorage.getItem("uid");

  return (
    <div style={{ padding: "30px" }}>
      <h1>Notifications</h1>

      {notifications.length === 0 ? (
        <p>No Notifications</p>
      ) : (
        notifications.map((item) => (
          <div
            key={item.id}
            onClick={() => openNotification(item)}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              marginBottom: "15px",
              borderRadius: "10px",
              background: item.readBy && item.readBy.includes(uid) ? "#fff" : "#eef6ff",
              cursor: "pointer",
              transition: "0.3s",
            }}
          >
            <h3>{item.title}</h3>

            <p>{item.message}</p>

            <p>
              <b>Subject :</b> {item.subject}
            </p>

           <p>
              <b>Posted By :</b> {item.sender || "Faculty"}
           </p>
          </div>
        ))
      )}
    </div>
  );
}

export default Notifications;