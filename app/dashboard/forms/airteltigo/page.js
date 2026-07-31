"use client";

import { SubmissionsManager } from "@/components/submissions/SubmissionsManager";

export default function AirtelTigoSubmissionsPage() {
  return (
    <SubmissionsManager
      title="AirtelTigo Agent Registration"
      description="Review AirtelTigo Agent Details submissions."
      defaultFormType="AirtelTigo Agent Details Form"
      showFormTypeFilter={false}
    />
  );
}
