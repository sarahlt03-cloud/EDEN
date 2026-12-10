"use client";

import { useActionState, useState } from "react";
import {
  addDailyTask,
  clockIn,
  clockOut,
  createShift,
  saveDailyNote,
  setDailyTaskCompleted,
  type DashboardActionState,
} from "./actions";
import { ft } from "@/lib/feature-translations";
import { getIntlLocale, type Locale } from "@/lib/translations";

type Shift = {
  id: string;
  employee_id: string;
  starts_at: string;
  ends_at: string;
  notes: string | null;
};

type StaffMember = { id: string; full_name: string };
type DailyTask = { id: string; title: string; completed: boolean };
type TimeEntry = { id: string; clock_in: string; clock_out: string | null };

function ActionMessage({ state, locale }: { state: DashboardActionState; locale: Locale }) {
  if (state.error) {
    return <p role="alert" className="text-sm text-red-300">{ft(locale, state.error)}</p>;
  }
  if (state.success) {
    return <p role="status" className="text-sm text-[#c1d9a5]">{ft(locale, state.success)}</p>;
  }
  return null;
}

function formatTime(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDateTime(value: string, locale: Locale) {
  return new Intl.DateTimeFormat(getIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function MonthlyCalendar({
  month,
  shifts,
  staff,
  locale,
}: {
  month: string;
  shifts: Shift[];
  staff: StaffMember[];
  locale: Locale;
}) {
  const firstDay = new Date(`${month}-01T00:00:00.000Z`);
  const offset = (firstDay.getUTCDay() + 6) % 7;
  const dayCount = new Date(
    Date.UTC(firstDay.getUTCFullYear(), firstDay.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const days = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: dayCount }, (_, index) => index + 1),
  ];
  const weekdays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(2024, 0, 1 + index));
    return new Intl.DateTimeFormat(getIntlLocale(locale), { weekday: "short", timeZone: "UTC" })
      .format(date);
  });
  const today = new Date().toISOString().slice(0, 10);
  const staffById = new Map(staff.map((person) => [person.id, person.full_name]));
  const shiftsByDate = new Map<string, Shift[]>();
  for (const shift of shifts) {
    const date = shift.starts_at.slice(0, 10);
    shiftsByDate.set(date, [...(shiftsByDate.get(date) ?? []), shift]);
  }

  return (
    <div className="mt-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <label className="text-sm text-[#b7ad98]">
          <span className="sr-only">{ft(locale, "today.shifts")}</span>
          <input 
            type="month" 
            name="month" 
            defaultValue={month} 
            className="eden-input max-w-48"
            onChange={(e) => {
              const params = new URLSearchParams(window.location.search);
              params.set('month', e.target.value);
              window.location.href = `${window.location.pathname}?${params.toString()}`;
            }}
          />
        </label>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weekdays.map((day, index) => (
          <div key={`${day}-${index}`} className="py-2 text-center text-xs font-semibold uppercase text-[#9f957f]">
            {day}
          </div>
        ))}
        {days.map((day, index) => {
          if (!day) return <div key={`blank-${index}`} className="min-h-20 rounded-lg bg-black/10" />;
          const date = `${month}-${String(day).padStart(2, "0")}`;
          const dayShifts = shiftsByDate.get(date) ?? [];
          return (
            <div
              key={date}
              className={`min-h-20 rounded-lg border p-1.5 ${
                date === today ? "border-[#91ad70]/60 bg-[#91ad70]/10" : "border-[#453719]/60 bg-black/10"
              }`}
            >
              <span className="text-xs font-semibold text-[#d7cebb]">{day}</span>
              <div className="mt-1 space-y-1">
                {dayShifts.slice(0, 2).map((shift) => (
                  <p key={shift.id} className="truncate rounded bg-[#d7ad45]/10 px-1 py-0.5 text-[10px] text-[#f2d879]">
                    {formatTime(shift.starts_at, locale)}
                    {staffById.has(shift.employee_id) && ` · ${staffById.get(shift.employee_id)}`}
                  </p>
                ))}
                {dayShifts.length > 2 && (
                  <p className="text-[10px] text-[#b7ad98]">+{dayShifts.length - 2}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {shifts.length === 0 && (
        <p className="mt-3 text-sm text-[#b7ad98]">{ft(locale, "today.noShifts")}</p>
      )}
    </div>
  );
}

export function TodayDashboard({
  today,
  month,
  shifts,
  staff,
  tasks,
  note,
  openEntry,
  timeEntries,
  locale,
  isManager,
}: {
  today: string;
  month: string;
  shifts: Shift[];
  staff: StaffMember[];
  tasks: DailyTask[];
  note: string;
  openEntry: TimeEntry | null;
  timeEntries: TimeEntry[];
  locale: Locale;
  isManager: boolean;
}) {
  const [clockInState, clockInAction, clockInPending] = useActionState<DashboardActionState, FormData>(clockIn, {});
  const [clockOutState, clockOutAction, clockOutPending] = useActionState<DashboardActionState, FormData>(clockOut, {});
  const [noteState, noteAction, notePending] = useActionState<DashboardActionState, FormData>(saveDailyNote, {});
  const [taskState, taskAction, taskPending] = useActionState<DashboardActionState, FormData>(addDailyTask, {});
  const [shiftState, shiftAction, shiftPending] = useActionState<DashboardActionState, FormData>(createShift, {});
  const [startTimezoneOffset, setStartTimezoneOffset] = useState(0);
  const [endTimezoneOffset, setEndTimezoneOffset] = useState(0);

  return (
    <div className="space-y-7">
      <header>
        <p className="eden-kicker">{new Intl.DateTimeFormat(getIntlLocale(locale), { dateStyle: "full" }).format(new Date(`${today}T12:00:00`))}</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#f2ecdc] sm:text-4xl">{ft(locale, "today.title")}</h1>
        <p className="mt-2 text-base leading-7 text-[#b7ad98]">{ft(locale, "today.subtitle")}</p>
      </header>

      <section className="eden-panel grid gap-5 rounded-2xl p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
        <div>
          <h2 className="text-xl font-semibold text-[#f2ecdc]">{ft(locale, "today.attendance")}</h2>
          <p className="mt-2 text-sm text-[#b7ad98]">
            {openEntry
              ? `${ft(locale, "today.clockedIn")} · ${formatTime(openEntry.clock_in, locale)}`
              : ft(locale, "today.notClockedIn")}
          </p>
          <div className="mt-2 space-y-1">
            <ActionMessage state={clockInState} locale={locale} />
            <ActionMessage state={clockOutState} locale={locale} />
          </div>
        </div>
        {openEntry ? (
          <form action={clockOutAction}>
            <button disabled={clockOutPending} className="eden-primary-button w-full rounded-xl px-5 py-3 sm:w-auto">
              {ft(locale, "today.clockOut")}
            </button>
          </form>
        ) : (
          <form action={clockInAction}>
            <button disabled={clockInPending} className="eden-primary-button w-full rounded-xl px-5 py-3 sm:w-auto">
              {ft(locale, "today.clockIn")}
            </button>
          </form>
        )}
      </section>

      <section className="eden-panel rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "today.history")}</h2>
        {timeEntries.length === 0 ? (
          <p className="mt-3 text-sm text-[#b7ad98]">{ft(locale, "today.historyEmpty")}</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#453719]/50">
            {timeEntries.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="text-[#d7cebb]">{formatDateTime(entry.clock_in, locale)}</span>
                <span className="text-[#a79b82]">
                  {entry.clock_out
                    ? `${formatTime(entry.clock_in, locale)} – ${formatTime(entry.clock_out, locale)}`
                    : ft(locale, "today.openEntry")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="eden-panel rounded-2xl p-5 sm:p-7">
          <h2 className="text-xl font-semibold text-[#f2ecdc]">{ft(locale, "today.shifts")}</h2>
          <MonthlyCalendar month={month} shifts={shifts} staff={staff} locale={locale} />
          {isManager && staff.length > 0 && (
            <form action={shiftAction} className="mt-6 grid gap-3 border-t border-[#453719]/70 pt-5 sm:grid-cols-2">
              <h3 className="text-base font-semibold text-[#f2ecdc] sm:col-span-2">{ft(locale, "today.addShift")}</h3>
              <input type="hidden" name="start_timezone_offset" value={startTimezoneOffset} />
              <input type="hidden" name="end_timezone_offset" value={endTimezoneOffset} />
              <label className="block text-sm text-[#d7cebb]">
                {ft(locale, "today.staff")}
                <select name="employee_id" required defaultValue="" className="eden-input mt-2">
                  <option value="" disabled>{ft(locale, "today.staff")}</option>
                  {staff.map((person) => <option key={person.id} value={person.id}>{person.full_name}</option>)}
                </select>
              </label>
              <label className="block text-sm text-[#d7cebb]">
                {ft(locale, "today.startsAt")}
                <input
                  name="starts_at"
                  type="datetime-local"
                  required
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    setStartTimezoneOffset(value ? new Date(value).getTimezoneOffset() : 0);
                  }}
                  className="eden-input mt-2"
                />
              </label>
              <label className="block text-sm text-[#d7cebb]">
                {ft(locale, "today.endsAt")}
                <input
                  name="ends_at"
                  type="datetime-local"
                  required
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    setEndTimezoneOffset(value ? new Date(value).getTimezoneOffset() : 0);
                  }}
                  className="eden-input mt-2"
                />
              </label>
              <label className="block text-sm text-[#d7cebb]">
                {ft(locale, "today.shiftNotes")}
                <input name="notes" maxLength={500} className="eden-input mt-2" />
              </label>
              <div className="sm:col-span-2">
                <ActionMessage state={shiftState} locale={locale} />
                <button disabled={shiftPending} className="eden-secondary-button mt-3 w-full rounded-xl px-4 py-2.5">
                  {ft(locale, "today.saveShift")}
                </button>
              </div>
            </form>
          )}
        </section>

        <div className="space-y-6">
          <section className="eden-panel rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "today.tasks")}</h2>
            {tasks.length === 0 ? (
              <p className="mt-3 text-sm text-[#b7ad98]">{ft(locale, "today.noTasks")}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <form action={setDailyTaskCompleted}>
                      <input type="hidden" name="task_id" value={task.id} />
                      <input type="hidden" name="completed" value={String(!task.completed)} />
                      <button className="flex w-full items-center gap-3 rounded-lg border border-[#453719]/60 px-3 py-2 text-left text-sm">
                        <span className={`grid size-5 place-items-center rounded border ${task.completed ? "border-[#91ad70] bg-[#91ad70] text-black" : "border-[#8f8268]"}`}>
                          {task.completed ? "✓" : ""}
                        </span>
                        <span className={task.completed ? "text-[#8f967f] line-through" : "text-[#e7dfce]"}>{task.title}</span>
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <form action={taskAction} className="mt-4 space-y-3">
              <input type="hidden" name="date" value={today} />
              <input name="title" required maxLength={160} placeholder={ft(locale, "today.taskPlaceholder")} className="eden-input" />
              <ActionMessage state={taskState} locale={locale} />
              <button disabled={taskPending} className="eden-secondary-button w-full rounded-xl px-4 py-2.5">
                {ft(locale, "today.addTask")}
              </button>
            </form>
          </section>

          <section className="eden-panel rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-[#f2ecdc]">{ft(locale, "today.note")}</h2>
            <form action={noteAction} className="mt-4 space-y-3">
              <input type="hidden" name="date" value={today} />
              <textarea name="content" maxLength={3000} rows={5} defaultValue={note} placeholder={ft(locale, "today.notePlaceholder")} className="eden-input" />
              <ActionMessage state={noteState} locale={locale} />
              <button disabled={notePending} className="eden-secondary-button w-full rounded-xl px-4 py-2.5">
                {ft(locale, "today.saveNote")}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
