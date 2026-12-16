import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Page-width container: max 1440 px content with fluid side margins. */
export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("container-page", className)}>{children}</div>;
}

/** 4 / 8 / 12 column grid inside a Container. */
export function Grid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("grid-page", className)}>{children}</div>;
}
