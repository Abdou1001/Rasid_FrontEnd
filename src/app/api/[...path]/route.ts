import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DEFAULT_API_BASE_URL = "http://localhost:5000/api";
const PROXY_TIMEOUT_MS = 60_000;

function getBackendBaseUrl(): string {
  const raw =
    process.env.API_PROXY_TARGET ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    DEFAULT_API_BASE_URL;
  return raw.trim().replace(/\/+$/, "");
}

/** ترويسات لا يجب تمريرها بين المتصفح والخادم الوسيط */
const STRIPPED_REQUEST_HEADERS = new Set([
  "host",
  "origin",
  "referer",
  "connection",
  "keep-alive",
  "transfer-encoding",
  "content-length",
  "accept-encoding",
]);

const STRIPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "content-encoding",
  "content-length",
  "set-cookie",
]);

/**
 * يكيّف كوكي المصادقة عند التمرير عبر البروكسي:
 * - يزيل `Domain=...` دائمًا حتى تُقبل الكوكي على نطاق التطبيق (Vercel أو localhost).
 * - يزيل `Secure` و`SameSite=None` عند التشغيل المحلي عبر HTTP فقط.
 */
function adaptSetCookieForProxy(cookie: string, isLocalHttp: boolean): string {
  const withoutDomain = cookie.replace(/;\s*Domain=[^;]+/gi, "");
  if (!isLocalHttp) return withoutDomain;
  return withoutDomain
    .replace(/;\s*Secure\b/gi, "")
    .replace(/;\s*SameSite=None/gi, "; SameSite=Lax");
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  const backendBase = getBackendBaseUrl();
  const targetUrl = `${backendBase}/${path.join("/")}${request.nextUrl.search}`;

  const forwardHeaders = new Headers();
  request.headers.forEach((value, key) => {
    if (!STRIPPED_REQUEST_HEADERS.has(key.toLowerCase())) {
      forwardHeaders.set(key, value);
    }
  });

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), PROXY_TIMEOUT_MS);

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers: forwardHeaders,
      body: hasBody && body && body.byteLength > 0 ? body : undefined,
      redirect: "manual",
      cache: "no-store",
      signal: controller.signal,
    });

    const responseHeaders = new Headers();
    upstream.headers.forEach((value, key) => {
      if (!STRIPPED_RESPONSE_HEADERS.has(key.toLowerCase())) {
        responseHeaders.set(key, value);
      }
    });

    const isLocalHttp =
      request.nextUrl.protocol === "http:" &&
      (request.nextUrl.hostname === "localhost" || request.nextUrl.hostname === "127.0.0.1");

    const setCookies =
      typeof upstream.headers.getSetCookie === "function"
        ? upstream.headers.getSetCookie()
        : [];
    for (const cookie of setCookies) {
      responseHeaders.append("set-cookie", adaptSetCookieForProxy(cookie, isLocalHttp));
    }

    const responseBody = await upstream.arrayBuffer();
    return new NextResponse(responseBody.byteLength > 0 ? responseBody : null, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "AbortError";
    console.error("[API Proxy Error]", { method, targetUrl, error });

    return NextResponse.json(
      {
        status: "error",
        statusCode: isTimeout ? 504 : 502,
        message: isTimeout
          ? "انتهت مهلة الاتصال بالخادم. قد يكون الخادم في وضع الخمول، حاول مرة أخرى."
          : "تعذّر الوصول إلى خادم الـ API. تحقّق من الاتصال بالإنترنت أو من عنوان الخادم.",
      },
      { status: isTimeout ? 504 : 502 },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export {
  proxyRequest as GET,
  proxyRequest as POST,
  proxyRequest as PUT,
  proxyRequest as PATCH,
  proxyRequest as DELETE,
  proxyRequest as OPTIONS,
  proxyRequest as HEAD,
};
