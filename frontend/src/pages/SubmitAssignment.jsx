import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  Timestamp,
} from "firebase/firestore";
import toast from "react-hot-toast";
import "../css/SubmitAssignment.css";

function SubmitAssignment() {
  const { subject } = useParams();
  const navigate = useNavigate();

  const studentName = localStorage.getItem("name");

  const [assignments, setAssignments] = useState([]);
  const [submitted, setSubmitted] = useState({});

  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");

  const fetchAssignments = async () => {
    try {
      const snapshot = await getDocs(
        collection(
          db,
          "assignments",
          decodeURIComponent(subject),
          "assignments"
        )
      );

      const assignmentList = [];
      const submittedMap = {};

      for (const assignment of snapshot.docs) {
        assignmentList.push({
          id: assignment.id,
          ...assignment.data(),
        });

        const submissionSnapshot = await getDocs(
          collection(
            db,
            "assignmentSubmissions",
            assignment.id,
            "submissions"
          )
        );

        submissionSnapshot.forEach((subDoc) => {
          const sub = subDoc.data();

          if (sub.student === studentName) {
            submittedMap[assignment.id] = {
              id: subDoc.id,
              ...sub,
            };
          }
        });
      }

      setAssignments(assignmentList);
      setSubmitted(submittedMap);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [subject]);

  const handleSubmit = async (assignmentId) => {
    if (!link) {
      toast.error("Paste Google Drive Link");
      return;
    }

    try {
      await addDoc(
        collection(
          db,
          "assignmentSubmissions",
          assignmentId,
          "submissions"
        ),
        {
          student: studentName,
          assignmentTitle: title,
          driveLink: link,
          submittedAt: Timestamp.now(),
        }
      );

      toast.success("Assignment Submitted");

      setLink("");
      fetchAssignments();
    } catch (err) {
      console.log(err);
      toast.error("Submission Failed");
    }
  };

  const handleDelete = async (assignmentId, submissionId) => {
    try {
      await deleteDoc(
        doc(
          db,
          "assignmentSubmissions",
          assignmentId,
          "submissions",
          submissionId
        )
      );

      toast.success("Submission Deleted");

      fetchAssignments();
    } catch (err) {
      console.log(err);
      toast.error("Delete Failed");
    }
  };
  return (
  <div className="submit-container">
    <button className="back-btn" onClick={() => navigate(-1)}>
      ← Back
    </button>

    <h1 className="submit-title">
      {decodeURIComponent(subject)} Assignments
    </h1>

    {assignments.length === 0 ? (
      <h3>No Assignments Available</h3>
    ) : (
      assignments.map((assignment) => (
        <div className="assignment-box" key={assignment.id}>
          <h2>{assignment.title}</h2>

          <p>{assignment.description}</p>

          <p>
            <b>Due Date :</b> {assignment.dueDate}
          </p>

          <a
            href={assignment.link}
            target="_blank"
            rel="noreferrer"
            className="assignment-link"
          >
            📄 View Assignment
          </a>

          <hr />

          {submitted[assignment.id] ? (
            <div className="submitted-card">
              <h3 className="submitted-title">
                ✅ Assignment Submitted
              </h3>

              <p>
                Submitted by{" "}
                <b>{submitted[assignment.id].student}</b>
              </p>

              <a
  className="submitted-link"
  href={submitted[assignment.id].driveLink}
  target="_blank"
  rel="noreferrer"
>
  Open Submitted File
</a>

<div className="delete-btn-container">
  <button
    className="delete-submit-btn"
    onClick={() =>
      handleDelete(
        assignment.id,
        submitted[assignment.id].id
      )
    }
  >
    🗑 Delete Submission
  </button>
</div>
            </div>
          ) : (
            <>
              <input
                type="url"
                placeholder="Paste Google Drive Link"
                value={link}
                onChange={(e) => {
                  setTitle(assignment.title);
                  setLink(e.target.value);
                }}
                className="submit-input"
              />

              <button
                className="submit-btn"
                onClick={() => handleSubmit(assignment.id)}
              >
                Submit Assignment
              </button>
            </>
          )}
        </div>
      ))
    )}
  </div>
);
}

export default SubmitAssignment;