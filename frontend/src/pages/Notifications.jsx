import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    const q = query(
      collection(db, "notifications"),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));

    setNotifications(data);

    // Mark all notifications as read
    for (const item of data) {
      if (!item.read) {
        await updateDoc(doc(db, "notifications", item.id), {
          read: true,
        });
      }
    }
  };

const openNotification = (item) => {

  if (item.assignmentId) {
    navigate(
      `/submit-assignment/${encodeURIComponent(item.subject)}/${item.assignmentId}`
    );
    return;
  }

  if (item.noteId) {
    navigate(`/faculty-notes/${encodeURIComponent(item.subject)}`);
    return;
  }

  if (item.announcementId) {
    navigate(`/announcements/${encodeURIComponent(item.subject)}`);
    return;
  }

};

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
  background: item.read ? "#fff" : "#eef6ff",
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