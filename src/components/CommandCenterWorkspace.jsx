"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  ArrowUpRight,
  AlertTriangle,
  FileSpreadsheet,
  X,
} from "lucide-react";
import TopNav from "@/components/TopNav";
import {
  computeCommandCenterAnalytics,
  formatPct,
} from "@/lib/commandCenterMetrics";
import {
  getOwnerBadgeStyle,
  getPhaseToneStyle,
  getTrackBadgeStyle,
} from "@/lib/constants";

const OWNER_PILLS = ["Combined", "Faizan", "Talha"];

function getAcceptanceToneClass(rate, invitesSent) {
  if (!invitesSent || rate === null) return "text-white/60";
  if (rate >= 55) return "text-[#34d399]";
  if (rate >= 35) return "text-[#f59e0b]";
  return "text-[#ef4444]";
}

function getReplyToneClass(rate, dmsSent) {
  if (!dmsSent || rate === null) return "text-white/60";
  if (rate >= 20) return "text-[#34d399]";
  if (rate >= 10) return "text-[#38bdf8]";
  return "text-white/80";
}

export default function CommandCenterWorkspace() {
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [sheetTitle, setSheetTitle] = useState(null);
  const [isConfigured, setIsConfigured] = useState(true);
  const [missingEnv, setMissingEnv] = useState([]);
  const [syncState, setSyncState] = useState("loading");
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [errorBanner, setErrorBanner] = useState(null);
  const [ownerFilter, setOwnerFilter] = useState("Combined");
  const [filtersHydrated, setFiltersHydrated] = useState(false);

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

  useEffect(() => {
    if (typeof window === "undefined") return;
    const owner = new URLSearchParams(window.location.search).get("owner");
    if (owner && OWNER_PILLS.includes(owner)) {
      setOwnerFilter(owner);
    }
    setFiltersHydrated(true);
  }, []);

  useEffect(() => {
    if (!filtersHydrated || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (ownerFilter !== "Combined") params.set("owner", ownerFilter);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [filtersHydrated, ownerFilter]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const analytics = useMemo(
    () => computeCommandCenterAnalytics(leads, ownerFilter),
    [leads, ownerFilter]
  );

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "—";

  function navigateToLeads(paramsObj) {
    const params = new URLSearchParams();
    if (ownerFilter !== "Combined") {
      params.set("owner", ownerFilter);
    }
    for (const [k, v] of Object.entries(paramsObj)) {
      if (v && v !== "All") {
        params.set(k, v);
      }
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/");
  }

  const { kpis } = analytics;

  const kpiCards = [
    {
      label: "Total Qualified Leads",
      value: kpis.totalLeads.toLocaleString(),
      subtext: "Target: 500 verified UK agencies",
      valueClass: "text-white",
    },
    {
      label: "Invites Sent",
      value: kpis.invitesSent.toLocaleString(),
      subtext: "Sprint pace: 40 invites / day",
      valueClass: "text-white",
    },
    {
      label: "Connections Accepted",
      value: kpis.accepted.toLocaleString(),
      subtext: "Benchmark: 55% – 68%",
      valueClass: "text-[#38bdf8]",
    },
    {
      label: "Acceptance Rate",
      value: formatPct(kpis.acceptanceRate),
      subtext: "Accepted ÷ Invites Sent",
      valueClass: getAcceptanceToneClass(kpis.acceptanceRate, kpis.invitesSent),
      badge:
        kpis.invitesSent > 0
          ? kpis.acceptanceRate >= 55
            ? { text: "On Benchmark", cls: "text-[#34d399] border-[#34d399]/30 bg-[#34d399]/10" }
            : kpis.acceptanceRate >= 35
            ? { text: "Below Target", cls: "text-[#f59e0b] border-[#f59e0b]/30 bg-[#f59e0b]/10" }
            : { text: "Needs Audit", cls: "text-[#ef4444] border-[#ef4444]/30 bg-[#ef4444]/10" }
          : null,
    },
    {
      label: "DMs Sent",
      value: kpis.dmsSent.toLocaleString(),
      subtext: "2–4h post-connect delivery",
      valueClass: "text-white",
    },
    {
      label: "Positive Replies",
      value: kpis.positiveReplies.toLocaleString(),
      subtext: "Curious / Demo interest",
      valueClass: "text-[#34d399]",
    },
    {
      label: "Reply Rate",
      value: formatPct(kpis.replyRate),
      subtext: "Positive Replies ÷ DMs Sent",
      valueClass: getReplyToneClass(kpis.replyRate, kpis.dmsSent),
    },
    {
      label: "Calls Booked",
      value: kpis.callsBooked.toLocaleString(),
      subtext: "15-min live demo transitions",
      valueClass: "text-[#ff4533]",
    },
  ];

  return (
    <div className="min-h-screen pb-16">
      <TopNav
        activeTab="command-center"
        sheetTitle={sheetTitle}
        syncState={syncState}
        lastSyncedAt={lastSyncedAt}
        isConfigured={isConfigured}
        onRefresh={fetchLeads}
      />

      <main className="mx-auto max-w-[1520px] space-y-6 px-4 pt-5 sm:px-6 lg:px-8">
        {/* 1. Hero Header — ONLY .glow-box on this page */}
        <section className="glow-box rounded-2xl glass-card p-5 sm:p-6">
          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[#ff7668]">
                Sky Ignition Labs · Outreach Telemetry
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                LinkedIn Outreach{" "}
                <span className="font-serif-italic font-normal text-[#ff4533]">
                  Command Center
                </span>
              </h1>
              <p className="mt-1.5 text-sm text-white/65">
                Live Performance Analytics &amp; Pipeline Tracking · Synced with
                Google Sheets
              </p>
            </div>

            {/* Quick Controls: Owner Filter Pill + Refresh Sync */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter metrics by Owner"
                className="inline-flex items-center rounded-xl border border-white/10 bg-black/70 p-1"
              >
                {OWNER_PILLS.map((owner) => {
                  const active = ownerFilter === owner;
                  return (
                    <button
                      key={owner}
                      type="button"
                      onClick={() => setOwnerFilter(owner)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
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

              <button
                type="button"
                onClick={fetchLeads}
                disabled={syncState === "loading"}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 text-xs font-medium text-white transition hover:border-white/25 hover:bg-white/[0.1] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${
                    syncState === "loading" ? "animate-spin text-[#38bdf8]" : ""
                  }`}
                />
                <span>Refresh Sync</span>
                <span className="hidden border-l border-white/15 pl-2 font-mono-meta text-[11px] text-white/55 sm:inline">
                  {formattedSyncTime}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Connection / Error Banners */}
        {!isConfigured && (
          <div className="rounded-2xl glass-surface-solid border-[#f59e0b]/35 p-4 text-xs text-white/75">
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

        {/* 2. Executive KPI Overview — Clean 4x2 Bento Grid */}
        <section aria-label="Executive KPI Overview">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((card) => (
              <div
                key={card.label}
                className="rounded-2xl glass-surface-solid p-5 transition hover:border-white/18"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-white/55">
                    {card.label}
                  </span>
                  {card.badge && (
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono-meta text-[10px] ${card.badge.cls}`}
                    >
                      {card.badge.text}
                    </span>
                  )}
                </div>

                <div
                  className={`mt-3 text-3xl font-bold tracking-tight tabular-nums sm:text-[34px] ${card.valueClass}`}
                >
                  {syncState === "loading" && leads.length === 0 ? (
                    <span className="inline-block h-8 w-20 animate-pulse rounded bg-white/10" />
                  ) : (
                    card.value
                  )}
                </div>

                <p className="mt-2.5 font-mono-meta text-[11px] text-white/50">
                  {card.subtext}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Co-Founder Performance Split & Track Breakdown (2-Column Grid) */}
        <section
          aria-label="Co-Founder Performance and Track Breakdown"
          className="grid grid-cols-1 gap-5 xl:grid-cols-2"
        >
          {/* Card A — Co-Founder Performance Split */}
          <div className="overflow-hidden rounded-2xl glass-surface-solid">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-white">
                  Co-Founder Performance{" "}
                  <span className="font-serif-italic font-normal text-[#ff4533]">
                    Split
                  </span>
                </h2>
                <p className="mt-0.5 font-mono-meta text-[11px] text-white/50">
                  Click any owner row to view their pipeline
                </p>
              </div>
              <span className="font-mono-meta text-[11px] uppercase tracking-wider text-white/45">
                Live Sheet Rollup
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] font-mono-meta text-[10px] uppercase tracking-[0.1em] text-white/50">
                    <th className="py-3 pl-5 pr-2 font-medium">Owner</th>
                    <th className="px-2 py-3 text-right font-medium">Assigned</th>
                    <th className="px-2 py-3 text-right font-medium">
                      Invites Sent
                    </th>
                    <th className="px-2 py-3 text-right font-medium">Accepted</th>
                    <th className="px-2 py-3 text-right font-medium">
                      Acceptance %
                    </th>
                    <th className="px-2 py-3 text-right font-medium">DMs Sent</th>
                    <th className="px-2 py-3 text-right font-medium">
                      Pos. Replies
                    </th>
                    <th className="py-3 pl-2 pr-5 text-right font-medium">
                      Calls Booked
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-xs tabular-nums">
                  {analytics.coFounderRows.map((row) => {
                    const isHighlighted = ownerFilter === row.label;
                    return (
                      <tr
                        key={row.label}
                        onClick={() =>
                          row.label === "Faizan" || row.label === "Talha"
                            ? router.push(`/?owner=${encodeURIComponent(row.label)}`)
                            : router.push("/")
                        }
                        className={`cursor-pointer transition-colors ${
                          isHighlighted
                            ? "bg-[#ff4533]/[0.08]"
                            : "hover:bg-white/[0.03]"
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono-meta text-[11px] font-medium ${getOwnerBadgeStyle(
                              row.label
                            )}`}
                          >
                            {row.label}
                          </span>
                        </td>
                        <td className="px-2 py-3.5 text-right font-medium text-white">
                          {row.totalLeads}
                        </td>
                        <td className="px-2 py-3.5 text-right text-white/80">
                          {row.invitesSent}
                        </td>
                        <td className="px-2 py-3.5 text-right text-[#38bdf8]">
                          {row.accepted}
                        </td>
                        <td
                          className={`px-2 py-3.5 text-right font-mono-meta ${getAcceptanceToneClass(
                            row.acceptanceRate,
                            row.invitesSent
                          )}`}
                        >
                          {formatPct(row.acceptanceRate)}
                        </td>
                        <td className="px-2 py-3.5 text-right text-white/80">
                          {row.dmsSent}
                        </td>
                        <td className="px-2 py-3.5 text-right text-[#34d399]">
                          {row.positiveReplies}
                        </td>
                        <td className="py-3.5 pl-2 pr-5 text-right font-semibold text-[#ff7668]">
                          {row.callsBooked}
                        </td>
                      </tr>
                    );
                  })}
                  {/* Total Row */}
                  <tr className="bg-white/[0.025] font-semibold text-white">
                    <td className="py-3.5 pl-5 pr-2 font-mono-meta text-[11px] uppercase tracking-wider text-white/80">
                      {analytics.coFounderTotal.label}
                    </td>
                    <td className="px-2 py-3.5 text-right">
                      {analytics.coFounderTotal.totalLeads}
                    </td>
                    <td className="px-2 py-3.5 text-right">
                      {analytics.coFounderTotal.invitesSent}
                    </td>
                    <td className="px-2 py-3.5 text-right text-[#38bdf8]">
                      {analytics.coFounderTotal.accepted}
                    </td>
                    <td
                      className={`px-2 py-3.5 text-right font-mono-meta ${getAcceptanceToneClass(
                        analytics.coFounderTotal.acceptanceRate,
                        analytics.coFounderTotal.invitesSent
                      )}`}
                    >
                      {formatPct(analytics.coFounderTotal.acceptanceRate)}
                    </td>
                    <td className="px-2 py-3.5 text-right">
                      {analytics.coFounderTotal.dmsSent}
                    </td>
                    <td className="px-2 py-3.5 text-right text-[#34d399]">
                      {analytics.coFounderTotal.positiveReplies}
                    </td>
                    <td className="py-3.5 pl-2 pr-5 text-right text-[#ff4533]">
                      {analytics.coFounderTotal.callsBooked}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Card B — Track Breakdown */}
          <div className="overflow-hidden rounded-2xl glass-surface-solid">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-white">
                  Track{" "}
                  <span className="font-serif-italic font-normal text-[#ff4533]">
                    Breakdown
                  </span>
                </h2>
                <p className="mt-0.5 font-mono-meta text-[11px] text-white/50">
                  Track A vs. Track B conversion efficiency
                </p>
              </div>
              <span className="font-mono-meta text-[11px] uppercase tracking-wider text-white/45">
                {ownerFilter}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] font-mono-meta text-[10px] uppercase tracking-[0.1em] text-white/50">
                    <th className="py-3 pl-5 pr-2 font-medium">Target Track</th>
                    <th className="px-2 py-3 font-medium">Focus</th>
                    <th className="px-2 py-3 text-right font-medium">
                      Total Leads
                    </th>
                    <th className="px-2 py-3 text-right font-medium">Invites</th>
                    <th className="px-2 py-3 text-right font-medium">Replied</th>
                    <th className="px-2 py-3 text-right font-medium">Reply %</th>
                    <th className="px-2 py-3 text-right font-medium">
                      Calls Booked
                    </th>
                    <th className="py-3 pl-2 pr-5 text-right font-medium">
                      Booking %
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-xs tabular-nums">
                  {analytics.trackRows.map((row) => (
                    <tr
                      key={row.track}
                      onClick={() => navigateToLeads({ track: row.track })}
                      className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="whitespace-nowrap py-3.5 pl-5 pr-2">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono-meta text-[11px] ${getTrackBadgeStyle(
                            row.track
                          )}`}
                        >
                          {row.track}
                        </span>
                      </td>
                      <td className="max-w-[190px] px-2 py-3.5 text-[11px] text-white/60">
                        {row.focus}
                      </td>
                      <td className="px-2 py-3.5 text-right font-medium text-white">
                        {row.totalLeads}
                      </td>
                      <td className="px-2 py-3.5 text-right text-white/80">
                        {row.invitesSent}
                      </td>
                      <td className="px-2 py-3.5 text-right text-[#34d399]">
                        {row.positiveReplies}
                      </td>
                      <td className="px-2 py-3.5 text-right font-mono-meta text-white/80">
                        {formatPct(row.replyRate)}
                      </td>
                      <td className="px-2 py-3.5 text-right font-semibold text-[#ff7668]">
                        {row.callsBooked}
                      </td>
                      <td className="py-3.5 pl-2 pr-5 text-right font-mono-meta text-white/80">
                        {formatPct(row.bookingRate)}
                      </td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  <tr className="bg-white/[0.025] font-semibold text-white">
                    <td className="py-3.5 pl-5 pr-2 font-mono-meta text-[11px] uppercase tracking-wider text-white/80">
                      {analytics.trackTotal.track}
                    </td>
                    <td className="px-2 py-3.5 text-[11px] font-normal text-white/55">
                      {analytics.trackTotal.focus}
                    </td>
                    <td className="px-2 py-3.5 text-right">
                      {analytics.trackTotal.totalLeads}
                    </td>
                    <td className="px-2 py-3.5 text-right">
                      {analytics.trackTotal.invitesSent}
                    </td>
                    <td className="px-2 py-3.5 text-right text-[#34d399]">
                      {analytics.trackTotal.positiveReplies}
                    </td>
                    <td className="px-2 py-3.5 text-right font-mono-meta">
                      {formatPct(analytics.trackTotal.replyRate)}
                    </td>
                    <td className="px-2 py-3.5 text-right text-[#ff4533]">
                      {analytics.trackTotal.callsBooked}
                    </td>
                    <td className="py-3.5 pl-2 pr-5 text-right font-mono-meta">
                      {formatPct(analytics.trackTotal.bookingRate)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 4. Priority UK Regional Hubs Breakdown */}
        <section
          aria-label="Priority UK Regional Hubs Breakdown"
          className="overflow-hidden rounded-2xl glass-surface-solid"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-5 py-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-white">
                Priority UK Regional{" "}
                <span className="font-serif-italic font-normal text-[#ff4533]">
                  Hubs
                </span>
              </h2>
              <p className="mt-0.5 font-mono-meta text-[11px] text-white/50">
                Click any hub row to jump into Leads Workspace pre-filtered to
                that UK City
              </p>
            </div>
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-white/45">
              6 Core Hubs + Additional Regions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono-meta text-[10px] uppercase tracking-[0.1em] text-white/50">
                  <th className="py-3 pl-5 pr-3 font-medium">Regional Hub</th>
                  <th className="px-3 py-3 font-medium">Hub Focus</th>
                  <th className="px-3 py-3 font-medium">Total Leads</th>
                  <th className="px-3 py-3 text-right font-medium">Track A</th>
                  <th className="px-3 py-3 text-right font-medium">Track B</th>
                  <th className="px-3 py-3 text-right font-medium">
                    Invites Sent
                  </th>
                  <th className="px-3 py-3 text-right font-medium">Replied</th>
                  <th className="py-3 pl-3 pr-5 text-right font-medium">
                    Reply %
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] text-xs tabular-nums">
                {analytics.regionalHubRows.map((hub) => {
                  const barWidth = Math.round(
                    (hub.totalLeads / analytics.maxHubLeads) * 100
                  );
                  return (
                    <tr
                      key={hub.city}
                      onClick={() => navigateToLeads({ city: hub.filterValue })}
                      className="group cursor-pointer transition-colors hover:bg-white/[0.035]"
                    >
                      <td className="whitespace-nowrap py-3.5 pl-5 pr-3 font-medium text-white">
                        <span className="inline-flex items-center gap-1.5">
                          <span>{hub.city}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-white/30 transition group-hover:text-[#ff4533]" />
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-white/60">{hub.focus}</td>
                      <td className="min-w-[180px] px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="w-8 font-mono-meta font-semibold text-white">
                            {hub.totalLeads}
                          </span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-[#ff4533] transition-all duration-300"
                              style={{ width: `${hub.totalLeads > 0 ? Math.max(4, barWidth) : 0}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right text-white/75">
                        {hub.trackACount}
                      </td>
                      <td className="px-3 py-3.5 text-right text-[#34d399]">
                        {hub.trackBCount}
                      </td>
                      <td className="px-3 py-3.5 text-right text-white/80">
                        {hub.invitesSent}
                      </td>
                      <td className="px-3 py-3.5 text-right text-[#34d399]">
                        {hub.positiveReplies}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right font-mono-meta text-white/80">
                        {formatPct(hub.replyRate)}
                      </td>
                    </tr>
                  );
                })}
                {/* Total Row */}
                <tr
                  onClick={() => navigateToLeads({})}
                  className="cursor-pointer bg-white/[0.025] font-semibold text-white hover:bg-white/[0.04]"
                >
                  <td className="py-3.5 pl-5 pr-3 font-mono-meta text-[11px] uppercase tracking-wider text-white/80">
                    {analytics.regionalHubTotal.city}
                  </td>
                  <td className="px-3 py-3.5 font-normal text-white/55">
                    {analytics.regionalHubTotal.focus}
                  </td>
                  <td className="px-3 py-3.5 font-mono-meta">
                    {analytics.regionalHubTotal.totalLeads}
                  </td>
                  <td className="px-3 py-3.5 text-right">
                    {analytics.regionalHubTotal.trackACount}
                  </td>
                  <td className="px-3 py-3.5 text-right text-[#34d399]">
                    {analytics.regionalHubTotal.trackBCount}
                  </td>
                  <td className="px-3 py-3.5 text-right">
                    {analytics.regionalHubTotal.invitesSent}
                  </td>
                  <td className="px-3 py-3.5 text-right text-[#34d399]">
                    {analytics.regionalHubTotal.positiveReplies}
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right font-mono-meta">
                    {formatPct(analytics.regionalHubTotal.replyRate)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. LinkedIn Conversion Funnel (All 11 Stages) */}
        <section
          aria-label="LinkedIn Conversion Funnel"
          className="overflow-hidden rounded-2xl glass-surface-solid"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-5 py-4">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-white">
                LinkedIn Conversion{" "}
                <span className="font-serif-italic font-normal text-[#ff4533]">
                  Funnel
                </span>
              </h2>
              <p className="mt-0.5 font-mono-meta text-[11px] text-white/50">
                11-stage SOP pipeline · Click any stage to open filtered leads
              </p>
            </div>
            <span className="font-mono-meta text-[11px] uppercase tracking-wider text-white/45">
              Stage-by-Stage Telemetry
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono-meta text-[10px] uppercase tracking-[0.1em] text-white/50">
                  <th className="py-3 pl-5 pr-2 font-medium">Stage #</th>
                  <th className="px-3 py-3 font-medium">
                    LinkedIn Pipeline Stage
                  </th>
                  <th className="px-3 py-3 font-medium">Funnel Phase</th>
                  <th className="px-3 py-3 text-right font-medium">
                    Active Leads
                  </th>
                  <th className="px-3 py-3 font-medium">% of Pipeline</th>
                  <th className="px-3 py-3 text-right font-medium">
                    Cumulative In-Funnel
                  </th>
                  <th className="px-3 py-3 font-medium">
                    SOP Operational Trigger
                  </th>
                  <th className="py-3 pl-3 pr-5 text-right font-medium">
                    Turnaround Target
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] text-xs tabular-nums">
                {analytics.funnelRows.map((stage) => {
                  const tone = getPhaseToneStyle(stage.phaseTone);
                  const pctBar = Math.min(100, Math.round(stage.pctOfPipeline));

                  return (
                    <tr
                      key={stage.name}
                      onClick={() => navigateToLeads({ stage: stage.name })}
                      className="group cursor-pointer transition-colors hover:bg-white/[0.035]"
                    >
                      <td className="whitespace-nowrap py-3.5 pl-5 pr-2 font-mono-meta text-white/50">
                        {String(stage.number).padStart(2, "0")}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-medium text-white">
                        <span className="inline-flex items-center gap-1.5">
                          <span>{stage.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-white/25 transition group-hover:text-[#ff4533]" />
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-meta text-[11px] font-medium ${tone.bg} ${tone.border} ${tone.text}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
                          />
                          <span>{stage.phase}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono-meta font-semibold text-white">
                        {stage.activeLeads}
                      </td>
                      <td className="min-w-[165px] px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="w-11 font-mono-meta text-[11px] text-white/75">
                            {formatPct(stage.pctOfPipeline)}
                          </span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
                              style={{
                                width: `${
                                  stage.activeLeads > 0
                                    ? Math.max(4, pctBar)
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono-meta text-white/75">
                        {stage.rank === 10 ? "—" : stage.cumulativeInFunnel}
                      </td>
                      <td className="max-w-[260px] px-3 py-3.5 text-white/60">
                        {stage.trigger}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right font-mono-meta text-[11px] text-white/70">
                        {stage.turnaround}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
