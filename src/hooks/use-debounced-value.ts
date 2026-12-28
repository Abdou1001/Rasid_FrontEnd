"use client";

import { useEffect, useState } from "react";

/** يؤخّر تحديث القيمة لتجنّب إرسال طلب لكل حرف أثناء البحث. */
export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);

  return debounced;
}
