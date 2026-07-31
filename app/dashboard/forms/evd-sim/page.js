"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function EvdSimSubmissionsPage() {
  return (
    <SubmissionsManager
      title="EVD SIM Conversion"
      description="Review EVD Agent and SIM Conversion submissions."
      defaultFormType="EVD Agent and Sim Conversion Form"
      showFormTypeFilter={false}
    />
  );
}
