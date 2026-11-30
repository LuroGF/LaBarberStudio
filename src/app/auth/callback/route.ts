import { NextResponse, type NextRequest } from "next/server";
import { getAuthErrorPath, getEmailOtpType, getSafeAuthNext } from "@/lib/auth-callback";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const otpType = getEmailOtpType(request.nextUrl.searchParams.get("type"));
  const next = getSafeAuthNext({
    next: request.nextUrl.searchParams.get("next"),
    redirectTo: request.nextUrl.searchParams.get("redirect_to"),
    origin: request.nextUrl.origin,
  });

  if (tokenHash && otpType) {
    const confirmation = new URL("/auth/confirm", request.url);
    confirmation.searchParams.set("token_hash", tokenHash);
    confirmation.searchParams.set("type", otpType);
    confirmation.searchParams.set("next", next);
    return NextResponse.redirect(confirmation);
  }

  if (code) {
    const confirmation = new URL("/auth/confirm", request.url);
    confirmation.searchParams.set("code", code);
    confirmation.searchParams.set("next", next);
    return NextResponse.redirect(confirmation);
  }

  return NextResponse.redirect(new URL(getAuthErrorPath(next), request.url));
}
