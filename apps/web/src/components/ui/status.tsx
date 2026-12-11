import { CheckCircle2, CircleDashed, Clock, Loader2, XCircle } from "lucide-react";
import { Badge } from "./badge";

/**
 * Job status pill. Always shows a text label with the colour (§5: never colour alone).
 * States follow the backend job model (pt7 review §4).
 */
export type JobStatus = "queued" | "running" | "scheduled" | "succeeded" | "failed" | "canceled";

const MAP = {
  queued: { label: "Queued", tone: "neutral", Icon: CircleDashed },
  running: { label: "Generating", tone: "sakura", Icon: Loader2 },
  scheduled: { label: "Scheduled", tone: "warning", Icon: Clock },
  succeeded: { label: "Done", tone: "success", Icon: CheckCircle2 },
  failed: { label: "Failed", tone: "crimson", Icon: XCircle },
  canceled: { label: "Canceled", tone: "neutral", Icon: XCircle },
} as const;

export function StatusPill({ status }: { status: JobStatus }) {
  const { label, tone, Icon } = MAP[status];
  return (
    <Badge tone={tone}>
      <Icon className={status === "running" ? "animate-spin" : undefined} aria-hidden />
      {label}
    </Badge>
  );
}
