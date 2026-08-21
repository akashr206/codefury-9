import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(req) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  
  // Example of protecting a route, e.g. /dashboard
  if (req.nextUrl.pathname.startsWith("/dashboard") && !token) {
    return NextResponse.redirect(new URL("/api/auth/signin", req.url));
  }

  // Example proxy for backend API calls
  if (req.nextUrl.pathname.startsWith("/backend-api/")) {
    const backendUrl = new URL(
      req.nextUrl.pathname.replace("/backend-api", ""),
      "http://localhost:8080"
    );
    backendUrl.search = req.nextUrl.search;
    
    const requestHeaders = new Headers(req.headers);
    if (token?.backendJwt) {
      requestHeaders.set("Authorization", `Bearer ${token.backendJwt}`);
    }

    return NextResponse.rewrite(backendUrl, {
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/backend-api/:path*"],
};
