"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface RemoteImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
}

/**
 * صور البلاغات تأتي من Supabase Storage. تُستخدم `unoptimized` لأن المضيف
 * غير معروف مسبقًا في وقت البناء، ولأن الصور المصغّرة في الجداول يجب أن تبقى
 * خفيفة (لا نعرض الدقة الكاملة داخل الجدول).
 * صور `data:` (المستخدمة في وضع العرض التجريبي) تُعرض كعنصر img مباشر.
 */
export function RemoteImage({ src, alt, className, sizes = "64px" }: RemoteImageProps) {
  // حفظ الرابط الفاشل بدل منطقي عام حتى يُعاد التهيئة تلقائيًا عند تغيّر src
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (failed) {
    return (
      <span
        className={cn("flex size-full items-center justify-center bg-app text-[10px] text-muted", className)}
        aria-label={alt}
      >
        لا صورة
      </span>
    );
  }

  if (src.startsWith("data:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={cn("size-full object-cover", className)}
        onError={() => setFailedSrc(src)}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      onError={() => setFailedSrc(src)}
      className={cn("object-cover", className)}
    />
  );
}
