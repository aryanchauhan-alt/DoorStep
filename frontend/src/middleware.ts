import { NextRequest, NextResponse } from "next/server";

// Routes that require a specific role
const ADMIN_ROUTES = ["/admin"];
const PROVIDER_ROUTES = ["/provider/dashboard"];
const CUSTOMER_ROUTES = ["/my-bookings", "/booking", "/payment", "/customer/dashboard"];
const AUTH_ROUTES = ["/login", "/register"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read token from cookie (set by client after login)
  const token = request.cookies.get("uc_access_token")?.value;
  const role = request.cookies.get("uc_role")?.value;

  const isAuthRoute = AUTH_ROUTES.some((r) => pathname.startsWith(r));
  const isAdminRoute = ADMIN_ROUTES.some((r) => pathname.startsWith(r));
  const isProviderRoute = PROVIDER_ROUTES.some((r) => pathname.startsWith(r));
  const isProtectedRoute =
    isAdminRoute ||
    isProviderRoute ||
    CUSTOMER_ROUTES.some((r) => pathname.startsWith(r));

  // Redirect logged-in users away from auth pages
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Redirect unauthenticated users from protected pages
  if (isProtectedRoute && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role guards
  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (isProviderRoute && role !== "PROVIDER") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/provider/dashboard/:path*",
    "/my-bookings/:path*",
    "/booking/:path*",
    "/payment/:path*",
    "/customer/dashboard/:path*",
    "/login",
    "/register/:path*",
  ],
};
