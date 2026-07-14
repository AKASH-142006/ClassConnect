import React from "react";

type SubjectInfoCardProps = {
  title: string;
  value: string;
};

function SubjectInfoCard({ title, value }: SubjectInfoCardProps) {
  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "12px",
        padding: "20px",
        marginBottom: "15px",
        boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
      }}
    >
      <h3
        style={{
          margin: 0,
          color: "#2563eb",
        }}
      >
        {title}
      </h3>

      <p
        style={{
          marginTop: "10px",
          fontSize: "18px",
          color: "#333",
        }}
      >
        {value}
      </p>
    </div>
  );
}

export default SubjectInfoCard;