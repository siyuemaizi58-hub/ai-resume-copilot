"use client";

export default function AnimatedBg() {
  return (
    <>
      <div
        className="glow-orb"
        style={{
          width: 400,
          height: 400,
          background: "rgba(99, 102, 241, 0.3)",
          top: "10%",
          left: "5%",
          animationDelay: "0s",
        }}
      />
      <div
        className="glow-orb"
        style={{
          width: 350,
          height: 350,
          background: "rgba(139, 92, 246, 0.25)",
          top: "50%",
          right: "10%",
          animationDelay: "3s",
        }}
      />
      <div
        className="glow-orb"
        style={{
          width: 300,
          height: 300,
          background: "rgba(59, 130, 246, 0.2)",
          bottom: "10%",
          left: "40%",
          animationDelay: "6s",
        }}
      />
    </>
  );
}
