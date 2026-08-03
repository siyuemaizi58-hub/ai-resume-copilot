"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function JDAnalysisRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/workspace"); }, [router]);
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
