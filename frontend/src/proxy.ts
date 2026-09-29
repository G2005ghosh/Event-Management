import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authCookie = request.cookies.get("auth_user")?.value;

  const isAdminLogin = pathname === "/admin/login";

  if (!authCookie && !isAdminLogin) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminLogin && !authCookie) return NextResponse.next();
  if (!authCookie) return NextResponse.next();

  try {
    const user = JSON.parse(decodeURIComponent(authCookie));

    // Admin-only routes
    if (pathname.startsWith("/admin") && user.role !== "admin") {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Organizer-only routes (not for attendees or admins accessing organizer panel)
    const organizerRoutes = ["/dashboard", "/analytics", "/events/manage", "/events/create", "/sponsors", "/vendors", "/staff", "/stalls", "/check-in", "/settings"];
    const isOrganizerRoute = organizerRoutes.some(r => pathname.startsWith(r));
    if (
      isOrganizerRoute &&
      user.role !== "organizer" && user.role !== "admin"
    ) {
      return NextResponse.redirect(new URL("/events", request.url));
    }

  } catch {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("auth_user");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/events/:path*",
    "/dashboard/:path*",
    "/analytics/:path*",
    "/checkout/:path*",
    "/admin/:path*",
    "/sponsors/:path*",
    "/vendors/:path*",
    "/staff/:path*",
    "/stalls/:path*",
    "/check-in/:path*",
    "/settings/:path*",
  ],
};
