"use client";

import { ft } from "@/lib/feature-translations";
import { type Locale } from "@/lib/translations";

export function AddSaleButton({ locale }: { locale: Locale }) {
  const handleClick = () => {
    const details = document.querySelector('[data-sale-form-trigger]') as HTMLDetailsElement | null;
    if (details) {
      details.open = true;
      details.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <button
      onClick={handleClick}
      className="eden-primary-button whitespace-nowrap rounded-xl px-6 py-3 font-semibold"
    >
      {ft(locale, "sales.addSale")}
    </button>
  );
}
