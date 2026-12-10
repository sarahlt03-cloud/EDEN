import { requireClubContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getDateRange, toExclusiveEnd } from "@/lib/date-period";
import { ft } from "@/lib/feature-translations";
import { getIntlLocale } from "@/lib/translations";
import { PeriodFilter } from "@/components/PeriodFilter";

type SearchParams = Promise<{
  period?: string | string[];
  from?: string | string[];
  to?: string | string[];
}>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default async function InsightsPage({ searchParams }: { searchParams: SearchParams }) {
  const { supabase, club } = await requireClubContext();
  const locale = await getLocale();
  const params = await searchParams;
  const range = getDateRange(
    firstValue(params.period),
    firstValue(params.from),
    firstValue(params.to),
  );
  const [currencyResult, summaryResult] = await Promise.all([
    supabase.from("clubs").select("currency").eq("id", club.id).single(),
    range.valid
      ? supabase.rpc("get_financial_summary", {
          p_start: range.start,
          p_end_exclusive: toExclusiveEnd(range.end).slice(0, 10),
        })
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (currencyResult.error) {
    console.error("Insights currency load failed", currencyResult.error);
    throw new Error(ft(locale, "insights.loadError"));
  }
  if (summaryResult.error) {
    console.error("Insights summary load failed", summaryResult.error);
    throw new Error(ft(locale, "insights.loadError"));
  }

  const summary = summaryResult.data?.[0] ?? {
    sales_total: 0,
    purchases_total: 0,
    expenses_total: 0,
  };
  const sales = Number(summary.sales_total);
  const purchases = Number(summary.purchases_total);
  const expenses = Number(summary.expenses_total);
  const net = sales - purchases - expenses;
  const formatter = new Intl.NumberFormat(getIntlLocale(locale), {
    style: "currency",
    currency: currencyResult.data.currency,
  });
  const values = [
    { label: ft(locale, "insights.sales"), amount: sales },
    { label: ft(locale, "insights.purchases"), amount: purchases },
    { label: ft(locale, "insights.expenses"), amount: expenses },
    { label: ft(locale, "insights.net"), amount: net },
  ];

  return (
    <div className="space-y-7">
      <header>
        <p className="eden-kicker">{ft(locale, "insights.title")}</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">{ft(locale, "insights.title")}</h1>
        <p className="mt-2 text-base leading-7 text-[#b7ad98]">{ft(locale, "insights.description")}</p>
      </header>

      <PeriodFilter locale={locale} period={range.period} start={range.start} end={range.end} />

      {!range.valid ? (
        <section className="eden-panel rounded-2xl p-5 text-sm text-red-200">
          {ft(locale, "insights.invalidRange")}
        </section>
      ) : (
        <section aria-label={ft(locale, "insights.title")} className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {values.map(({ label, amount }, index) => (
            <article key={label} className="eden-panel rounded-2xl p-5 sm:p-6">
              <p className="text-sm font-medium leading-6 text-[#b7ad98]">{label}</p>
              <p className={`mt-4 text-2xl font-semibold tracking-tight ${index === 3 ? (amount >= 0 ? "text-[#c1d9a5]" : "text-red-200") : "text-[#f2d879]"}`}>
                {formatter.format(amount)}
              </p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
