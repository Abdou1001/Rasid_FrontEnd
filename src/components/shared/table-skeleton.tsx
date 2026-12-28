import { Skeleton } from "@/components/ui/skeleton";

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

/** هيكل تحميل يحافظ على ارتفاع الجدول لمنع layout shift. */
export function TableSkeleton({ rows = 8, columns = 6 }: TableSkeletonProps) {
  return (
    <div className="w-full" aria-busy="true" aria-label="جارٍ تحميل البيانات">
      <div className="flex items-center gap-4 border-b border-line bg-app/80 px-4 py-3">
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-4 border-b border-line px-4 py-4 last:border-b-0">
          {Array.from({ length: columns }).map((_, columnIndex) => (
            <Skeleton key={columnIndex} className={columnIndex === 0 ? "h-4 flex-[1.6]" : "h-4 flex-1"} />
          ))}
        </div>
      ))}
    </div>
  );
}
