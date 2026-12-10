import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, isValidAccessKey } from "@/lib/auth";

export function middleware(request) {
  const { nextUrl } = request;
  const pathname = nextUrl.pathname;
  const isApiRoute = pathname.startsWith("/api/");

  // 1. Check ?key=<CRM_ACCESS_KEY> on page navigations to establish session cookie & strip key from URL
  if (!isApiRoute && request.method === "GET") {
    const queryKey = nextUrl.searchParams.get("key");
    if (queryKey) {
      if (isValidAccessKey(queryKey)) {
        const cleanUrl = nextUrl.clone();
        cleanUrl.searchParams.delete("key");

        const response = NextResponse.redirect(cleanUrl, 302);
        const isSecure =
          nextUrl.protocol === "https:" || process.env.NODE_ENV === "production";

        response.cookies.set({
          name: SESSION_COOKIE_NAME,
          value: queryKey.trim(),
          httpOnly: true,
          secure: isSecure,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 30, // 30 days
        });
        response.headers.set("Cache-Control", "no-store");
        response.headers.set("X-Robots-Tag", "noindex, nofollow");
        return response;
      }

      // Invalid ?key= attempt -> 404 (never reveal login or CRM existence)
      return new NextResponse("Not Found", {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }
  }

  // 2. Check existing HttpOnly session cookie or x-crm-key header
  const cookieKey = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const headerKey = request.headers.get("x-crm-key");

  if (isValidAccessKey(cookieKey) || isValidAccessKey(headerKey)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    if (isApiRoute) {
      response.headers.set("Cache-Control", "no-store");
    }
    return response;
  }

  // 3. Unauthorized: 401 for API routes, 404 for pages (zero login form)
  if (isApiRoute) {
    return NextResponse.json(
      { error: "Unauthorized" },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  }

  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export const config = {
  matcher: [
    /*
     * Protect all application pages and /api/* routes.
     * Exclude only Next.js static assets and favicon.
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt).*)",
  ],
};
