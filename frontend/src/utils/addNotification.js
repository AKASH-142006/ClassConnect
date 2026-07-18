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
  senderId,
  senderRole,

  subject,

  targetRoles = [],
  targetUsers = [],

  assignmentId = null,
  noteId = null,
  studentNoteId = null,
  announcementId = null,
  doubtId = null,
}) => {
  try {
    const targets = [];
    if (targetRoles && targetRoles.length > 0) {
      targets.push(...targetRoles);
    }
    if (targetUsers && targetUsers.length > 0) {
      targets.push(...targetUsers);
    }

    await addDoc(collection(db, "notifications"), {
      title,
      message,

      sender,
      senderId,
      senderRole,

      subject,

      targetRoles,
      targetUsers,
      targets, // Used for optimized fetching

      assignmentId,
      noteId,
      studentNoteId,
      announcementId,
      doubtId,

      readBy: [],

      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(error);
  }
};

export default addNotification;