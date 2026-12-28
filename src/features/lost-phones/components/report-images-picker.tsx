"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_ACCEPT_ATTR,
  MAX_IMAGES,
  validateImageFiles,
} from "@/features/lost-phones/schemas/report-schema";
import { cn } from "@/lib/utils";

interface ReportImagesPickerProps {
  files: File[];
  onChange: (files: File[]) => void;
  /** عدد الصور المحفوظة مسبقًا (في وضع التعديل) */
  existingCount?: number;
  maxImages?: number;
  disabled?: boolean;
  label?: string;
  hint?: string;
}

export function ReportImagesPicker({
  files,
  onChange,
  existingCount = 0,
  maxImages = MAX_IMAGES,
  disabled = false,
  label = "صور البلاغ",
  hint = `حتى ${MAX_IMAGES} صور بصيغ JPEG أو PNG أو WebP. يضغط الخادم الصور ويرفعها إلى Supabase.`,
}: ReportImagesPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const totalCount = existingCount + files.length;
  const remaining = Math.max(0, maxImages - totalCount);

  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);

  useEffect(() => {
    return () => {
      for (const preview of previews) URL.revokeObjectURL(preview.url);
    };
  }, [previews]);

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selected.length === 0) return;

    const result = validateImageFiles(selected, existingCount + files.length, maxImages);
    setError(result.error ?? null);
    if (result.valid.length > 0) onChange([...files, ...result.valid]);
  }

  function removeAt(index: number) {
    setError(null);
    onChange(files.filter((_, fileIndex) => fileIndex !== index));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="report-images">{label}</Label>
        <span className="text-[11px] text-muted">
          {totalCount} / {maxImages}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {previews.map(({ file, url }, index) => (
          <div
            key={`${file.name}-${index}`}
            className="group relative size-20 overflow-hidden rounded-lg border border-line bg-app"
          >
            {/* معاينة محلية قبل الإرسال — لا تُرفع للخادم هنا */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`معاينة ${file.name}`} className="size-full object-cover" />
            <button
              type="button"
              onClick={() => removeAt(index)}
              disabled={disabled}
              className="absolute end-1 top-1 rounded-md bg-white/90 p-1 text-danger shadow-sm transition-opacity hover:bg-white"
              aria-label={`إزالة ${file.name}`}
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || remaining === 0}
          className={cn(
            "flex size-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#b9c6dc] bg-app/60 text-[11px] text-muted transition-colors",
            "hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50",
          )}
          aria-label="إضافة صور"
        >
          <ImagePlus className="size-5" aria-hidden />
          {remaining === 0 ? "اكتمل الحد" : "إضافة صورة"}
        </button>
      </div>

      <input
        ref={inputRef}
        id="report-images"
        type="file"
        multiple
        accept={IMAGE_ACCEPT_ATTR}
        onChange={handleSelect}
        className="sr-only"
        disabled={disabled}
        aria-describedby="report-images-hint"
      />

      <p id="report-images-hint" className="text-xs text-muted">
        {hint}
      </p>
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
      <p className="sr-only">الصيغ المقبولة: {ACCEPTED_IMAGE_TYPES.join(", ")}</p>
    </div>
  );
}

export { Button as PickerButton };
