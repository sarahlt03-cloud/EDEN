"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { t, type Locale } from "@/lib/translations";
import {
  updatePasswordFromReset,
  type PasswordResetUpdateState,
} from "../recuperar-contrasena/actions";

export function ResetPasswordForm({
  locale,
  hasRecoverySession,
}: {
  locale: Locale;
  hasRecoverySession: boolean;
}) {
  const [state, formAction, pending] = useActionState<
    PasswordResetUpdateState,
    FormData
  >(updatePasswordFromReset, {});
  
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");

  return (
    <main className="eden-auth-page relative isolate min-h-screen px-4 py-12 text-[#f2ecdc] sm:px-8">
      <div className="absolute right-5 top-5 z-10 sm:right-8 sm:top-8">
        <LanguageSwitcher locale={locale} />
      </div>
      <div className="mx-auto flex min-h-[calc(100svh-6rem)] max-w-lg flex-col justify-center pt-10">
        <Link href="/" aria-label={t(locale, "login.back")} className="mb-8 inline-block self-center">
          <Image
            src="/eden/eden-logo-lockup.png"
            alt="EDEN"
            width={840}
            height={300}
            priority
            className="h-auto w-48 mix-blend-screen sm:w-56"
          />
        </Link>
        <section className="eden-panel w-full rounded-3xl p-6 sm:p-9">
          <h1 className="font-serif text-3xl font-medium text-[#f2ecdc]">
            {t(locale, "reset.newTitle")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#9f957f]">
            {t(locale, "reset.newDescription")}
          </p>
          
          {urlError && (
            <p role="alert" className="mt-5 rounded-xl border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              {t(locale, "reset.invalidSession")}
            </p>
          )}
          
          {!hasRecoverySession && !urlError ? (
            <>
              <p role="alert" className="mt-5 rounded-xl border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300">
                {t(locale, "reset.invalidSession")}
              </p>
              <Link
                href="/recuperar-contrasena"
                className="mt-6 inline-block text-sm text-[#d7ad45] transition hover:text-[#f2d879]"
              >
                {t(locale, "reset.requestNewLink")}
              </Link>
            </>
          ) : state.success ? (
            <>
              <p role="status" className="mt-5 rounded-xl border border-[#d7ad45]/30 bg-[#d7ad45]/10 px-3 py-2 text-sm text-[#f2d879]">
                {state.success}
              </p>
              <Link href="/login" className="mt-6 inline-block text-sm text-[#d7ad45] transition hover:text-[#f2d879]">
                {t(locale, "reset.backToLogin")}
              </Link>
            </>
          ) : (
            <form action={formAction}>
              <label htmlFor="password" className="mt-7 block text-sm font-semibold text-[#d7cebb]">
                {t(locale, "reset.newPassword")}
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  className="eden-input mt-2"
                  placeholder={t(locale, "reset.passwordPlaceholder")}
                />
                <span className="mt-1 block text-xs text-[#9f957f]">
                  {t(locale, "reset.passwordHint")}
                </span>
              </label>
              <label htmlFor="confirmation" className="mt-5 block text-sm font-semibold text-[#d7cebb]">
                {t(locale, "reset.confirmPassword")}
                <input
                  id="confirmation"
                  name="confirmation"
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  className="eden-input mt-2"
                  placeholder={t(locale, "reset.confirmPlaceholder")}
                />
              </label>
              {state.error && (
                <p role="alert" className="mt-4 rounded-xl border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300">
                  {state.error}
                </p>
              )}
              <button disabled={pending} className="eden-primary-button mt-7 w-full rounded-xl px-4 py-3">
                {pending ? t(locale, "reset.saving") : t(locale, "reset.save")}
              </button>
              <div className="mt-6 border-t border-[#d7ad45]/15 pt-5 text-sm">
                <Link href="/recuperar-contrasena" className="text-[#b7ad98] transition hover:text-[#f2d879]">
                  {t(locale, "reset.requestNewLink")}
                </Link>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
