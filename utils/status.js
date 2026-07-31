export function getStatusBadgeVariant(status) {
  const map = {
    Pending: "warning",
    Paid: "success",
    Processing: "default",
    Delivered: "success",
    Completed: "success",
    Cancelled: "destructive",
    Approved: "success",
    Rejected: "destructive",
    ResubmissionRequired: "warning",
    Active: "success",
    Suspended: "destructive",
    Disabled: "secondary",
    Expired: "secondary",
    Failed: "destructive",
  };
  return map[status] || "secondary";
}
