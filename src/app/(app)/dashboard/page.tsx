import { requireClubContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { ft } from "@/lib/feature-translations";
import { TodayDashboard } from "./today-dashboard";

type DashboardSearchParams = Promise<{ month?: string | string[] }>;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  const { supabase, club, profile } = await requireClubContext();
  const locale = await getLocale();
  const today = new Date().toISOString().slice(0, 10);
  const requestedMonth = (await searchParams).month;
  const monthCandidate = Array.isArray(requestedMonth) ? "" : requestedMonth ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthCandidate)
    ? monthCandidate
    : today.slice(0, 7);
  const monthStart = new Date(`${month}-01T00:00:00.000Z`);
  const nextMonthStart = new Date(Date.UTC(
    monthStart.getUTCFullYear(),
    monthStart.getUTCMonth() + 1,
    1,
  )).toISOString();
  const monthStartIso = monthStart.toISOString();

  const [shiftsResult, staffResult, tasksResult, noteResult, timeEntriesResult] =
    await Promise.all([
      supabase
        .from("shifts")
        .select("id, employee_id, starts_at, ends_at, notes")
        .eq("club_id", club.id)
        .gte("starts_at", monthStartIso)
        .lt("starts_at", nextMonthStart)
        .order("starts_at")
        .limit(50),
      supabase
        .from("profiles")
        .select("id, full_name")
        .eq("club_id", club.id)
        .eq("active", true)
        .in("role", ["administrador", "empleado"])
        .order("full_name"),
      supabase
        .from("daily_tasks")
        .select("id, title, completed")
        .eq("club_id", club.id)
        .eq("task_date", today)
        .order("created_at"),
      supabase
        .from("daily_notes")
        .select("content")
        .eq("club_id", club.id)
        .eq("note_date", today)
        .maybeSingle(),
      supabase
        .from("time_entries")
        .select("id, clock_in, clock_out")
        .eq("club_id", club.id)
        .eq("employee_id", profile.id)
        .order("clock_in", { ascending: false })
        .limit(7),
    ]);

  const results = [shiftsResult, staffResult, tasksResult, noteResult, timeEntriesResult];
  if (results.some((result) => result.error)) {
    for (const result of results) {
      if (result.error) console.error("Today dashboard data load failed", result.error);
    }
    throw new Error(ft(locale, "today.error"));
  }
  const timeEntries = timeEntriesResult.data ?? [];
  const openEntry = timeEntries.find((entry) => entry.clock_out === null) ?? null;

  return (
    <TodayDashboard
      today={today}
      month={month}
      shifts={shiftsResult.data ?? []}
      staff={staffResult.data ?? []}
      tasks={tasksResult.data ?? []}
      note={noteResult.data?.content ?? ""}
      openEntry={openEntry}
      timeEntries={timeEntries}
      locale={locale}
      isManager={profile.role === "administrador"}
    />
  );
}
