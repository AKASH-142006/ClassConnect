import { db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

const addNotification = async ({
  title,
  message,
  sender,
  role,
  subject,
  assignmentId = null,
  noteId = null,
  announcementId = null,
}) => {
  try {
    await addDoc(collection(db, "notifications"), {
      title,
      message,
      sender: sender || "Faculty",
      role,
      subject,
      assignmentId,
      noteId,
      announcementId,
      createdAt: serverTimestamp(),
      read: false,
    });
  } catch (error) {
    console.error("Notification Error:", error);
  }
};

export default addNotification;