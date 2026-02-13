import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { searchParams, origin } = url;

  const code = searchParams.get("code");
  const nextPath = searchParams.get("next") ?? "/";

  // If no code, redirect to error page
  if (!code) {
    return NextResponse.redirect(`${origin}/auth/auth-code-error`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/auth/auth-code-error`);
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isDevelopment = process.env.NODE_ENV === "development";

  let redirectUrl: string;

  if (isDevelopment) {
    // No load balancer in development
    redirectUrl = `${origin}${nextPath}`;
  } else if (forwardedHost) {
    redirectUrl = `https://${forwardedHost}${nextPath}`;
  } else {
    redirectUrl = `${origin}${nextPath}`;
  }

  return NextResponse.redirect(redirectUrl);
}
