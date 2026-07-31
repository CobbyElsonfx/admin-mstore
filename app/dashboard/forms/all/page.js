"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function AllSubmissionsPage() {
  return (
    <SubmissionsManager
      title="All Submissions"
      description="View and manage every agent registration submission."
      showFormTypeFilter={false}
    />
  );
}
