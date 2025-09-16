import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  // Simplified middleware - in production this would handle real auth
  const authToken = request.cookies.get("sb-access-token")?.value

  // For demo purposes, allow access to most routes
  // In production, this would validate the token with Supabase
  if (request.nextUrl.pathname.startsWith("/admin") && !authToken && !request.nextUrl.pathname.startsWith("/auth")) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}
