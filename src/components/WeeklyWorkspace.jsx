"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  AlertTriangle,
  FileSpreadsheet,
  X,
  CheckCircle2,
} from "lucide-react";
import TopNav from "@/components/TopNav";
import LeadDetailDrawer from "@/components/LeadDetailDrawer";
import {
  LINKEDIN_STAGES,
  getStageStyle,
  getTodayIso,
  normalizeDateToIso,
  resolveCanonicalStage,
} from "@/lib/constants";

const OWNER_OPTIONS = ["All", "Faizan", "Talha"];
const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getMondayOfWeek(offsetWeeks = 0) {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diffToMonday + offsetWeeks * 7
  );
  return monday;
}

function buildWeekDays(weekOffset) {
  const monday = getMondayOfWeek(weekOffset);
  const todayIso = getTodayIso();
  const days = [];

  for (let i = 0; i < 7; i++) {
    const d = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + i
    );
    const iso = toIsoDate(d);
    days.push({
      iso,
      weekday: WEEKDAY_LABELS[i],
      dayNumber: d.getDate(),
      monthShort: d.toLocaleDateString("en-GB", { month: "short" }),
      isToday: iso === todayIso,
      isPast: iso < todayIso,
      isWeekend: i >= 5,
    });
  }
  return days;
}

function formatWeekRange(days) {
  if (!days.length) return "";
  const first = days[0];
  const last = days[days.length - 1];
  const year = last.iso.slice(0, 4);
  if (first.monthShort === last.monthShort) {
    return `${first.monthShort} ${first.dayNumber} – ${last.dayNumber}, ${year}`;
  }
  return `${first.monthShort} ${first.dayNumber} – ${last.monthShort} ${last.dayNumber}, ${year}`;
}

