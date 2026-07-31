"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function DocumentCenterPage() {
  return (
    <SubmissionsManager
      title="Document Center"
      description="Search submissions and view uploaded documents across all form types."
      showFormTypeFilter={true}
    />
  );
}
