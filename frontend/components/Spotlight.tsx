"use client";

import { useEffect, useState, useCallback, useRef } from "react";

export default function Spotlight() {
  const [pos, setPos] = useState({ x: -600, y: -600 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    setPos({ x: e.clientX - 300, y: e.clientY - 300 });
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  // Don't render on touch devices
  if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="fixed pointer-events-none"
      style={{
        width: 600,
        height: 600,
        borderRadius: "50%",
        background:
          "radial-gradient(circle at center, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.06) 40%, transparent 70%)",
        filter: "blur(2px)",
        left: pos.x,
        top: pos.y,
        zIndex: 1,
        willChange: "left, top",
      }}
    />
  );
}
