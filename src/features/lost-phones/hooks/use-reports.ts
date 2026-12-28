"use client";

export { useReports as useReportsList } from "@/hooks/lost-phones/useReports";
export { useOneReport as useReport, usePrefetchReport } from "@/hooks/lost-phones/useOneReport";
export {
  useCreateReport,
  useDeleteReport,
  useUpdateReport,
  useUpdateReportStatus,
} from "@/hooks/lost-phones/useReportMutations";
