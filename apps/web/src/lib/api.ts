import { z } from "zod";

/**
 * Browser-side API client. Calls go to /api/*, which Next.js proxies to FastAPI,
 * so the session cookie is sent automatically.
 */
export const ENGINE_SLUGS = ["kage", "guider", "kyo", "jarvis", "nexus"] as const;

export const JobSchema = z.object({
  id: z.string(),
  engine: z.enum(ENGINE_SLUGS),
  output: z.string(),
  prompt: z.string(),
  params: z.record(z.string(), z.unknown()),
  status: z.enum(["queued", "running", "succeeded", "failed", "canceled"]),
  progress: z.number(),
  message: z.string().nullable(),
  error: z.string().nullable(),
  result: z.record(z.string(), z.unknown()).nullable(),
  created_at: z.string(),
  started_at: z.string().nullable(),
  finished_at: z.string().nullable(),
});
export type Job = z.infer<typeof JobSchema>;

export const EngineStatusSchema = z.object({
  engine: z.enum(ENGINE_SLUGS),
  online_workers: z.number(),
});
export type EngineStatus = z.infer<typeof EngineStatusSchema>;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
  });
  if (res.status === 401 && typeof window !== "undefined") {
    // Hard navigation on purpose: it drops every cached query from the old session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/login?expired=1&next=${encodeURIComponent(window.location.pathname)}`);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const detail = typeof body?.detail === "string" ? body.detail : `Request failed (${res.status})`;
    throw new ApiError(res.status, detail);
  }
  return schema.parse(await res.json());
}

export const api = {
  engines: () => request("/engines", z.array(EngineStatusSchema)),
  jobs: (engine?: string) =>
    request(`/jobs?limit=20${engine ? `&engine=${engine}` : ""}`, z.array(JobSchema)),
  createJob: (body: { engine: string; output: string; prompt: string; params?: Record<string, unknown> }) =>
    request("/jobs", JobSchema, { method: "POST", body: JSON.stringify(body) }),
  cancelJob: (id: string) => request(`/jobs/${id}/cancel`, JobSchema, { method: "POST" }),
};

export const TERMINAL_STATUSES = new Set<Job["status"]>(["succeeded", "failed", "canceled"]);

/** Image URLs a worker reported, if the result follows {"images": [{"url": ...}]}. */
export function resultImages(job: Job): string[] {
  const images = job.result?.images;
  if (!Array.isArray(images)) return [];
  return images
    .map((img) => (img && typeof img === "object" && "url" in img ? String(img.url) : null))
    .filter((url): url is string => !!url);
}

/** True when the result came from the placeholder demo model, not a real one. */
export function isDemoResult(job: Job): boolean {
  return job.result?.demo === true;
}
