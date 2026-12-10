import { requireClubContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { getDateRange, startOfDay, toExclusiveEnd } from "@/lib/date-period";
import { ft } from "@/lib/feature-translations";
import { getIntlLocale } from "@/lib/translations";
import { PeriodFilter } from "@/components/PeriodFilter";
import { FinanceForms } from "./finance-forms";

type SearchParams = Promise<{
  period?: string | string[];
  from?: string | string[];
  to?: string | string[];
}>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

export default async function FinancePage({ searchParams }: { searchParams: SearchParams }) {
  const { supabase, club, profile } = await requireClubContext();
  const locale = await getLocale();
  const params = await searchParams;
  const range = getDateRange(
    firstValue(params.period),
    firstValue(params.from),
    firstValue(params.to),
  );
  const today = new Date().toISOString().slice(0, 10);
  const [currencyResult, productsResult, suppliersResult, expensesResult] =
    await Promise.all([
      supabase.from("clubs").select("currency").eq("id", club.id).single(),
      supabase
        .from("products")
        .select("id, name, unit")
        .eq("club_id", club.id)
        .eq("active", true)
        .order("name"),
      supabase.from("suppliers").select("id, name").eq("club_id", club.id).order("name"),
      range.valid
        ? supabase
            .from("expenses")
            .select("id, category, concept, amount, expense_date, created_at")
            .eq("club_id", club.id)
            .gte("expense_date", range.start)
            .lt("expense_date", toExclusiveEnd(range.end).slice(0, 10))
            .order("expense_date", { ascending: false })
            .limit(25)
        : Promise.resolve({ data: [], error: null }),
    ]);

  for (const result of [currencyResult, productsResult, suppliersResult, expensesResult]) {
    if (result.error) {
      console.error("Finance data load failed", result.error);
      throw new Error(ft(locale, "finance.loadError"));
    }
  }
  if (
    !currencyResult.data ||
    !productsResult.data ||
    !suppliersResult.data ||
    !expensesResult.data
  ) {
    throw new Error(ft(locale, "finance.loadError"));
  }

  const currency = currencyResult.data.currency;
  const formatter = new Intl.NumberFormat(getIntlLocale(locale), { style: "currency", currency });
  const dateFormatter = new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "medium" });
  const supplierById = new Map(
    suppliersResult.data.map((supplier) => [supplier.id, supplier.name]),
  );

  return (
    <div className="space-y-7">
      <header>
        <p className="eden-kicker">{ft(locale, "finance.title")}</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">{ft(locale, "finance.title")}</h1>
        <p className="mt-2 text-base leading-7 text-[#b7ad98]">{ft(locale, "finance.description")}</p>
      </header>

      <PeriodFilter locale={locale} period={range.period} start={range.start} end={range.end} />

      {profile.role === "administrador" && (
        <FinanceForms
          products={productsResult.data}
          suppliers={suppliersResult.data}
          locale={locale}
          today={today}
        />
      )}

      {!range.valid ? (
        <section className="eden-panel rounded-2xl p-5 text-sm text-red-200">
          {ft(locale, "insights.invalidRange")}
        </section>
      ) : (
        <section className="eden-panel overflow-hidden rounded-2xl">
          <div className="border-b border-[#453719]/60 px-5 py-4">
            <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "finance.expenses")}</h2>
          </div>
          {expensesResult.data.length === 0 ? (
            <p className="p-5 text-sm text-[#b7ad98]">{ft(locale, "finance.emptyExpenses")}</p>
          ) : (
            <div className="divide-y divide-[#453719]/50">
              {expensesResult.data.map((expense) => (
                <article key={expense.id} className="flex items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#e7dfce]">{expense.concept}</p>
                    <p className="mt-1 text-sm text-[#a79b82]">{expense.category}</p>
                    <p className="mt-1 text-xs text-[#8f8268]">
                      {dateFormatter.format(new Date(`${expense.expense_date}T12:00:00`))}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-[#f2d879]">
                    {formatter.format(Number(expense.amount))}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
