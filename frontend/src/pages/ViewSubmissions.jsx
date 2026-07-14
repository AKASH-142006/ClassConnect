import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import "../css/ViewSubmissions.css";

function ViewSubmissions() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const snapshot = await getDocs(
        collection(
          db,
          "assignmentSubmissions",
          assignmentId,
          "submissions"
        )
      );

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      data.sort((a, b) =>
  a.student.localeCompare(b.student)
);

setSubmissions(data);
    } catch (err) {
      console.log(err);
    }
  };
const sortedSubmissions = [...submissions].sort((a, b) =>
  a.student.localeCompare(b.student)
);
  return (
    <div style={{ padding: "30px" }}>
     <div className="view-header">

    <button
        className="back-btn"
        onClick={() => navigate(-1)}
    >
        ← Back
    </button>

    <h1>📄 Student Submissions</h1>

</div>

      {submissions.length === 0 ? (
        <h3>No Student Submitted Yet</h3>
      ) : (
        <table
          border="1"
          cellPadding="10"
          style={{
            width: "100%",
            marginTop: "20px",
            borderCollapse: "collapse",
          }}
        >
          <thead>
  <tr>
    <th>S.No</th>
    <th>Register No</th>
    <th>Student Name</th>
    <th>Submitted Time</th>
    <th>Assignment</th>
  </tr>
</thead>

          <tbody>
  {sortedSubmissions.map((item, index) => (
    <tr key={item.id}>
      <td>{index + 1}</td>

      <td>
        {`24CSR${String(index + 1).padStart(3, "0")}`}
      </td>

      <td>{item.student}</td>

      <td>
        {new Date(
          item.submittedAt.seconds * 1000
        ).toLocaleString()}
      </td>

      <td>
        <a
          href={item.driveLink}
          target="_blank"
          rel="noreferrer"
          className="view-file-btn"
        >
          Open File
        </a>
      </td>
    </tr>
  ))}
</tbody>
        </table>
      )}
    </div>
  );
}

export default ViewSubmissions;