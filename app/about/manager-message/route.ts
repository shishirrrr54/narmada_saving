import { NextResponse } from "next/server";

export function GET(request: Request) {
  return NextResponse.redirect(
    new URL("/about/chairman-message", request.url),
    301,
  );
}
