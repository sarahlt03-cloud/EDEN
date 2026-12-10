"use server";

import { revalidatePath } from "next/cache";
import { requireClubContext, requireManagerContext } from "@/lib/auth";
import { getLocale } from "@/lib/locale";
import { ft, type FeatureMessageKey } from "@/lib/feature-translations";

export type DashboardActionState = {
  error?: FeatureMessageKey;
  success?: FeatureMessageKey;
};

const isDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const isId = (value: string) =>
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);

function localDateTimeToIso(value: string, offsetMinutes: number): string | null {
  if (
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ||
    !Number.isInteger(offsetMinutes) ||
    Math.abs(offsetMinutes) > 840
  ) {
    return null;
  }
  const [date, time] = value.split("T");
  if (!isDate(date)) return null;
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const utc = Date.UTC(year, month - 1, day, hour, minute) + offsetMinutes * 60_000;
  const result = new Date(utc);
  if (
    result.getUTCFullYear() !== year ||
    result.getUTCMonth() !== month - 1 ||
    result.getUTCDate() !== day ||
    result.getUTCHours() !== hour ||
    result.getUTCMinutes() !== minute
  ) {
    return null;
  }
  return result.toISOString();
}

export async function saveDailyNote(
  _previousState: DashboardActionState,
  formData: FormData,
): Promise<DashboardActionState> {
  const { supabase, club, profile } = await requireClubContext();
  const noteDate = String(formData.get("date") ?? "");
  const content = String(formData.get("content") ?? "").trim();
  if (!isDate(noteDate) || content.length > 3000) {
    return { error: "today.error" };
  }

  const { error } = await supabase.from("daily_notes").upsert(
    {
      club_id: club.id,
      note_date: noteDate,
      content,
      updated_by: profile.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "club_id,note_date" },
  );
  if (error) {
    console.error("Daily note save failed", error);
    return { error: "today.error" };
  }
  revalidatePath("/dashboard");
  return { success: "today.success" };
}

export async function addDailyTask(
  _previousState: DashboardActionState,
  formData: FormData,
): Promise<DashboardActionState> {
  const { supabase, club, profile } = await requireClubContext();
  const taskDate = String(formData.get("date") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!isDate(taskDate) || title.length < 1 || title.length > 160) {
    return { error: "today.error" };
  }

  const { error } = await supabase.from("daily_tasks").insert({
    club_id: club.id,
    task_date: taskDate,
    title,
    created_by: profile.id,
  });
  if (error) {
    console.error("Daily task creation failed", error);
    return { error: "today.error" };
  }
  revalidatePath("/dashboard");
  return { success: "today.success" };
}

export async function setDailyTaskCompleted(formData: FormData): Promise<void> {
  const { supabase, club } = await requireClubContext();
  const locale = await getLocale();
  const taskId = String(formData.get("task_id") ?? "");
  const completed = String(formData.get("completed") ?? "");
  if (!isId(taskId) || !["true", "false"].includes(completed)) {
    throw new Error(ft(locale, "today.error"));
  }

  const { data, error } = await supabase
    .from("daily_tasks")
    .update({ completed: completed === "true" })
    .eq("id", taskId)
    .eq("club_id", club.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Daily task update failed", error);
    throw new Error(ft(locale, "today.error"));
  }
  if (!data) throw new Error(ft(locale, "today.error"));
  revalidatePath("/dashboard");
}

export async function clockIn(
  _previousState: DashboardActionState,
  _formData: FormData,
): Promise<DashboardActionState> {
  void _previousState;
  void _formData;
  const { supabase, club, profile } = await requireClubContext();
  const { data: openEntry, error: openError } = await supabase
    .from("time_entries")
    .select("id")
    .eq("club_id", club.id)
    .eq("employee_id", profile.id)
    .is("clock_out", null)
    .limit(1)
    .maybeSingle();
  if (openError) {
    console.error("Open time entry lookup failed", openError);
    return { error: "today.error" };
  }
  if (openEntry) return { error: "today.error" };

  const { error } = await supabase.from("time_entries").insert({
    club_id: club.id,
    employee_id: profile.id,
  });
  if (error) {
    console.error("Clock-in failed", error);
    return { error: "today.error" };
  }
  revalidatePath("/dashboard");
  return { success: "today.success" };
}

export async function clockOut(
  _previousState: DashboardActionState,
  _formData: FormData,
): Promise<DashboardActionState> {
  void _previousState;
  void _formData;
  const { supabase, club, profile } = await requireClubContext();
  const { data, error } = await supabase
    .from("time_entries")
    .update({ clock_out: new Date().toISOString() })
    .eq("club_id", club.id)
    .eq("employee_id", profile.id)
    .is("clock_out", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Clock-out failed", error);
    return { error: "today.error" };
  }
  if (!data) return { error: "today.error" };
  revalidatePath("/dashboard");
  return { success: "today.success" };
}

export async function createShift(
  _previousState: DashboardActionState,
  formData: FormData,
): Promise<DashboardActionState> {
  const { supabase, club, profile } = await requireManagerContext();
  const employeeId = String(formData.get("employee_id") ?? "");
  const startsAt = localDateTimeToIso(
    String(formData.get("starts_at") ?? ""),
    Number(formData.get("start_timezone_offset")),
  );
  const endsAt = localDateTimeToIso(
    String(formData.get("ends_at") ?? ""),
    Number(formData.get("end_timezone_offset")),
  );
  const notes = String(formData.get("notes") ?? "").trim();
  if (!isId(employeeId) || !startsAt || !endsAt || endsAt <= startsAt || notes.length > 500) {
    return { error: "today.error" };
  }

  const { data: employee, error: employeeError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", employeeId)
    .eq("club_id", club.id)
    .eq("active", true)
    .maybeSingle();
  if (employeeError) {
    console.error("Shift employee validation failed", employeeError);
    return { error: "today.error" };
  }
  if (!employee) return { error: "today.error" };

  const { error } = await supabase.from("shifts").insert({
    club_id: club.id,
    employee_id: employeeId,
    starts_at: startsAt,
    ends_at: endsAt,
    notes: notes || null,
    created_by: profile.id,
  });
  if (error) {
    console.error("Shift creation failed", error);
    return { error: "today.error" };
  }
  revalidatePath("/dashboard");
  return { success: "today.success" };
}
