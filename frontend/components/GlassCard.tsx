"use client";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export default function GlassCard({ children, className = "", hover = false, onClick }: GlassCardProps) {
  return (
    <div
      className={`${hover ? "glass-hover cursor-pointer" : "glass"} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function GlassCardHeader({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-between mb-4">{children}</div>;
}
