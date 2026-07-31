"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function DynamicSimSubmissionsPage() {
  return (
    <SubmissionsManager
      title="Dynamic SIM Bulk Purchase"
      description="Review Dynamic SIM Cards Bulk Purchase submissions."
      defaultFormType="Dynamic SIM Cards Bulk Purchase Form"
      showFormTypeFilter={false}
    />
  );
}
