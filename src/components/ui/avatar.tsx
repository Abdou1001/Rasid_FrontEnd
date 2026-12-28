import * as React from "react";
import { cn } from "@/lib/utils";

function Avatar({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-secondary-soft text-sm font-bold text-primary-900",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar };
