"use client";

import { useActionState } from "react";
import { ft } from "@/lib/feature-translations";
import type { Locale } from "@/lib/translations";
import { addExpense, registerPurchase, type FinanceActionState } from "./actions";

type Product = { id: string; name: string; unit: string };
type Supplier = { id: string; name: string };

function ActionMessage({ state, locale }: { state: FinanceActionState; locale: Locale }) {
  if (state.error) return <p role="alert" className="text-sm text-red-300">{ft(locale, state.error)}</p>;
  if (state.success) return <p role="status" className="text-sm text-[#c1d9a5]">{ft(locale, state.success)}</p>;
  return null;
}

export function FinanceForms({
  products,
  suppliers,
  locale,
  today,
}: {
  products: Product[];
  suppliers: Supplier[];
  locale: Locale;
  today: string;
}) {
  const [expenseState, expenseAction, expensePending] =
    useActionState<FinanceActionState, FormData>(addExpense, {});
  const [purchaseState, purchaseAction, purchasePending] =
    useActionState<FinanceActionState, FormData>(registerPurchase, {});

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <section className="eden-panel rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "finance.addExpense")}</h2>
        <form action={expenseAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm text-[#d7cebb]">
            {ft(locale, "finance.category")}
            <input name="category" required maxLength={80} className="eden-input mt-2" />
          </label>
          <label className="block text-sm text-[#d7cebb]">
            {ft(locale, "finance.date")}
            <input name="expense_date" type="date" required defaultValue={today} className="eden-input mt-2" />
          </label>
          <label className="block text-sm text-[#d7cebb] sm:col-span-2">
            {ft(locale, "finance.concept")}
            <input name="concept" required maxLength={160} className="eden-input mt-2" />
          </label>
          <label className="block text-sm text-[#d7cebb] sm:col-span-2">
            {ft(locale, "finance.amount")}
            <input name="amount" type="number" min="0" max="9999999999.9999" step="0.0001" required className="eden-input mt-2" />
          </label>
          <div className="space-y-2 sm:col-span-2">
            <ActionMessage state={expenseState} locale={locale} />
            <button disabled={expensePending} className="eden-primary-button w-full rounded-xl px-4 py-2.5">
              {ft(locale, "finance.saveExpense")}
            </button>
          </div>
        </form>
      </section>

      <section className="eden-panel rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "finance.addPurchase")}</h2>
        {products.length === 0 ? (
          <p className="mt-4 text-sm text-[#b7ad98]">{ft(locale, "inventory.noProducts")}</p>
        ) : (
          <form action={purchaseAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm text-[#d7cebb] sm:col-span-2">
              {ft(locale, "finance.product")}
              <select name="product_id" required defaultValue="" className="eden-input mt-2">
                <option value="" disabled>—</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>{product.name} ({product.unit})</option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-[#d7cebb]">
              {ft(locale, "finance.quantity")}
              <input name="quantity" type="number" min="0.001" max="999999999.999" step="0.001" required className="eden-input mt-2" />
            </label>
            <label className="block text-sm text-[#d7cebb]">
              {ft(locale, "finance.unitCost")}
              <input name="unit_cost" type="number" min="0" max="9999999999.9999" step="0.0001" required className="eden-input mt-2" />
            </label>
            {suppliers.length > 0 && (
              <label className="block text-sm text-[#d7cebb] sm:col-span-2">
                {ft(locale, "finance.supplier")}
                <select name="supplier_id" defaultValue="" className="eden-input mt-2">
                  <option value="">—</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm text-[#d7cebb]">
              {ft(locale, "inventory.batchCode")}
              <input name="batch_code" maxLength={80} className="eden-input mt-2" />
            </label>
            <label className="block text-sm text-[#d7cebb]">
              {ft(locale, "inventory.expires")}
              <input name="expires_on" type="date" className="eden-input mt-2" />
            </label>
            <label className="block text-sm text-[#d7cebb] sm:col-span-2">
              {ft(locale, "finance.note")}
              <input name="notes" maxLength={500} className="eden-input mt-2" />
            </label>
            <div className="space-y-2 sm:col-span-2">
              <ActionMessage state={purchaseState} locale={locale} />
              <button disabled={purchasePending} className="eden-primary-button w-full rounded-xl px-4 py-2.5">
                {ft(locale, "finance.savePurchase")}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
