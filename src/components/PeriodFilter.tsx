import { ft } from "@/lib/feature-translations";
import type { DatePeriod } from "@/lib/date-period";
import { type Locale } from "@/lib/translations";

export function PeriodFilter({
  locale,
  period,
  start,
  end,
}: {
  locale: Locale;
  period: DatePeriod;
  start: string;
  end: string;
}) {
  return (
    <form
      method="get"
      className="eden-panel grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
    >
      <label className="block text-sm font-medium text-[#d7cebb]">
        {ft(locale, "sales.filter")}
        <select name="period" defaultValue={period} className="eden-input mt-2">
          <option value="week">{ft(locale, "sales.week")}</option>
          <option value="month">{ft(locale, "sales.month")}</option>
          <option value="lastMonth">{ft(locale, "sales.lastMonth")}</option>
          <option value="year">{ft(locale, "sales.year")}</option>
          <option value="custom">{ft(locale, "sales.custom")}</option>
        </select>
      </label>
      <label className="block text-sm font-medium text-[#d7cebb]">
        {ft(locale, "sales.from")}
        <input name="from" type="date" defaultValue={start} className="eden-input mt-2" />
      </label>
      <label className="block text-sm font-medium text-[#d7cebb]">
        {ft(locale, "sales.to")}
        <input name="to" type="date" defaultValue={end} className="eden-input mt-2" />
      </label>
      <button type="submit" className="eden-secondary-button rounded-xl px-4 py-2.5">
        {ft(locale, "sales.apply")}
      </button>
    </form>
  );
}
