"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function AgentCardSubmissionsPage() {
  return (
    <SubmissionsManager
      title="Agent Card Requests"
      description="Review Agent Card Request submissions and uploaded documents."
      defaultFormType="Agent Card Request"
      showFormTypeFilter={false}
    />
  );
}
