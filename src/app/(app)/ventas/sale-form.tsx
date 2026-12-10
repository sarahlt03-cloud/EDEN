"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ft } from "@/lib/feature-translations";
import { getIntlLocale, type Locale } from "@/lib/translations";
import { registerSale, type SaleFormState } from "./actions";

type Member = { id: string; full_name: string; member_number: string | null };
type Product = { id: string; name: string; unit: string; price: number; stock: number };

export function SaleForm({
  locale,
  currency,
  members,
  products,
  isManager,
}: {
  locale: Locale;
  currency: string;
  members: Member[];
  products: Product[];
  isManager: boolean;
}) {
  const [state, action, pending] = useActionState<SaleFormState, FormData>(registerSale, {});
  const [rows, setRows] = useState([0]);
  const [nextRow, setNextRow] = useState(1);
  const formatter = new Intl.NumberFormat(getIntlLocale(locale), { style: "currency", currency });

  return (
    <details className="eden-panel rounded-2xl p-5 sm:p-6" data-sale-form-trigger>
      <summary className="cursor-pointer text-lg font-semibold text-[#f2ecdc]">
        {ft(locale, "sales.addSale")}
      </summary>
      {members.length === 0 || products.length === 0 ? (
        <p className="mt-4 text-sm text-[#b7ad98]">
          {ft(locale, "sales.needsData")}{" "}
          <Link className="underline" href="/socios">{ft(locale, "sales.membersLink")}</Link>{" · "}
          <Link className="underline" href={isManager ? "/ajustes" : "/inventario"}>{ft(locale, "sales.productsLink")}</Link>
        </p>
      ) : (
        <form action={action} className="mt-5 space-y-4">
          <label className="block text-sm text-[#d7cebb]">
            {ft(locale, "sales.member")}
            <select name="member_id" required defaultValue="" className="eden-input mt-2">
              <option value="" disabled>—</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.full_name}{member.member_number ? ` (${member.member_number})` : ""}
                </option>
              ))}
            </select>
          </label>
          {rows.map((row, index) => (
            <div key={row} className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_140px_auto]">
              <label className="block text-sm text-[#d7cebb]">
                {ft(locale, "sales.product")}
                <select name="product_id" required defaultValue="" className="eden-input mt-2">
                  <option value="" disabled>—</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} — {formatter.format(Number(product.price))} / {product.unit} ({ft(locale, "sales.stock")}: {product.stock})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm text-[#d7cebb]">
                {ft(locale, "sales.quantity")}
                <input name="quantity" type="number" min="0.001" max="999999999.999" step="0.001" required className="eden-input mt-2" />
              </label>
              {rows.length > 1 && (
                <button type="button" onClick={() => setRows(rows.filter((item) => item !== row))} className="eden-secondary-button rounded-xl px-4 py-2.5" aria-label={`${ft(locale, "sales.removeProduct")} ${index + 1}`}>
                  {ft(locale, "sales.removeProduct")}
                </button>
              )}
            </div>
          ))}
          <button type="button" disabled={rows.length >= 100} onClick={() => { setRows([...rows, nextRow]); setNextRow(nextRow + 1); }} className="eden-secondary-button rounded-xl px-4 py-2.5">
            {ft(locale, "sales.addProduct")}
          </button>
          <label className="block text-sm text-[#d7cebb]">
            {ft(locale, "sales.payment")}
            <select name="payment_method" className="eden-input mt-2" defaultValue="efectivo">
              <option value="efectivo">{ft(locale, "sales.cash")}</option>
              <option value="tarjeta">{ft(locale, "sales.card")}</option>
              <option value="otro">{ft(locale, "sales.other")}</option>
            </select>
          </label>
          {state.error && <p role="alert" className="text-sm text-red-300">{ft(locale, state.error)}</p>}
          {state.success && <p role="status" className="text-sm text-[#c1d9a5]">{ft(locale, state.success)}</p>}
          <button type="submit" disabled={pending} className="eden-primary-button rounded-xl px-4 py-2.5">
            {pending ? ft(locale, "sales.saving") : ft(locale, "sales.save")}
          </button>
        </form>
      )}
    </details>
  );
}
