import { cn } from "@/lib/utils";

interface DetailRowProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

/** صف تفاصيل (تسمية/قيمة) بنمط موحّد في صفحات العرض. */
export function DetailRow({ label, children, className }: DetailRowProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 border-b border-line/70 py-2.5 last:border-b-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4",
        className,
      )}
    >
      <dt className="shrink-0 text-sm text-muted">{label}</dt>
      <dd className="text-sm font-medium text-ink sm:text-end">{children}</dd>
    </div>
  );
}

export function DetailList({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl className={cn("divide-y divide-line/70", className)} {...props} />;
}
