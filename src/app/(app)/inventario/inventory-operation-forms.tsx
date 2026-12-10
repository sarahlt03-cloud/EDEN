"use client";

import { useActionState } from "react";
import { ft } from "@/lib/feature-translations";
import type { Locale } from "@/lib/translations";
import {
  convertStock,
  recordLoss,
  recordWithdrawal,
  type InventoryActionState,
} from "./actions";

type Product = { id: string; name: string; unit: string };

function ActionMessage({ state, locale }: { state: InventoryActionState; locale: Locale }) {
  if (state.error) return <p role="alert" className="text-sm text-red-300">{ft(locale, state.error)}</p>;
  if (state.success) return <p role="status" className="text-sm text-[#c1d9a5]">{ft(locale, state.success)}</p>;
  return null;
}

function ProductSelect({
  products,
  name,
  label,
}: {
  products: Product[];
  name: string;
  label: string;
}) {
  return (
    <label className="block text-sm text-[#d7cebb]">
      {label}
      <select name={name} required defaultValue="" className="eden-input mt-2">
        <option value="" disabled>—</option>
        {products.map((product) => (
          <option key={product.id} value={product.id}>{product.name} ({product.unit})</option>
        ))}
      </select>
    </label>
  );
}

function StockOutForm({
  products,
  locale,
  title,
  submitLabel,
  action,
  state,
  pending,
}: {
  products: Product[];
  locale: Locale;
  title: string;
  submitLabel: string;
  action: (formData: FormData) => void;
  state: InventoryActionState;
  pending: boolean;
}) {
  return (
    <section className="eden-panel rounded-2xl p-5 sm:p-6">
      <h3 className="text-lg font-semibold text-[#f2ecdc]">{title}</h3>
      {products.length === 0 ? (
        <p className="mt-4 text-sm text-[#b7ad98]">{ft(locale, "inventory.noProducts")}</p>
      ) : (
        <form action={action} className="mt-4 space-y-3">
          <ProductSelect products={products} name="product_id" label={ft(locale, "inventory.product")} />
          <label className="block text-sm text-[#d7cebb]">
            {ft(locale, "inventory.quantity")}
            <input name="quantity" type="number" min="0.001" max="999999999.999" step="0.001" required className="eden-input mt-2" />
          </label>
          <label className="block text-sm text-[#d7cebb]">
            {ft(locale, "inventory.reason")}
            <input name="notes" maxLength={500} required className="eden-input mt-2" />
          </label>
          <ActionMessage state={state} locale={locale} />
          <button disabled={pending} className="eden-secondary-button w-full rounded-xl px-4 py-2.5">
            {submitLabel}
          </button>
        </form>
      )}
    </section>
  );
}

export function InventoryOperationForms({
  products,
  locale,
}: {
  products: Product[];
  locale: Locale;
}) {
  const [conversionState, conversionAction, conversionPending] =
    useActionState<InventoryActionState, FormData>(convertStock, {});
  const [lossState, lossAction, lossPending] =
    useActionState<InventoryActionState, FormData>(recordLoss, {});
  const [withdrawalState, withdrawalAction, withdrawalPending] =
    useActionState<InventoryActionState, FormData>(recordWithdrawal, {});

  return (
    <div className="grid items-start gap-5 xl:grid-cols-3">
      <section className="eden-panel rounded-2xl p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "inventory.convertTitle")}</h3>
        {products.length < 2 ? (
          <p className="mt-4 text-sm text-[#b7ad98]">{ft(locale, "inventory.noProducts")}</p>
        ) : (
          <form action={conversionAction} className="mt-4 space-y-3">
            <ProductSelect products={products} name="source_product_id" label={ft(locale, "inventory.sourceProduct")} />
            <label className="block text-sm text-[#d7cebb]">
              {ft(locale, "inventory.sourceQuantity")}
              <input name="source_quantity" type="number" min="0.001" max="999999999.999" step="0.001" required className="eden-input mt-2" />
            </label>
            <ProductSelect products={products} name="target_product_id" label={ft(locale, "inventory.targetProduct")} />
            <label className="block text-sm text-[#d7cebb]">
              {ft(locale, "inventory.targetQuantity")}
              <input name="target_quantity" type="number" min="0.001" max="999999999.999" step="0.001" required className="eden-input mt-2" />
            </label>
            <label className="block text-sm text-[#d7cebb]">
              {ft(locale, "inventory.operationNotes")}
              <input name="notes" maxLength={500} className="eden-input mt-2" />
            </label>
            <ActionMessage state={conversionState} locale={locale} />
            <button disabled={conversionPending} className="eden-secondary-button w-full rounded-xl px-4 py-2.5">
              {ft(locale, "inventory.convert")}
            </button>
          </form>
        )}
      </section>
      <StockOutForm
        products={products}
        locale={locale}
        title={ft(locale, "inventory.losses")}
        submitLabel={ft(locale, "inventory.recordLoss")}
        action={lossAction}
        state={lossState}
        pending={lossPending}
      />
      <StockOutForm
        products={products}
        locale={locale}
        title={ft(locale, "inventory.withdrawals")}
        submitLabel={ft(locale, "inventory.recordWithdrawal")}
        action={withdrawalAction}
        state={withdrawalState}
        pending={withdrawalPending}
      />
    </div>
  );
}
