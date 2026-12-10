"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { t, type Locale } from "@/lib/translations";
import { login, type LoginState } from "./actions";

export function LoginForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <main className="eden-auth-page relative isolate min-h-screen overflow-hidden px-4 py-12 text-[#f2ecdc] sm:px-8">
      <div className="absolute right-5 top-5 z-10 sm:right-8 sm:top-8">
        <LanguageSwitcher locale={locale} />
      </div>
      <div className="mx-auto grid min-h-[calc(100svh-6rem)] max-w-6xl items-center gap-10 pt-10 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
        <section className="max-w-xl">
          <Link href="/" aria-label={t(locale, "login.back")} className="inline-block">
            <Image
              src="/eden/eden-logo-lockup.png"
              alt="EDEN"
              width={840}
              height={300}
              priority
              className="h-auto w-48 mix-blend-screen sm:w-56"
            />
          </Link>
          <p className="eden-kicker mt-9">{t(locale, "login.eyebrow")}</p>
          <h1 className="mt-4 font-serif text-4xl font-medium leading-tight tracking-[-0.025em] text-[#f2ecdc] sm:text-5xl">
            {t(locale, "home.heading")}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#b7ad98] sm:text-lg">
            {t(locale, "home.description")}
          </p>
          <p className="mt-8 max-w-lg border-l border-[#d7ad45]/50 pl-4 text-sm leading-6 text-[#938873]">
            {t(locale, "dashboard.isolationInfo")}
          </p>
        </section>

        <form
          action={formAction}
          className="eden-panel mx-auto w-full max-w-lg rounded-3xl p-6 sm:p-9"
        >
          <p className="eden-kicker">{t(locale, "login.eyebrow")}</p>
          <h2 className="mt-3 font-serif text-3xl font-medium text-[#f2ecdc] sm:text-4xl">
            {t(locale, "login.heading")}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[#9f957f]">
            {t(locale, "login.note")}
          </p>

          <label htmlFor="username" className="mt-7 block text-sm font-semibold text-[#d7cebb]">
            {t(locale, "login.username")}
            <input
              id="username"
              name="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              type="text"
              required
              autoComplete="username"
              minLength={3}
              maxLength={32}
              className="eden-input mt-2"
            />
          </label>
          <label htmlFor="password" className="mt-5 block text-sm font-semibold text-[#d7cebb]">
            {t(locale, "login.password")}
            <input
              id="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              autoComplete="current-password"
              className="eden-input mt-2"
            />
          </label>
          <div className="mt-2 text-right">
            <Link
              href="/recuperar-contrasena"
              className="text-sm text-[#d7ad45] transition hover:text-[#f2d879]"
            >
              {t(locale, "login.forgotPassword")}
            </Link>
          </div>
          {state.error && (
            <p role="alert" className="mt-4 rounded-xl border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300">
              {state.error}
            </p>
          )}
          <button
            disabled={pending}
            className="eden-primary-button mt-7 w-full rounded-xl px-4 py-3"
          >
            {pending ? t(locale, "login.pending") : t(locale, "login.submit")}
          </button>
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#d7ad45]/15 pt-5 text-sm">
            <Link href="/" className="text-[#b7ad98] transition hover:text-[#f2d879]">
              {t(locale, "login.back")}
            </Link>
            <Link href="/privacidad" className="text-[#938873] transition hover:text-[#f2d879]">
              {t(locale, "home.privacy")}
            </Link>
          </div>
          <a
            href="eden://login"
            className="mt-4 block rounded-lg border border-[#d7ad45]/30 px-4 py-3 text-center text-sm text-[#f2d879] hover:bg-[#d7ad45]/10"
          >
            Open in the EDEN desktop app
          </a>
        </form>
      </div>
    </main>
  );
}
