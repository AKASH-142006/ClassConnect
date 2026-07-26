import { useState } from "react";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { Link } from "react-router-dom";
import "../css/Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();

        // Save user information locally
        localStorage.setItem("uid", user.uid);
        localStorage.setItem("role", userData.role);
        localStorage.setItem("name", userData.name || "");
        localStorage.setItem("department", userData.department || "");
        localStorage.setItem("year", userData.year || "");

        // Save register number
        localStorage.setItem(
          "registerNo",
          userData.registerNo || ""
        );

        // Save email username
        const facultyId =
          user.email?.split("@")[0].toLowerCase() || "";

        localStorage.setItem("facultyId", facultyId);

        navigate("/dashboard");
      } else {
        alert("User data not found.");
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-container">
        <h2>Welcome Back 👋</h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
        >
          <input
            className="login-input"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <br />
          <br />

          <input
            className="login-input"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <br />
          <br />

          <button className="login-btn" type="submit">
            Login
          </button>
        </form>

        <p>
          Don't have an account?{" "}
          <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;