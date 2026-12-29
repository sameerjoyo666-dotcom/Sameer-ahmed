import { NextResponse, type NextRequest } from "next/server"

/** Visitors from the US get their own version of the drive, at the same address. Vercel tells the country of each visitor. */
export function proxy(request: NextRequest) {
  if (request.headers.get("x-vercel-ip-country") === "US") return NextResponse.rewrite(new URL("/us", request.url))
  return NextResponse.next()
}

export const config = { matcher: "/v1" }
