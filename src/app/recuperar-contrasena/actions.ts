"use server";

import { cookies, headers } from "next/headers";
import { getLocale } from "@/lib/locale";
import { createServerSupabase } from "@/lib/supabase/server";
import { t, type Locale } from "@/lib/translations";

export type PasswordResetRequestState = {
  error?: string;
  success?: string;
};

async function getPasswordResetRedirectUrl(): Promise<string | null> {
  const requestHeaders = await headers();
  const originHeader = requestHeaders.get("origin");
  const requestHost = (
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    ""
  )
    .split(",")[0]
    .trim();
  let baseUrl: URL;

  try {
    if (originHeader) {
      baseUrl = new URL(originHeader);
      if (
        baseUrl.origin !== originHeader ||
        baseUrl.host.toLowerCase() !== requestHost.toLowerCase()
      ) {
        return null;
      }
    } else {
      const configuredUrl =
        process.env.NEXT_PUBLIC_SITE_URL ??
        (process.env.NODE_ENV === "development"
          ? "http://localhost:3010"
          : null);
      if (!configuredUrl) return null;
      baseUrl = new URL(configuredUrl);
    }

    if (
      process.env.NODE_ENV === "production" &&
      baseUrl.protocol !== "https:"
    ) {
      return null;
    }
    if (
      process.env.NODE_ENV !== "production" &&
      !["http:", "https:"].includes(baseUrl.protocol)
    ) {
      return null;
    }

    return new URL("/auth/callback", baseUrl).toString();
  } catch {
    return null;
  }
}

export async function requestPasswordReset(
  _previousState: PasswordResetRequestState,
  formData: FormData,
): Promise<PasswordResetRequestState> {
  const locale = await getLocale();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return { error: t(locale, "reset.emailInvalid") };
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return { error: t(locale, "error.setup") };
  }

  const redirectTo = await getPasswordResetRedirectUrl();
  if (!redirectTo) {
    console.error("Password reset requires a valid same-origin URL");
    return { error: t(locale, "error.setup") };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error) {
    console.error("Password reset email request failed", error);
    if (
      error.status === 429 ||
      error.code === "over_email_send_rate_limit"
    ) {
      return { error: t(locale, "reset.rateLimit") };
    }
    return { error: t(locale, "reset.requestError") };
  }

  return {
    success: t(locale, "reset.requestSuccess"),
  };
}

export type PasswordResetUpdateState = {
  error?: string;
  success?: string;
};

export async function updatePasswordFromReset(
  _previousState: PasswordResetUpdateState,
  formData: FormData,
): Promise<PasswordResetUpdateState> {
  const locale: Locale = await getLocale();
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("confirmation") ?? "");

  if (password.length < 12 || password.length > 128) {
    return { error: t(locale, "reset.passwordTooShort") };
  }
  if (password !== confirmation) {
    return { error: t(locale, "reset.passwordMismatch") };
  }

  const cookieStore = await cookies();
  if (cookieStore.get("eden-password-recovery")?.value !== "1") {
    return { error: t(locale, "reset.invalidSession") };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    console.error("Password reset session validation failed", userError);
    return { error: t(locale, "reset.invalidSession") };
  }
  if (!user) return { error: t(locale, "reset.invalidSession") };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("Password update from recovery link failed", error);
    return { error: t(locale, "reset.passwordError") };
  }

  cookieStore.delete("eden-password-recovery");

  return { success: t(locale, "reset.success") };
}
