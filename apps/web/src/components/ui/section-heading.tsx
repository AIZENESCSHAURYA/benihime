import type { ReactNode } from "react";

export function SectionHeading({
  title,
  description,
  action,
  id,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div className="space-y-1">
        <h2 id={id} className="text-section-title font-semibold tracking-tight">
          {title}
        </h2>
        {description && <p className="text-meta text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
