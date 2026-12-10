"use client";

import { useActionState } from "react";
import { changePassword, type PasswordFormState } from "./actions";
import { t, type Locale } from "@/lib/translations";

export function PasswordForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState<
    PasswordFormState,
    FormData
  >(changePassword, {});

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <label className="block text-sm font-medium text-[#d7cebb]">
        {t(locale, "account.currentPassword")}
        <input
          name="current_password"
          type="password"
          required
          autoComplete="current-password"
          className="eden-input mt-2"
        />
      </label>
      <label className="block text-sm font-medium text-[#d7cebb]">
        {t(locale, "account.newPassword")}
        <input
          name="new_password"
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
          className="eden-input mt-2"
        />
      </label>
      <label className="block text-sm font-medium text-[#d7cebb]">
        {t(locale, "account.confirmPassword")}
        <input
          name="confirm_password"
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
          className="eden-input mt-2"
        />
      </label>
      {state.error && (
        <p
          role="alert"
          className="rounded-md border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          role="status"
          className="rounded-md border border-[#91ad70]/40 bg-[#91ad70]/10 px-3 py-2 text-sm text-[#c1d9a5]"
        >
          {state.success}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="eden-primary-button w-full rounded-xl px-4 py-2.5"
      >
        {pending
          ? t(locale, "account.savingPassword")
          : t(locale, "account.savePassword")}
      </button>
    </form>
  );
}
