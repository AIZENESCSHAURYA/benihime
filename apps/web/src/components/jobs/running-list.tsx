"use client";

import { ListTodo } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { useJobs } from "@/hooks/use-jobs";
import { JobRow } from "./job-row";

/** Home "Running and scheduled": the signed-in user's latest jobs, live. */
export function RunningList() {
  const { data, isPending, isError } = useJobs();

  if (isPending) {
    return <div className="h-24 animate-pulse rounded-xl bg-blush/40" aria-label="Loading jobs" />;
  }
  if (isError) {
    return (
      <EmptyState icon={ListTodo} title="Couldn't load your jobs">
        The API isn&apos;t reachable right now.
      </EmptyState>
    );
  }
  if (data.length === 0) {
    return (
      <EmptyState icon={ListTodo} title="No jobs yet">
        When you generate something, its real progress shows here.
      </EmptyState>
    );
  }
  return (
    <ul className="space-y-2">
      {data.slice(0, 8).map((job) => (
        <JobRow key={job.id} job={job} />
      ))}
    </ul>
  );
}