export default function WeeklyWorkspace() {
  const [leads, setLeads] = useState([]);
  const [sheetTitle, setSheetTitle] = useState(null);
  const [isConfigured, setIsConfigured] = useState(true);
  const [missingEnv, setMissingEnv] = useState([]);
  const [syncState, setSyncState] = useState("loading");
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [errorBanner, setErrorBanner] = useState(null);

  const [ownerFilter, setOwnerFilter] = useState("All");
  const [weekOffset, setWeekOffset] = useState(0);
  const [filtersHydrated, setFiltersHydrated] = useState(false);
  const [selectedRowIndex, setSelectedRowIndex] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchLeads = useCallback(async () => {
    setSyncState("loading");
    setErrorBanner(null);
    try {
      const res = await fetch("/api/sheets", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to load Google Sheet.");
      }

      if (data.configured === false) {
        setIsConfigured(false);
        setMissingEnv(data.missing || []);
        setLeads([]);
        setSheetTitle(null);
        setSyncState("idle");
        return;
      }

      setIsConfigured(true);
      setMissingEnv([]);
      setLeads(Array.isArray(data.leads) ? data.leads : []);
      setSheetTitle(data.sheetTitle || null);
      setLastSyncedAt(data.syncedAt || new Date().toISOString());
      setSyncState("idle");
    } catch (err) {
      setSyncState("error");
      setErrorBanner(err.message || "Unable to sync with Google Sheets.");
    }
  }, []);

  // Hydrate owner & week from URL on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const owner = params.get("owner");
    const week = params.get("week");

    if (owner && OWNER_OPTIONS.includes(owner)) {
      setOwnerFilter(owner);
    }
    if (week !== null && !Number.isNaN(Number(week))) {
      setWeekOffset(parseInt(week, 10));
    }
    setFiltersHydrated(true);
  }, []);

  // Persist owner & week to URL
  useEffect(() => {
    if (!filtersHydrated || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (ownerFilter !== "All") params.set("owner", ownerFilter);
    if (weekOffset !== 0) params.set("week", String(weekOffset));

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [filtersHydrated, ownerFilter, weekOffset]);

  useEffect(() => {
    fetchLeads();
    const handleFocus = () => fetchLeads();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchLeads]);

  const weekDays = useMemo(() => buildWeekDays(weekOffset), [weekOffset]);
  const weekRangeLabel = useMemo(() => formatWeekRange(weekDays), [weekDays]);

  const scopedLeads = useMemo(() => {
    if (ownerFilter === "All") return leads;
    return leads.filter(
      (l) =>
        (l.assignedOwner || "").trim().toLowerCase() ===
        ownerFilter.toLowerCase()
    );
  }, [leads, ownerFilter]);

  // Group events into the 7 calendar days
  const calendarData = useMemo(() => {
    const weekSet = new Set(weekDays.map((d) => d.iso));
    const byDay = new Map();
    for (const d of weekDays) {
      byDay.set(d.iso, []);
    }

    let touchesLogged = 0;
    let followUpsScheduled = 0;
    let engagedThisWeek = 0;
    let callsBookedThisWeek = 0;

    for (const lead of scopedLeads) {
      const touchIso = normalizeDateToIso(lead.lastTouchDate);
      const followIso = normalizeDateToIso(lead.nextFollowUpDate);
      const { rank } = resolveCanonicalStage(lead.linkedinStage);

      const touchedThisWeek = Boolean(touchIso && weekSet.has(touchIso));
      const followThisWeek = Boolean(followIso && weekSet.has(followIso));

      if (touchedThisWeek) {
        touchesLogged++;
        if (rank >= 7 && rank <= 9) engagedThisWeek++;
      }
      if (followThisWeek) {
        followUpsScheduled++;
      }
      if ((touchedThisWeek || followThisWeek) && (rank === 8 || rank === 9)) {
        callsBookedThisWeek++;
      }

      if (touchedThisWeek && followThisWeek && touchIso === followIso) {
        byDay.get(touchIso).push({
          lead,
          kind: "both",
        });
      } else {
        if (touchedThisWeek) {
          byDay.get(touchIso).push({
            lead,
            kind: "touch",
          });
        }
        if (followThisWeek) {
          byDay.get(followIso).push({
            lead,
            kind: "followup",
          });
        }
      }
    }

    return {
      byDay,
      summary: {
        touchesLogged,
        followUpsScheduled,
        engagedThisWeek,
        callsBookedThisWeek,
      },
    };
  }, [scopedLeads, weekDays]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.rowIndex === selectedRowIndex) || null,
    [leads, selectedRowIndex]
  );

  const availableStages = useMemo(() => {
    const set = new Set(LINKEDIN_STAGES);
    leads.forEach((l) => {
      const s = (l.linkedinStage || "").trim();
      if (s) set.add(s);
    });
    return Array.from(set);
  }, [leads]);

  async function handleUpdateLead(rowIndex, updates) {
    const previousLeads = leads;
    setSyncState("saving");
    setLeads((prev) =>
      prev.map((item) =>
        item.rowIndex === rowIndex ? { ...item, ...updates } : item
      )
    );

    try {
      const res = await fetch("/api/sheets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rowIndex, updates }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to update lead in Google Sheets.");
      }

      setLeads((prev) =>
        prev.map((item) => (item.rowIndex === rowIndex ? data.lead : item))
      );
      setLastSyncedAt(data.syncedAt || new Date().toISOString());
      setSyncState("idle");
      showToast("success", `Synced row #${rowIndex} to Google Sheets`);
    } catch (err) {
      setLeads(previousLeads);
      setSyncState("error");
      showToast("error", err.message || "Update failed — rolled back.");
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <TopNav
        activeTab="weekly"
        sheetTitle={sheetTitle}
        syncState={syncState}
        lastSyncedAt={lastSyncedAt}
        isConfigured={isConfigured}
        onRefresh={fetchLeads}
      />

      <main className="mx-auto max-w-[1520px] space-y-5 px-4 pt-5 sm:px-6 lg:px-8">
        {/* Hero Header (sole .glow-box on this page) */}
        <section className="glow-box rounded-2xl glass-card p-5 sm:p-6">
          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[#ff7668]">
                Sky Ignition Labs · Sprint Calendar
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Weekly{" "}
                <span className="font-serif-italic font-normal text-[#ff4533]">
                  Outreach Reports
                </span>
              </h1>
              <p className="mt-1 text-sm text-white/60">
                Day-by-day calendar of touches logged &amp; follow-ups scheduled
                across Faizan &amp; Talha.
              </p>
            </div>

            {/* Controls: Owner Pills (All / Faizan / Talha) + Week Navigator */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter weekly report by Owner"
                className="inline-flex h-10 items-center rounded-xl border border-white/10 bg-black/70 p-1"
              >
                {OWNER_OPTIONS.map((owner) => {
                  const active = ownerFilter === owner;
                  return (
                    <button
                      key={owner}
                      type="button"
                      onClick={() => setOwnerFilter(owner)}
                      className={`h-full rounded-lg px-3.5 text-xs font-medium transition ${
                        active
                          ? "bg-[#ff4533] text-white shadow-[0_0_16px_rgba(255,69,51,0.3)]"
                          : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {owner}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex h-10 items-center rounded-xl border border-white/10 bg-black/70 p-1">
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w - 1)}
                  title="Previous Week"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/65 transition hover:bg-white/[0.07] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset(0)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 font-mono-meta text-xs transition ${
                    weekOffset === 0
                      ? "bg-white/[0.08] text-white"
                      : "text-white/70 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <CalendarDays className="h-3.5 w-3.5 text-[#ff4533]" />
                  <span>{weekRangeLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w + 1)}
                  title="Next Week"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/65 transition hover:bg-white/[0.07] hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Connection / Error Banners */}
        {!isConfigured && (
          <div className="rounded-xl border border-[#f59e0b]/35 bg-[#0a0a0d] p-4 text-xs text-white/75">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#f59e0b]" />
              <span>
                Google Sheets is not connected yet. Missing:{" "}
                <code className="font-mono-meta text-[#f59e0b]">
                  {missingEnv.join(", ")}
                </code>
                .
              </span>
            </div>
          </div>
        )}

        {errorBanner && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ef4444]/35 bg-[#ef4444]/10 px-4 py-3 text-xs text-[#fca5a5]">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-[#ef4444]" />
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="rounded p-1 text-white/60 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Weekly Summary Strip */}
        <section
          aria-label="Weekly Summary Metrics"
          className="rounded-xl border border-white/[0.09] bg-[#0a0a0d]"
        >
          <div className="grid grid-cols-2 divide-y divide-white/[0.07] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="px-5 py-3.5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
                Touches Logged
              </p>
              <p className="mt-1 text-2xl font-semibold text-white tabular-nums">
                {calendarData.summary.touchesLogged}
              </p>
            </div>
            <div className="px-5 py-3.5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
                Follow-Ups Scheduled
              </p>
              <p className="mt-1 text-2xl font-semibold text-[#f59e0b] tabular-nums">
                {calendarData.summary.followUpsScheduled}
              </p>
            </div>
            <div className="px-5 py-3.5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
                Engaged / Replied
              </p>
              <p className="mt-1 text-2xl font-semibold text-[#34d399] tabular-nums">
                {calendarData.summary.engagedThisWeek}
              </p>
            </div>
            <div className="px-5 py-3.5">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
                Calls Booked
              </p>
              <p className="mt-1 text-2xl font-semibold text-[#ff4533] tabular-nums">
                {calendarData.summary.callsBookedThisWeek}
              </p>
            </div>
          </div>
        </section>

        {/* 7-Day Calendar Grid (Mon - Sun) */}
        <section aria-label="Weekly Calendar View" className="overflow-x-auto">
          <div className="grid min-w-[1050px] grid-cols-7 overflow-hidden rounded-xl border border-white/[0.09] bg-[#0a0a0d] divide-x divide-white/[0.07]">
            {weekDays.map((day) => {
              const items = calendarData.byDay.get(day.iso) || [];
              return (
                <div
                  key={day.iso}
                  className={`flex min-h-[420px] flex-col ${
                    day.isToday
                      ? "bg-[#ff4533]/[0.035]"
                      : day.isWeekend
                      ? "bg-white/[0.01]"
                      : ""
                  }`}
                >
                  {/* Day Header */}
                  <div
                    className={`flex items-center justify-between border-b px-3.5 py-3 ${
                      day.isToday
                        ? "border-[#ff4533]/40 bg-[#ff4533]/[0.08]"
                        : "border-white/[0.07] bg-white/[0.015]"
                    }`}
                  >
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`font-mono-meta text-[11px] uppercase tracking-wider ${
                          day.isToday ? "text-[#ff7668]" : "text-white/45"
                        }`}
                      >
                        {day.weekday}
                      </span>
                      <span
                        className={`text-base font-semibold tabular-nums ${
                          day.isToday ? "text-white" : "text-white/85"
                        }`}
                      >
                        {day.dayNumber}
                      </span>
                    </div>

                    {day.isToday ? (
                      <span className="rounded-full bg-[#ff4533] px-2 py-0.5 font-mono-meta text-[10px] font-semibold text-white">
                        Today
                      </span>
                    ) : items.length > 0 ? (
                      <span className="font-mono-meta text-[11px] text-white/45">
                        {items.length}
                      </span>
                    ) : null}
                  </div>

                  {/* Day Events */}
                  <div className="flex-1 space-y-2 p-2.5">
                    {items.length === 0 ? (
                      <div className="flex h-full min-h-[120px] items-center justify-center text-center">
                        <span className="font-mono-meta text-[11px] text-white/20">
                          No activity
                        </span>
                      </div>
                    ) : (
                      items.map(({ lead, kind }, idx) => {
                        const stageStyle = getStageStyle(lead.linkedinStage);
                        const ownerLower = (lead.assignedOwner || "")
                          .trim()
                          .toLowerCase();
                        const isOverdue =
                          kind === "followup" && day.isPast;

                        return (
                          <button
                            key={`${day.iso}-${lead.rowIndex}-${kind}-${idx}`}
                            type="button"
                            onClick={() => setSelectedRowIndex(lead.rowIndex)}
                            className="w-full rounded-lg border border-white/[0.08] bg-black/75 p-2.5 text-left transition hover:border-white/25 hover:bg-white/[0.04]"
                          >
                            {/* Type Tag + Owner Dot */}
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`font-mono-meta text-[10px] uppercase tracking-wider ${
                                  isOverdue
                                    ? "text-[#ef4444]"
                                    : kind === "followup"
                                    ? "text-[#f59e0b]"
                                    : kind === "both"
                                    ? "text-[#38bdf8]"
                                    : "text-[#34d399]"
                                }`}
                              >
                                {isOverdue
                                  ? "Overdue"
                                  : kind === "followup"
                                  ? "Follow-Up"
                                  : kind === "both"
                                  ? "Touch + Due"
                                  : "Touched"}
                              </span>

                              <span className="inline-flex items-center gap-1 font-mono-meta text-[10px] text-white/55">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    ownerLower === "faizan"
                                      ? "bg-[#ff4533]"
                                      : ownerLower === "talha"
                                      ? "bg-[#38bdf8]"
                                      : "bg-white/30"
                                  }`}
                                />
                                {lead.assignedOwner || "—"}
                              </span>
                            </div>

                            {/* Agency Name */}
                            <p className="mt-1.5 truncate text-[13px] font-semibold text-white">
                              {lead.agencyName || "Untitled Agency"}
                            </p>

                            {/* Stage Pill */}
                            <div className="mt-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-meta text-[10px] ${stageStyle.bg} ${stageStyle.border} ${stageStyle.text}`}
                              >
                                <span
                                  className={`h-1 w-1 rounded-full ${stageStyle.dot}`}
                                />
                                <span className="truncate max-w-[115px]">
                                  {lead.linkedinStage || "Not Started"}
                                </span>
                              </span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Slide-Over Detail Drawer */}
      <LeadDetailDrawer
        lead={selectedLead}
        leadPosition={0}
        totalFiltered={0}
        hasPrev={false}
        hasNext={false}
        availableStages={availableStages}
        isSaving={syncState === "saving"}
        onClose={() => setSelectedRowIndex(null)}
        onSave={handleUpdateLead}
      />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-xl ${
            toast.type === "error"
              ? "border-[#ef4444]/40 bg-[#1a0a0c]/95 text-[#fca5a5]"
              : "border-[#34d399]/35 bg-[#091410]/95 text-[#34d399]"
          }`}
        >
          {toast.type === "error" ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#ef4444]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34d399]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
