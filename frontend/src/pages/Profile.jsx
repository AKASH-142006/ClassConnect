import React, { useState, useEffect } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import DashboardHeader from "../components/DashboardHeader";
import toast from "react-hot-toast";

function Profile() {
  const [registerNo, setRegisterNo] = useState(localStorage.getItem("registerNo") || "");
  const [saving, setSaving] = useState(false);
  const uid = localStorage.getItem("uid");
  const role = localStorage.getItem("role");

  const handleSave = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, { registerNo });
      localStorage.setItem("registerNo", registerNo);
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    }
    setSaving(false);
  };

  return (
    <div style={{ backgroundColor: "#f3f4f6", minHeight: "100vh" }}>
      <DashboardHeader />
      <div style={{ padding: "40px", maxWidth: "600px", margin: "0 auto" }}>
        <div style={{ background: "white", padding: "30px", borderRadius: "10px", boxShadow: "0 4px 15px rgba(0,0,0,0.05)" }}>
          <h1 style={{ color: "#2563eb", marginBottom: "20px" }}>My Profile</h1>

          <p><b>Name:</b> {localStorage.getItem("name")}</p>
          <p><b>Role:</b> {role}</p>

          {(role === "Student" || role === "CR") && (
            <div style={{ marginTop: "20px" }}>
              {registerNo ? (
                <p><b>Register Number:</b> {registerNo}</p>
              ) : (
                <>
                  <p style={{ color: "#ef4444", fontSize: "14px", marginBottom: "10px" }}>
                    Your Register Number is not assigned yet. You can only set this ONCE.
                  </p>
                  <label style={{ display: "block", fontWeight: "bold", marginBottom: "8px" }}>Register Number:</label>
                  <input 
                    id="regInput"
                    placeholder="e.g. 24CSR001"
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "5px",
                      border: "1px solid #ccc",
                      marginBottom: "15px"
                    }}
                  />
                  <button 
                    onClick={async () => {
                      const val = document.getElementById("regInput").value.trim().toUpperCase();
                      if (!val) return;
                      setSaving(true);
                      try {
                        await updateDoc(doc(db, "users", uid), { registerNo: val });
                        localStorage.setItem("registerNo", val);
                        setRegisterNo(val);
                        toast.success("Register Number permanently saved!");
                      } catch (error) {
                        toast.error("Failed to save Register Number");
                      }
                      setSaving(false);
                    }}
                    disabled={saving}
                    style={{
                      background: "#16a34a",
                      color: "white",
                      padding: "10px 20px",
                      border: "none",
                      borderRadius: "5px",
                      cursor: "pointer",
                      fontWeight: "bold"
                    }}
                  >
                    {saving ? "Saving..." : "Save Register Number"}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;