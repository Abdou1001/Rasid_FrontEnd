import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

/** حاوية حقل موحّدة: تسمية + تلميح + رسالة خطأ عربية بجوار الحقل. */
export function FormField({ id, label, required, hint, error, className, children }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="flex items-center gap-1">
        {label}
        {required ? (
          <span className="text-danger" aria-hidden>
            *
          </span>
        ) : null}
        {required ? <span className="sr-only">(مطلوب)</span> : null}
      </Label>
      {children}
      {hint && !error ? <p className="text-xs text-muted">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface FormGridProps extends React.ComponentProps<"div"> {
  columns?: 1 | 2;
}

export function FormGrid({ className, columns = 2, ...props }: FormGridProps) {
  return (
    <div
      className={cn("grid gap-4", columns === 2 ? "sm:grid-cols-2" : "grid-cols-1", className)}
      {...props}
    />
  );
}
