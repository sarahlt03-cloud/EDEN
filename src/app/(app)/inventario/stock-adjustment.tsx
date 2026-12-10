"use client";

import { useActionState } from "react";
import { ft } from "@/lib/feature-translations";
import type { Locale } from "@/lib/translations";
import { adjustStock, type InventoryActionState } from "./actions";

export function StockAdjustment({
  productId,
  stock,
  locale,
}: {
  productId: string;
  stock: number;
  locale: Locale;
}) {
  const [state, action, pending] = useActionState<InventoryActionState, FormData>(adjustStock, {});

  return (
    <form action={action} className="space-y-2 border-t border-[#453719]/50 pt-3">
      <input type="hidden" name="product_id" value={productId} />
      <label className="block text-xs font-medium text-[#b7ad98]">
        {ft(locale, "inventory.newStock")}
        <input
          name="new_stock"
          type="number"
          min="0"
          max="999999999.999"
          step="0.001"
          required
          defaultValue={stock}
          className="eden-input mt-1"
        />
      </label>
      <label className="block text-xs font-medium text-[#b7ad98]">
        {ft(locale, "inventory.reason")}
        <input name="reason" maxLength={500} required className="eden-input mt-1" />
      </label>
      {state.error && <p role="alert" className="text-xs text-red-300">{ft(locale, state.error)}</p>}
      {state.success && <p role="status" className="text-xs text-[#c1d9a5]">{ft(locale, state.success)}</p>}
      <button disabled={pending} className="eden-secondary-button w-full rounded-lg px-3 py-2 text-sm">
        {ft(locale, "inventory.adjust")}
      </button>
    </form>
  );
}
