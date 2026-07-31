"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function SubmissionsPage() {
  return (
    <SubmissionsManager
      title="Form Submissions"
      description="Review agent registration forms and uploaded documents."
      showFormTypeFilter={true}
    />
  );
}
