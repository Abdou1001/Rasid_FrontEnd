"use client";

import { useCallback, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/utils";

interface ImageLightboxProps {
  images: string[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  alt?: string;
}

/** معاينة صور البلاغ بمقاس كامل مع دعم لوحة المفاتيح (Escape / الأسهم). */
export function ImageLightbox({ images, index, onIndexChange, alt = "صورة البلاغ" }: ImageLightboxProps) {
  const open = index !== null && images[index] !== undefined;

  const close = useCallback(() => onIndexChange(null), [onIndexChange]);

  const next = useCallback(() => {
    if (index === null) return;
    onIndexChange((index + 1) % images.length);
  }, [index, images.length, onIndexChange]);

  const prev = useCallback(() => {
    if (index === null) return;
    onIndexChange((index - 1 + images.length) % images.length);
  }, [index, images.length, onIndexChange]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") next();
      if (event.key === "ArrowRight") prev();
    }
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, close, next, prev]);

  if (!open || index === null) return null;
  const current = images[index]!;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="معاينة الصور"
      className="fixed inset-0 z-[60] flex animate-fade-in flex-col bg-[#05132e]/92 p-4"
    >
      <div className="flex items-center justify-between text-white">
        <span className="text-sm font-medium">
          {formatNumber(index + 1)} / {formatNumber(images.length)}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/10"
          onClick={close}
          aria-label="إغلاق المعاينة"
        >
          <X />
        </Button>
      </div>

      <div className="relative flex flex-1 items-center justify-center">
        {images.length > 1 ? (
          <Button
            variant="ghost"
            size="icon"
            className="absolute end-0 text-white hover:bg-white/10"
            onClick={next}
            aria-label="الصورة التالية"
          >
            <ChevronLeft />
          </Button>
        ) : null}

        <div className="relative h-full max-h-[78vh] w-full max-w-4xl">
          <Image src={current} alt={alt} fill unoptimized sizes="90vw" className="object-contain" />
        </div>

        {images.length > 1 ? (
          <Button
            variant="ghost"
            size="icon"
            className="absolute start-0 text-white hover:bg-white/10"
            onClick={prev}
            aria-label="الصورة السابقة"
          >
            <ChevronRight />
          </Button>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div className="flex items-center justify-center gap-2 overflow-x-auto pt-2">
          {images.map((image, imageIndex) => (
            <button
              key={`${image}-${imageIndex}`}
              type="button"
              onClick={() => onIndexChange(imageIndex)}
              className={`relative size-14 shrink-0 overflow-hidden rounded-md border-2 transition-opacity ${
                imageIndex === index ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
              }`}
              aria-label={`عرض الصورة ${imageIndex + 1}`}
              aria-current={imageIndex === index}
            >
              <Image src={image} alt="" fill unoptimized sizes="56px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
