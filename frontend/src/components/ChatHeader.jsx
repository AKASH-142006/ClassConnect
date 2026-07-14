function ChatHeader({ subject }) {
  return (
    <div
      style={{
        background: "#2563eb",
        color: "white",
        padding: "20px",
        borderRadius: "15px",
        marginBottom: "20px",
        boxShadow: "0 5px 12px rgba(0,0,0,0.15)",
      }}
    >
      <h2 style={{ margin: 0 }}>💬 Discussion Chat</h2>

      <p
        style={{
          marginTop: "8px",
          opacity: 0.9,
        }}
      >
        {decodeURIComponent(subject)}
      </p>
    </div>
  );
}

export default ChatHeader;
