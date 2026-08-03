"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface AuroraBackgroundProps {
  intensity?: number; // 0-1, reduce intensity for mobile
}

export default function AuroraBackground({ intensity = 1 }: AuroraBackgroundProps) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (reduced) return null;

  const opacity = 0.15 * intensity;
  const blur = 120;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 0 }}
    >
      {/* Blob 1 — Indigo, top-left */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: "50vw",
          height: "50vw",
          maxWidth: 800,
          maxHeight: 800,
          background: `rgba(99, 102, 241, ${opacity})`,
          filter: `blur(${blur}px)`,
          top: "-10%",
          left: "-5%",
          willChange: "transform, opacity",
        }}
        animate={
          reduced
            ? {}
            : {
                x: ["0%", "5%", "-3%", "0%"],
                y: ["0%", "-4%", "3%", "0%"],
                scale: [1, 1.08, 0.95, 1],
              }
        }
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Blob 2 — Purple, bottom-right */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: "45vw",
          height: "45vw",
          maxWidth: 700,
          maxHeight: 700,
          background: `rgba(139, 92, 246, ${opacity * 0.85})`,
          filter: `blur(${blur}px)`,
          bottom: "-10%",
          right: "-5%",
          willChange: "transform, opacity",
        }}
        animate={
          reduced
            ? {}
            : {
                x: ["0%", "-4%", "2%", "0%"],
                y: ["0%", "3%", "-3%", "0%"],
                scale: [1, 0.93, 1.06, 1],
              }
        }
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      {/* Blob 3 — Blue/Cyan, center */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: "40vw",
          height: "40vw",
          maxWidth: 600,
          maxHeight: 600,
          background: `rgba(59, 130, 246, ${opacity * 0.6})`,
          filter: `blur(${blur}px)`,
          top: "40%",
          left: "30%",
          willChange: "transform, opacity",
        }}
        animate={
          reduced
            ? {}
            : {
                x: ["0%", "3%", "-3%", "0%"],
                y: ["0%", "-3%", "2%", "0%"],
                scale: [0.95, 1.05, 1, 0.95],
              }
        }
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 5,
        }}
      />
    </div>
  );
}
