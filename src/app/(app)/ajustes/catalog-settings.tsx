"use client";

import { useActionState } from "react";
import {
  createCategory,
  createProduct,
  setClubCurrency,
  type StaffFormState,
} from "./actions";
import { t, type Locale } from "@/lib/translations";

type ProductCategory = {
  id: string;
  name: string;
};

function ActionMessage({ state }: { state: StaffFormState }) {
  if (state.error) {
    return (
      <p
        role="alert"
        className="rounded-md border border-red-900/80 bg-red-950/40 px-3 py-2 text-sm text-red-300"
      >
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p
        role="status"
        className="rounded-md border border-[#91ad70]/40 bg-[#91ad70]/10 px-3 py-2 text-sm text-[#c1d9a5]"
      >
        {state.success}
      </p>
    );
  }
  return null;
}

export function CatalogSettings({
  categories,
  currency,
  locale,
}: {
  categories: ProductCategory[];
  currency: string;
  locale: Locale;
}) {
  const [currencyState, currencyAction, currencyPending] = useActionState<
    StaffFormState,
    FormData
  >(setClubCurrency, {});
  const [categoryState, categoryAction, categoryPending] = useActionState<
    StaffFormState,
    FormData
  >(createCategory, {});
  const [productState, productAction, productPending] = useActionState<
    StaffFormState,
    FormData
  >(createProduct, {});

  return (
    <section className="eden-panel space-y-6 rounded-2xl p-5 sm:p-7">
      <header>
        <p className="eden-kicker">{t(locale, "settings.catalogTitle")}</p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#b7ad98]">
          {t(locale, "settings.catalogDescription")}
        </p>
      </header>

      <form
        action={currencyAction}
        className="grid gap-4 border-b border-[#453719]/70 pb-6 sm:grid-cols-[1fr_auto] sm:items-end"
      >
        <label className="block text-sm font-medium text-[#d7cebb]">
          {t(locale, "settings.currency")}
          <input
            name="currency"
            defaultValue={currency}
            required
            minLength={3}
            maxLength={3}
            pattern="[A-Za-z]{3}"
            autoCapitalize="characters"
            className="eden-input mt-2"
          />
          <span className="mt-1 block text-xs text-[#9f957f]">
            {t(locale, "settings.currencyHint")}
          </span>
        </label>
        <button
          type="submit"
          disabled={currencyPending}
          className="eden-secondary-button rounded-xl px-4 py-2.5"
        >
          {t(locale, "settings.saveCurrency")}
        </button>
        <div className="sm:col-span-2">
          <ActionMessage state={currencyState} />
        </div>
      </form>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-[#453719]/70 bg-black/10 p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-[#f2ecdc]">
            {t(locale, "settings.categoriesTitle")}
          </h2>
          {categories.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="rounded-full border border-[#91ad70]/35 bg-[#91ad70]/[0.07] px-3 py-1 text-sm text-[#c1d9a5]"
                >
                  {category.name}
                </li>
              ))}
            </ul>
          )}
          <form action={categoryAction} className="mt-5 space-y-3">
            <label className="block text-sm font-medium text-[#d7cebb]">
              {t(locale, "settings.categoryName")}
              <input
                name="name"
                required
                maxLength={80}
                className="eden-input mt-2"
              />
            </label>
            <ActionMessage state={categoryState} />
            <button
              type="submit"
              disabled={categoryPending}
              className="eden-secondary-button w-full rounded-xl px-4 py-2.5"
            >
              {t(locale, "settings.addCategory")}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[#453719]/70 bg-black/10 p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-[#f2ecdc]">
            {t(locale, "settings.productsTitle")}
          </h2>
          {categories.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-[#91ad70]/30 px-3 py-4 text-sm text-[#b7ad98]">
              {t(locale, "settings.productCategoryEmpty")}
            </p>
          ) : (
            <form action={productAction} className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-[#d7cebb] sm:col-span-2">
                {t(locale, "settings.productName")}
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={120}
                  className="eden-input mt-2"
                />
              </label>
              <label className="block text-sm font-medium text-[#d7cebb]">
                {t(locale, "settings.productSku")}
                <input
                  name="sku"
                  maxLength={80}
                  pattern="[A-Za-z0-9._/-]*"
                  className="eden-input mt-2"
                />
              </label>
              <label className="block text-sm font-medium text-[#d7cebb]">
                {t(locale, "settings.productCategory")}
                <select
                  name="category_id"
                  required
                  defaultValue=""
                  className="eden-input mt-2"
                >
                  <option value="" disabled>
                    {t(locale, "settings.productCategory")}
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium text-[#d7cebb]">
                {t(locale, "settings.productPrice")}
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.0001"
                  required
                  className="eden-input mt-2"
                />
              </label>
              <label className="block text-sm font-medium text-[#d7cebb]">
                {t(locale, "settings.productUnit")}
                <select name="unit" defaultValue="unit" className="eden-input mt-2">
                  <option value="g">g</option>
                  <option value="kg">kg</option>
                  <option value="mg">mg</option>
                  <option value="oz">oz</option>
                  <option value="ml">ml</option>
                  <option value="l">L</option>
                  <option value="unit">{t(locale, "settings.unitPiece")}</option>
                  <option value="pack">{t(locale, "settings.unitPack")}</option>
                  <option value="each">each</option>
                  <option value="box">box</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-[#d7cebb]">
                {t(locale, "settings.productMinimumStock")}
                <input
                  name="minimum_stock"
                  type="number"
                  min="0"
                  step="0.001"
                  required
                  defaultValue="0"
                  className="eden-input mt-2"
                />
              </label>
              <label className="block text-sm font-medium text-[#d7cebb] sm:col-span-2">
                {t(locale, "settings.productInitialStock")}
                <input
                  name="opening_stock"
                  type="number"
                  min="0"
                  step="0.001"
                  required
                  defaultValue="0"
                  className="eden-input mt-2"
                />
              </label>
              <div className="sm:col-span-2">
                <ActionMessage state={productState} />
              </div>
              <button
                type="submit"
                disabled={productPending}
                className="eden-primary-button w-full rounded-xl px-4 py-2.5 sm:col-span-2"
              >
                {t(locale, "settings.productCreate")}
              </button>
            </form>
          )}
        </section>
      </div>
    </section>
  );
}
