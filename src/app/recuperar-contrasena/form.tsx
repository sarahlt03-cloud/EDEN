"use client";

import { useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { t, type Locale } from "@/lib/translations";
import {
  requestPasswordReset,
  type PasswordResetRequestState,
} from "./actions";

export function PasswordResetRequestForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState<
    PasswordResetRequestState,
    FormData
  >(requestPasswordReset, {});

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
        <form action={formAction} className="eden-panel w-full rounded-3xl p-6 sm:p-9">
          <h1 className="font-serif text-3xl font-medium text-[#f2ecdc]">
            {t(locale, "reset.requestTitle")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#9f957f]">
            {t(locale, "reset.requestDescription")}
          </p>
          <label htmlFor="email" className="mt-7 block text-sm font-semibold text-[#d7cebb]">
            {t(locale, "reset.email")}
            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              className="eden-input mt-2"
            />
          </label>
          {state.error && (
            <p role="alert" className="mt-4 rounded-xl border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              {state.error}
            </p>
          )}
          {state.success && (
            <p role="status" className="mt-4 rounded-xl border border-[#d7ad45]/30 bg-[#d7ad45]/10 px-3 py-2 text-sm text-[#f2d879]">
              {state.success}
            </p>
          )}
          <button disabled={pending} className="eden-primary-button mt-7 w-full rounded-xl px-4 py-3">
            {pending ? t(locale, "reset.sending") : t(locale, "reset.send")}
          </button>
          <div className="mt-6 border-t border-[#d7ad45]/15 pt-5 text-sm">
            <Link href="/login" className="text-[#b7ad98] transition hover:text-[#f2d879]">
              {t(locale, "reset.backToLogin")}
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
