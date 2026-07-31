"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function TelecelSubmissionsPage() {
  return (
    <SubmissionsManager
      title="Telecel Agent Registration"
      description="Review Telecel Agent Details submissions."
      defaultFormType="Telecel Agent Details Form"
      showFormTypeFilter={false}
    />
  );
}
