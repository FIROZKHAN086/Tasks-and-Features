import { NextResponse, type NextRequest } from "next/server";

const authCookieName = "task_distribution_token";

export function middleware(request: NextRequest): NextResponse {
  const isDashboardRoute = request.nextUrl.pathname.startsWith("/dashboard");
  const isLoginRoute = request.nextUrl.pathname === "/login";
  const hasToken = Boolean(request.cookies.get(authCookieName));

  if (isDashboardRoute && !hasToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isLoginRoute && hasToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/dashboard/:path*"]
};
