"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { Tooltip } from "radix-ui";
import { useState, type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {/* "user" respects prefers-reduced-motion for every Motion animation (§9). */}
      <MotionConfig reducedMotion="user">
        <Tooltip.Provider delayDuration={300}>{children}</Tooltip.Provider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
