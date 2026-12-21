import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function requestHost(request: NextRequest) {
  return (request.headers.get("host") || request.nextUrl.hostname).split(":")[0].toLowerCase();
}

export function proxy(request: NextRequest) {
  const host = requestHost(request);

  if (host === "www.bestcrimereads.com") {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = "bestcrimereads.com";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  const response = NextResponse.next();
  if (host.endsWith(".vercel.app")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
