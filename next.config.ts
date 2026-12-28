import type { NextConfig } from "next";

/**
 * صور البلاغات تُخزَّن في Supabase Storage وتُقدَّم كروابط خارجية.
 * لا يمكن تخمين مضيف المشروع، لذلك يُقرأ من متغيّر بيئة غير سرّي.
 * القيمة الافتراضية تغطي نطاق Supabase فقط، ولا تفتح أي مضيف آخر.
 */
const imageHosts = (process.env.NEXT_PUBLIC_IMAGE_HOSTS ?? "*.supabase.co")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

/**
 * أصل بيئة المعاينة يختلف عن أصل الخادم المحلي (sandbox proxy)،
 * وNext 16 يحجب موارد التطوير من أصل غير مسجّل — بما يشمل حِزم الـ JS،
 * فلا يعمل التطبيق إطلاقًا داخل المعاينة.
 * هذا الإعداد **خاص بالتطوير فقط** ولا أثر له في الإنتاج.
 */
const allowedDevOrigins = (
  process.env.ALLOWED_DEV_ORIGINS ??
  "*.e2b.app,localhost:5173,127.0.0.1:5173,localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  allowedDevOrigins,
  images: {
    remotePatterns: imageHosts.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts"],
  },
};

export default nextConfig;
