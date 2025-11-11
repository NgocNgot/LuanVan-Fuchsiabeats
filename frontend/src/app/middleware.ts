// app/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // chỉ kiểm tra /admin
  if (pathname.startsWith("/admin")) {
    const token =
      req.cookies.get("token")?.value ||
      req.headers.get("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    try {
      const decoded: any = jwt.verify(
        token,
        process.env.NEXT_PUBLIC_JWT_SECRET!
      );
      if (pathname.startsWith("/admin/staff")) {
        if (decoded.role !== "ADMIN") {
          return NextResponse.redirect(new URL("/", req.url));
        }
      } else {
        if (
          decoded.role !== "ADMIN" &&
          decoded.role !== "MANAGER" &&
          decoded.role !== "STAFF"
        ) {
          return NextResponse.redirect(new URL("/", req.url));
        }
      }
    } catch (err) {
      console.error("JWT verify error:", err);
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

// Áp dụng middleware cho tất cả route con của /admin
export const config = {
  matcher: ["/admin/:path*"],
};
