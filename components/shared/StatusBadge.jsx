import { Badge } from "@/components/ui/badge";
import { getStatusBadgeVariant } from "@/utils/status";

export function StatusBadge({ status }) {
  return <Badge variant={getStatusBadgeVariant(status)}>{status}</Badge>;
}
