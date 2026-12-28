import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("animate-pulse rounded-md bg-[#e6ecf5]", className)} aria-hidden {...props} />;
}

export { Skeleton };
