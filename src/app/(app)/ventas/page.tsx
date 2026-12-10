import Link from "next/link";
import { requireClubContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getDateRange, startOfDay, toExclusiveEnd } from "@/lib/date-period";
import { ft } from "@/lib/feature-translations";
import { getIntlLocale } from "@/lib/translations";
import { PeriodFilter } from "@/components/PeriodFilter";
import { SaleForm } from "./sale-form";
import { AddSaleButton } from "./add-sale-button";
import { AddPurchaseButton } from "./add-purchase-button";
import { PurchaseForm } from "./purchase-form";

type SearchParams = Promise<{
  period?: string | string[];
  from?: string | string[];
  to?: string | string[];
  page?: string | string[];
}>;

const pageSize = 25;

function firstValue(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default async function SalesPage({ searchParams }: { searchParams: SearchParams }) {
  const { supabase, club, profile } = await requireClubContext();
  const locale = await getLocale();
  const today = new Date().toISOString().slice(0, 10);
  const params = await searchParams;
  const range = getDateRange(
    firstValue(params.period),
    firstValue(params.from),
    firstValue(params.to),
  );
  const requestedPage = Number(firstValue(params.page) ?? "1");
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const fromRow = (page - 1) * pageSize;

  const [currencyResult, salesResult, membersResult, productsResult, suppliersResult] = await Promise.all([
    supabase.from("clubs").select("currency").eq("id", club.id).single(),
    range.valid
      ? supabase
          .from("sales")
          .select(
            "id, created_at, total, payment_method, seller_name, external_reference, customer_name",
            { count: "exact" },
          )
          .eq("club_id", club.id)
          .gte("created_at", startOfDay(range.start))
          .lt("created_at", toExclusiveEnd(range.end))
          .order("created_at", { ascending: false })
          .range(fromRow, fromRow + pageSize - 1)
      : Promise.resolve({ data: [], count: 0, error: null }),
    supabase.from("members").select("id, full_name, member_number").eq("club_id", club.id).order("full_name").limit(50),
    supabase.from("products").select("id, name, unit, price, stock").eq("club_id", club.id).eq("active", true).order("name"),
    supabase.from("suppliers").select("id, name").eq("club_id", club.id).order("name"),
  ]);

  if (currencyResult.error) {
    console.error("Sales currency load failed", currencyResult.error);
    throw new Error(ft(locale, "sales.loadError"));
  }
  if (salesResult.error) {
    console.error("Sales history load failed", salesResult.error);
    throw new Error(ft(locale, "sales.loadError"));
  }
  if (membersResult.error || productsResult.error || suppliersResult.error) {
    console.error("Sale form data load failed", membersResult.error || productsResult.error || suppliersResult.error);
    throw new Error(ft(locale, "sales.loadError"));
  }

  const totalRows = salesResult.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));
  const currency = currencyResult.data.currency;
  const formatter = new Intl.NumberFormat(getIntlLocale(locale), {
    style: "currency",
    currency,
  });
  const query = new URLSearchParams({
    period: range.period,
    from: range.start,
    to: range.end,
  });
  const previousHref = `/ventas?${new URLSearchParams({ ...Object.fromEntries(query), page: String(page - 1) })}`;
  const nextHref = `/ventas?${new URLSearchParams({ ...Object.fromEntries(query), page: String(page + 1) })}`;

  return (
    <div className="space-y-7">
      <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eden-kicker">{ft(locale, "sales.title")}</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">{ft(locale, "sales.title")}</h1>
          <p className="mt-2 text-base leading-7 text-[#b7ad98]">{ft(locale, "sales.description")}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <AddSaleButton locale={locale} />
          {profile.role === "administrador" && <AddPurchaseButton locale={locale} />}
        </div>
      </header>

      <SaleForm locale={locale} currency={currency} members={membersResult.data} products={productsResult.data} isManager={profile.role === "administrador"} />

      {profile.role === "administrador" && (
        <PurchaseForm locale={locale} products={productsResult.data} suppliers={suppliersResult.data} today={today} />
      )}

      <PeriodFilter locale={locale} period={range.period} start={range.start} end={range.end} />

      {!range.valid ? (
        <section className="eden-panel rounded-2xl p-5 text-sm text-red-200">
          {ft(locale, "sales.invalidRange")}
        </section>
      ) : totalRows === 0 ? (
        <section className="eden-panel rounded-2xl p-5 text-sm text-[#b7ad98]">
          {ft(locale, "sales.empty")}
        </section>
      ) : (
        <section className="eden-panel overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-[#453719]/70 bg-black/10 text-xs uppercase tracking-wide text-[#b7ad98]">
                <tr>
                  <th className="px-5 py-4 font-medium">{ft(locale, "sales.date")}</th>
                  <th className="px-5 py-4 font-medium">{ft(locale, "sales.reference")}</th>
                  <th className="px-5 py-4 font-medium">{ft(locale, "sales.seller")}</th>
                  <th className="px-5 py-4 font-medium">{ft(locale, "sales.payment")}</th>
                  <th className="px-5 py-4 text-right font-medium">{ft(locale, "sales.total")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#453719]/50 text-[#e7dfce]">
                {salesResult.data.map((sale) => (
                  <tr key={sale.id}>
                    <td className="whitespace-nowrap px-5 py-4">
                      {new Intl.DateTimeFormat(getIntlLocale(locale), {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(sale.created_at))}
                    </td>
                    <td className="px-5 py-4">{sale.external_reference || sale.customer_name || "—"}</td>
                    <td className="px-5 py-4">{sale.seller_name || "—"}</td>
                    <td className="px-5 py-4">{sale.payment_method}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-[#f2d879]">
                      {formatter.format(Number(sale.total))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-[#453719]/60 px-5 py-4 text-sm">
            <span className="text-[#b7ad98]">
              {ft(locale, "sales.page")} {page} / {pageCount}
            </span>
            <div className="flex gap-2">
              {page > 1 && (
                <Link href={previousHref} className="eden-secondary-button rounded-lg px-3 py-2">
                  {ft(locale, "sales.previous")}
                </Link>
              )}
              {page < pageCount && (
                <Link href={nextHref} className="eden-secondary-button rounded-lg px-3 py-2">
                  {ft(locale, "sales.next")}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
