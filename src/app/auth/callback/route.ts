import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const errorCode = request.nextUrl.searchParams.get("error_code");
  const errorDescription = request.nextUrl.searchParams.get("error_description");
  const type = request.nextUrl.searchParams.get("type");

  if (!code) {
    console.error(
      "Auth callback did not receive an auth code",
      { errorCode, errorDescription, type },
    );
    
    // Para recovery, redirige a la página de recuperación
    if (type === "recovery") {
      const response = NextResponse.redirect(
        new URL("/restablecer-contrasena?error=invalid", request.url),
      );
      response.cookies.delete("eden-password-recovery");
      return response;
    }
    
    // Para otros tipos, redirige a login
    return NextResponse.redirect(new URL("/login?error=auth-failed", request.url));
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Auth callback exchange failed", { error, type, code });
    
    if (type === "recovery") {
      const response = NextResponse.redirect(
        new URL(
          `/restablecer-contrasena?error=${encodeURIComponent(error.message)}`,
          request.url,
        ),
      );
      response.cookies.delete("eden-password-recovery");
      return response;
    }
    
    return NextResponse.redirect(
      new URL(
        `/login?error=${encodeURIComponent(error.message)}`,
        request.url,
      ),
    );
  }

  const response = NextResponse.redirect(
    new URL("/restablecer-contrasena", request.url),
  );
  
  // Establece la cookie con mejor configuración
  response.cookies.set("eden-password-recovery", "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 15 * 60, // 15 minutos
  });
  
  console.log("Password recovery session established successfully");
  return response;
}
