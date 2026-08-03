"use client";

import AuthGuard from "@/components/AuthGuard";
import WorkspaceLayout from "@/components/WorkspaceLayout";

export default function WorkspacePage() {
  return (
    <AuthGuard>
      <WorkspaceLayout />
    </AuthGuard>
  );
}
