import { useState } from "react";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Link } from "react-router-dom";
import "../css/Register.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [role, setRole] = useState("Student");
  const [registerNo, setRegisterNo] = useState("");

  const handleRegister = async () => {
    try {
      // Create user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // Save extra details in Firestore
      await setDoc(doc(db, "users", user.uid), {
        name,
        email,
        department,
        year,
        role,
        registerNo: (role === "Student" || role === "CR") ? registerNo : "",
        createdAt: new Date(),
      });

      alert("Registration Successful!");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="register-page-wrapper">
      <div className="register-container">
        <h2>Register</h2>

        <input
          className="register-input"
          placeholder="Name"
          onChange={(e) => setName(e.target.value)}
        />

        <br /><br />

        <input
          className="register-input"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <br /><br />

        <input
          className="register-input"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <br /><br />

        <input
          className="register-input"
          placeholder="Department"
          onChange={(e) => setDepartment(e.target.value)}
        />

        <br /><br />

        <input
          className="register-input"
          placeholder="Year"
          onChange={(e) => setYear(e.target.value)}
        />

        <br /><br />

        <select onChange={(e) => setRole(e.target.value)} className="register-input">
          <option>Student</option>
          <option>Faculty</option>
          <option>CR</option>
          <option>Admin</option>
        </select>

        <br /><br />

        {(role === "Student" || role === "CR") && (
          <>
            <input
              className="register-input"
              placeholder="Register Number (e.g. 24CSR001)"
              onChange={(e) => setRegisterNo(e.target.value)}
            />
            <br /><br />
          </>
        )}

        <button className="register-btn" onClick={handleRegister}>
          Register
        </button>

        <br />
        <br />

        <p className="login-link">
          Already have an account?{" "}
          <Link to="/">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
