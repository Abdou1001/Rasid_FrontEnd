import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** نسخة فاتحة تُستخدم فوق الخلفية الكحلية */
  variant?: "default" | "light";
  showText?: boolean;
}

/**
 * شعار راصد — رمز محلي (SVG مضمّن) يجمع العدسة/الرصد مع هاتف،
 * فلا يعتمد التطبيق على صورة خارجية وقت التشغيل.
 */
export function Logo({ className, variant = "default", showText = true }: LogoProps) {
  const isLight = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="size-9 shrink-0" light={isLight} />
      {showText ? (
        <span className="flex flex-col leading-tight">
          <span className={cn("text-base font-extrabold tracking-tight", isLight ? "text-white" : "text-primary")}>
            راصد
          </span>
          <span className={cn("text-[10px] font-medium", isLight ? "text-secondary" : "text-muted")}>
            Rasid Admin
          </span>
        </span>
      ) : null}
    </span>
  );
}

export function LogoMark({ className, light = false }: { className?: string; light?: boolean }) {
  const bg = light ? "#FFFFFF" : "#0E2F76";
  const fg = light ? "#0E2F76" : "#FFFFFF";
  const accent = light ? "#0E2F76" : "#AAC0E1";

  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="شعار راصد">
      <rect width="48" height="48" rx="13" fill={bg} />
      {/* هاتف */}
      <rect x="16.5" y="13" width="15" height="22" rx="3.5" stroke={fg} strokeWidth="2.4" fill="none" />
      <line x1="21" y1="31.5" x2="27" y2="31.5" stroke={fg} strokeWidth="2.2" strokeLinecap="round" />
      {/* عدسة الرصد */}
      <circle cx="31.5" cy="31.5" r="6.6" fill={bg} stroke={accent} strokeWidth="2.6" />
      <line
        x1="36.3"
        y1="36.3"
        x2="40"
        y2="40"
        stroke={accent}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
