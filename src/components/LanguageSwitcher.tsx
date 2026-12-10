"use client";

import { useEffect } from "react";
import { setLanguage } from "@/app/language-actions";
import { localeOptions, t, type Locale } from "@/lib/translations";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <form action={setLanguage} key={locale}>
      <select
        aria-label={t(locale, "language.label")}
        className="min-h-10 rounded-md border border-[#453719] bg-[#121210] px-3 text-sm text-[#f2ecdc] outline-none focus:border-[#d7ad45] focus:ring-1 focus:ring-[#d7ad45]"
        defaultValue={locale}
        name="locale"
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {localeOptions.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </form>
  );
}
