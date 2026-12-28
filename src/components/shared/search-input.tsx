"use client";

import { useId } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

/** حقل بحث؛ يتم تأخير الإرسال في الطبقة المستدعية (useDebouncedValue). */
export function SearchInput({
  value,
  onChange,
  placeholder = "بحث…",
  label = "بحث",
  className,
}: SearchInputProps) {
  const inputId = useId();

  return (
    <div className={cn("relative w-full sm:max-w-xs", className)}>
      <Search
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <label className="sr-only" htmlFor={inputId}>
        {label}
      </label>
      <Input
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="pe-9 ps-9"
        inputMode="search"
        autoComplete="off"
      />
      {value.length > 0 ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute start-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted transition-colors hover:bg-app hover:text-ink"
          aria-label="مسح البحث"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
