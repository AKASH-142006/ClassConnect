import React from "react";

function Profile() {
  return (
    <div style={{ padding: "30px" }}>
      <h1>My Profile</h1>

      <p><b>Name:</b> {localStorage.getItem("name")}</p>

      <p><b>Email:</b> {localStorage.getItem("email")}</p>

      <p><b>Role:</b> {localStorage.getItem("role")}</p>
    </div>
  );
}

export default Profile;