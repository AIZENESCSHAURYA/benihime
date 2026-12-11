"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { api, type Job, JobSchema, TERMINAL_STATUSES } from "@/lib/api";

export const keys = {
  engines: ["engines"] as const,
  jobs: (engine?: string) => ["jobs", engine ?? "all"] as const,
};

/** Live worker availability, refreshed every 15 s. */
export function useEngines() {
  return useQuery({ queryKey: keys.engines, queryFn: api.engines, refetchInterval: 15_000 });
}

export function useEngineOnline(engine: string) {
  const { data, isPending, isError } = useEngines();
  const online = (data?.find((e) => e.engine === engine)?.online_workers ?? 0) > 0;
  return { online, isPending, isError };
}

export function useJobs(engine?: string) {
  return useQuery({ queryKey: keys.jobs(engine), queryFn: () => api.jobs(engine) });
}

function upsert(list: Job[] | undefined, job: Job) {
  if (!list) return [job];
  const index = list.findIndex((j) => j.id === job.id);
  if (index === -1) return [job, ...list];
  const next = list.slice();
  next[index] = job;
  return next;
}

/** Put a job update into every cached job list it belongs to. */
function useApplyJob() {
  const qc = useQueryClient();
  return (job: Job) => {
    qc.setQueryData<Job[]>(keys.jobs(), (list) => upsert(list, job));
    qc.setQueryData<Job[]>(keys.jobs(job.engine), (list) => upsert(list, job));
  };
}

export function useCreateJob() {
  const apply = useApplyJob();
  return useMutation({ mutationFn: api.createJob, onSuccess: apply });
}

export function useCancelJob() {
  const apply = useApplyJob();
  return useMutation({ mutationFn: api.cancelJob, onSuccess: apply });
}

/**
 * Streams a job's real state over Server-Sent Events until it finishes.
 * Progress shown in the UI only ever comes from here (the worker), never from a timer.
 */
export function useJobStream(job: Job | undefined) {
  const apply = useApplyJob();
  const id = job?.id;
  const active = job ? !TERMINAL_STATUSES.has(job.status) : false;

  useEffect(() => {
    if (!id || !active) return;
    const source = new EventSource(`/api/jobs/${id}/events`);
    source.addEventListener("job", (event) => {
      const parsed = JobSchema.safeParse(JSON.parse((event as MessageEvent).data));
      if (!parsed.success) return;
      apply(parsed.data);
      if (TERMINAL_STATUSES.has(parsed.data.status)) source.close();
    });
    return () => source.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, active]);
}
