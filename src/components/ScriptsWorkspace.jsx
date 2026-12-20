"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  ChevronDown,
  X,
  Copy,
  Check,
  AlertTriangle,
  Clock,
  Sparkles,
  Linkedin,
  UserCheck,
  ShieldCheck,
  Zap,
  FileSpreadsheet,
} from "lucide-react";
import TopNav from "@/components/TopNav";
import {
  OUTREACH_SCRIPTS,
  EXECUTION_SOPS,
  buildTokenMap,
  resolvePlainScript,
  getMissingTokens,
} from "@/lib/outreachScripts";
import {
  ensureHttpUrl,
  getOwnerBadgeStyle,
  getTrackBadgeStyle,
} from "@/lib/constants";

const TRACK_FILTER_OPTIONS = [
  "All Scripts",
  "Track A - Non-Tech",
  "Track B - Boutique Dev",
];

const HOOK_OR_SLOT_TOKENS = new Set([
  "Website Audit Hook 1",
  "Website Audit Hook 2",
  "Day",
  "Time UK",
]);

function RenderedScriptBody({ template, tokenMap }) {
  const parts = template.split(/(\[[^\]]+\])/g);

  return (
    <div className="whitespace-pre-wrap text-sm leading-relaxed text-white/88">
      {parts.map((part, idx) => {
        const match = part.match(/^\[([^\]]+)\]$/);
        if (!match) {
          return <span key={idx}>{part}</span>;
        }

        const tokenName = match[1];
        const mergedValue = tokenMap[tokenName];

        if (mergedValue) {
          const isEmerald = HOOK_OR_SLOT_TOKENS.has(tokenName);
          return (
            <span
              key={idx}
              title={`Merged from [${tokenName}]`}
              className={`mx-0.5 inline rounded-md border px-1.5 py-0.5 font-mono-meta text-[12.5px] ${
                isEmerald
                  ? "border-[#34d399]/35 bg-[#34d399]/12 text-[#34d399]"
                  : "border-[#38bdf8]/35 bg-[#38bdf8]/12 text-[#38bdf8]"
              }`}
            >
              {mergedValue}
            </span>
          );
        }

        return (
          <span
            key={idx}
            title={`Missing value for [${tokenName}]`}
            className="mx-0.5 inline rounded-md border border-[#f59e0b]/45 bg-[#f59e0b]/12 px-1.5 py-0.5 font-mono-meta text-[12.5px] text-[#f59e0b]"
          >
            {part}
          </span>
        );
      })}
    </div>
  );
}

export default function ScriptsWorkspace() {
  const [leads, setLeads] = useState([]);
  const [sheetTitle, setSheetTitle] = useState(null);
  const [isConfigured, setIsConfigured] = useState(true);
  const [missingEnv, setMissingEnv] = useState([]);
  const [syncState, setSyncState] = useState("loading");
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [errorBanner, setErrorBanner] = useState(null);

  // Filters & Personalizer state
  const [trackFilter, setTrackFilter] = useState("All Scripts");
  const [selectedLeadRow, setSelectedLeadRow] = useState(null);
  const [filtersHydrated, setFiltersHydrated] = useState(false);
  const [leadSearch, setLeadSearch] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Stage 5 quick-fill inputs
  const [callDay, setCallDay] = useState("Thursday");
  const [callTime, setCallTime] = useState("2:00 PM UK");

  // Copy feedback by script id
  const [copiedId, setCopiedId] = useState(null);

  const dropdownRef = useRef(null);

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
    const params = new URLSearchParams(window.location.search);
    const track = params.get("track");
    const lead = params.get("lead");
    if (track && TRACK_FILTER_OPTIONS.includes(track)) {
      setTrackFilter(track);
    }
    if (lead && !Number.isNaN(Number(lead))) {
      setSelectedLeadRow(parseInt(lead, 10));
    }
    setFiltersHydrated(true);
  }, []);

  useEffect(() => {
    if (!filtersHydrated || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (trackFilter !== "All Scripts") params.set("track", trackFilter);
    if (selectedLeadRow !== null) params.set("lead", String(selectedLeadRow));
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [filtersHydrated, trackFilter, selectedLeadRow]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectedLead = useMemo(
    () => leads.find((l) => l.rowIndex === selectedLeadRow) || null,
    [leads, selectedLeadRow]
  );

  const filteredLeadChoices = useMemo(() => {
    const q = leadSearch.trim().toLowerCase();
    if (!q) return leads.slice(0, 60);
    return leads
      .filter((l) =>
        [
          l.leadNumber,
          l.agencyName,
          l.decisionMaker,
          l.ukCity,
          l.assignedOwner,
          l.coreNiche,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 60);
  }, [leads, leadSearch]);

  const tokenMap = useMemo(
    () => buildTokenMap(selectedLead, callDay, callTime),
    [selectedLead, callDay, callTime]
  );

  const visibleScripts = useMemo(() => {
    if (trackFilter === "All Scripts") return OUTREACH_SCRIPTS;
    return OUTREACH_SCRIPTS.filter(
      (s) => s.trackFilterKey === "both" || s.trackFilterKey === trackFilter
    );
  }, [trackFilter]);

  async function handleCopyScript(script) {
    const plain = resolvePlainScript(script.template, tokenMap);
    try {
      await navigator.clipboard.writeText(plain);
      setCopiedId(script.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === script.id ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard error
    }
  }

  const leadTokenPreviewKeys = [
    "First Name",
    "Agency Name",
    "Core Niche",
    "UK City",
    "Website Audit Hook 1",
    "Website Audit Hook 2",
  ];

  const selectedLeadMissingCoreCount = selectedLead
    ? leadTokenPreviewKeys.filter((k) => !tokenMap[k]).length
    : 0;

  return (
    <div className="min-h-screen pb-16">
      <TopNav
        activeTab="scripts"
        sheetTitle={sheetTitle}
        syncState={syncState}
        lastSyncedAt={lastSyncedAt}
        isConfigured={isConfigured}
        onRefresh={fetchLeads}
      />

      <main className="mx-auto max-w-[1320px] space-y-6 px-4 pt-5 sm:px-6 lg:px-8">
        {/* 1. Page Header — ONLY .glow-box on this page */}
        <section className="glow-box rounded-2xl glass-card p-5 sm:p-6">
          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[#ff7668]">
                Sky Ignition Labs · Outreach Playbook
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                LinkedIn Outreach{" "}
                <span className="font-serif-italic font-normal text-[#ff4533]">
                  Playbook &amp; Scripts
                </span>
              </h1>
              <p className="mt-1.5 text-sm text-white/65">
                Standardized 5-Stage LinkedIn Outreach Sequences for Faizan
                &amp; Talha · Optimized for High Acceptance &amp; Call Bookings
              </p>
            </div>

            {/* Track Filter Pills */}
            <div
              role="group"
              aria-label="Filter scripts by Track"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-black/70 p-1"
            >
              {TRACK_FILTER_OPTIONS.map((option) => {
                const active = trackFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTrackFilter(option)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-[#ff4533] text-white shadow-[0_0_16px_rgba(255,69,51,0.3)]"
                        : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Connection / Error Banners */}
        {!isConfigured && (
          <div className="rounded-2xl glass-surface-solid border-[#f59e0b]/35 p-4 text-xs text-white/75">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#f59e0b]" />
              <span>
                Google Sheets is not connected yet (missing{" "}
                <code className="font-mono-meta text-[#f59e0b]">
                  {missingEnv.join(", ")}
                </code>
                ). Scripts remain ready to view &amp; copy; connect your sheet
                to enable live lead auto-merge.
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

        {/* Sticky Interactive Lead-Merge Selector Bar */}
        <section
          aria-label="Live Lead Personalizer"
          className="sticky top-[68px] z-20 rounded-2xl border border-white/12 bg-[#0a0a0d]/95 p-4 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#38bdf8]/30 bg-[#38bdf8]/12 text-[#38bdf8]">
                <UserCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  Live Lead Personalizer
                </p>
                <p className="font-mono-meta text-[11px] text-white/50">
                  Select a Google Sheet lead to inject real tokens into all 5
                  stages
                </p>
              </div>
            </div>

            {/* Searchable Lead Combobox */}
            <div className="flex flex-1 flex-wrap items-center gap-2 lg:max-w-xl lg:justify-end">
              <div ref={dropdownRef} className="relative flex-1 min-w-[260px]">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen((v) => !v)}
                  className="flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-white/12 bg-black/80 px-3.5 text-left text-xs text-white transition hover:border-white/25 focus:border-[#ff4533]/60 focus:outline-none"
                >
                  <span className="truncate">
                    {selectedLead ? (
                      <span className="flex items-center gap-2">
                        <span className="font-mono-meta text-white/50">
                          #{selectedLead.leadNumber || "—"}
                        </span>
                        <span className="font-medium text-white">
                          {selectedLead.agencyName}
                        </span>
                        {selectedLead.decisionMaker && (
                          <span className="hidden text-white/55 sm:inline">
                            · {selectedLead.decisionMaker}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-white/45">
                        {leads.length > 0
                          ? `Select a lead to personalize (${leads.length} loaded)...`
                          : "No leads loaded from Google Sheets yet"}
                      </span>
                    )}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-white/50 transition ${
                      isDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isDropdownOpen && (
                  <div className="absolute left-0 right-0 top-11 z-40 overflow-hidden rounded-xl border border-white/15 bg-[#0a0a0d] shadow-2xl">
                    <div className="border-b border-white/10 p-2">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
                        <input
                          type="text"
                          autoFocus
                          value={leadSearch}
                          onChange={(e) => setLeadSearch(e.target.value)}
                          placeholder="Filter by agency, decision-maker, city, owner..."
                          className="h-8 w-full rounded-lg border border-white/10 bg-black/80 pl-8 pr-3 text-xs text-white placeholder:text-white/35 focus:border-[#ff4533]/60 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.06]">
                      {filteredLeadChoices.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-white/50">
                          No matching leads found.
                        </div>
                      ) : (
                        filteredLeadChoices.map((lead) => {
                          const isChosen = lead.rowIndex === selectedLeadRow;
                          return (
                            <button
                              key={`${lead.rowIndex}-${lead.leadNumber}`}
                              type="button"
                              onClick={() => {
                                setSelectedLeadRow(lead.rowIndex);
                                setIsDropdownOpen(false);
                                setLeadSearch("");
                              }}
                              className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs transition ${
                                isChosen
                                  ? "bg-[#ff4533]/12 text-white"
                                  : "hover:bg-white/[0.05]"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono-meta text-[11px] text-white/45">
                                    #{lead.leadNumber || "—"}
                                  </span>
                                  <span className="truncate font-medium text-white">
                                    {lead.agencyName || "Untitled Agency"}
                                  </span>
                                </div>
                                <p className="mt-0.5 truncate text-[11px] text-white/55">
                                  {lead.decisionMaker || "No decision-maker"}{" "}
                                  {lead.ukCity ? `· ${lead.ukCity}` : ""}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                {lead.assignedOwner && (
                                  <span
                                    className={`rounded-full border px-2 py-0.5 font-mono-meta text-[10px] ${getOwnerBadgeStyle(
                                      lead.assignedOwner
                                    )}`}
                                  >
                                    {lead.assignedOwner}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {selectedLead && (
                <>
                  {ensureHttpUrl(selectedLead.linkedinUrl) && (
                    <a
                      href={ensureHttpUrl(selectedLead.linkedinUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open Decision-Maker LinkedIn"
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#38bdf8]/30 bg-[#38bdf8]/12 px-3 text-xs font-medium text-[#38bdf8] transition hover:border-[#38bdf8]/55 hover:bg-[#38bdf8]/20"
                    >
                      <Linkedin className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">LinkedIn</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedLeadRow(null)}
                    title="Clear selected lead"
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs text-white/70 transition hover:border-white/25 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Token Health Strip when a lead is selected */}
          {selectedLead && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/[0.08] pt-3">
              {leadTokenPreviewKeys.map((key) => {
                const val = tokenMap[key];
                const isHook = HOOK_OR_SLOT_TOKENS.has(key);
                return (
                  <span
                    key={key}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono-meta text-[11px] ${
                      val
                        ? isHook
                          ? "border-[#34d399]/30 bg-[#34d399]/10 text-[#34d399]"
                          : "border-[#38bdf8]/30 bg-[#38bdf8]/10 text-[#38bdf8]"
                        : "border-[#f59e0b]/40 bg-[#f59e0b]/10 text-[#f59e0b]"
                    }`}
                  >
                    <span className="opacity-70">{key}:</span>
                    <span className="max-w-[160px] truncate font-medium">
                      {val || "MISSING"}
                    </span>
                  </span>
                );
              })}

              {selectedLeadMissingCoreCount > 0 && (
                <span className="ml-auto inline-flex items-center gap-1.5 font-mono-meta text-[11px] text-[#f59e0b]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>
                    {selectedLeadMissingCoreCount} empty token
                    {selectedLeadMissingCoreCount > 1 ? "s" : ""} in sheet
                  </span>
                </span>
              )}
            </div>
          )}
        </section>

        {/* 2. The 5-Stage Script Cards (Clean Vertical Stack) */}
        <section
          aria-label="5-Stage LinkedIn Outreach Sequences"
          className="space-y-4"
        >
          {visibleScripts.map((script) => {
            const missingTokens = getMissingTokens(script.tokens, tokenMap);
            const resolvedPlain = resolvePlainScript(script.template, tokenMap);
            const charCount = resolvedPlain.length;
            const isCopied = copiedId === script.id;

            const isLeadTrackMatch =
              selectedLead &&
              script.trackFilterKey !== "both" &&
              (selectedLead.track || "").trim() === script.trackFilterKey;

            return (
              <article
                key={script.id}
                className={`rounded-2xl glass-surface-solid p-5 transition sm:p-6 ${
                  isLeadTrackMatch ? "border-[#ff4533]/40" : ""
                }`}
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-[#ff4533]/40 bg-[#ff4533]/15 px-2.5 py-0.5 font-mono-meta text-[11px] font-semibold uppercase tracking-wider text-[#ff7668]">
                        {script.stageNumber}
                      </span>

                      <span
                        className={`rounded-md border px-2.5 py-0.5 font-mono-meta text-[11px] ${
                          script.trackFilterKey === "both"
                            ? "border-white/15 bg-white/[0.05] text-white/75"
                            : getTrackBadgeStyle(script.targetTrack)
                        }`}
                      >
                        {script.targetTrack}
                      </span>

                      {isLeadTrackMatch && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#34d399]/35 bg-[#34d399]/12 px-2.5 py-0.5 font-mono-meta text-[10px] font-medium text-[#34d399]">
                          <Sparkles className="h-3 w-3" />
                          Matches Selected Lead
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-bold tracking-tight text-white">
                      {script.title}
                    </h2>

                    <div className="inline-flex items-center gap-1.5 font-mono-meta text-[11px] text-white/55">
                      <Clock className="h-3.5 w-3.5 text-[#38bdf8]" />
                      <span>{script.timing}</span>
                    </div>
                  </div>

                  {/* Right Copy Action + Warning */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {missingTokens.length > 0 && (
                      <span
                        title={`Unfilled tokens: ${missingTokens.join(", ")}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-2.5 py-1.5 font-mono-meta text-[11px] text-[#f59e0b]"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {missingTokens.length} bracket
                          {missingTokens.length > 1 ? "s" : ""} unmerged
                        </span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyScript(script)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition ${
                        isCopied
                          ? "border border-[#34d399]/40 bg-[#34d399]/15 text-[#34d399]"
                          : "btn-primary"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copied ✓</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Stage 1 Special Guidance Callout */}
                {script.isGuidanceOnly && (
                  <div className="mt-4 rounded-xl border border-[#34d399]/25 bg-[#34d399]/[0.05] p-4">
                    <p className="text-sm font-semibold text-[#34d399]">
                      {script.guidanceHeadline}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      {script.guidanceDetail}
                    </p>
                  </div>
                )}

                {/* Stage 5 Quick-Fill [Day] and [Time UK] Inputs */}
                {script.hasCallSlotInputs && (
                  <div className="mt-4 rounded-xl border border-white/10 bg-black/50 p-3.5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <label className="mb-1 block font-mono-meta text-[10px] uppercase tracking-wider text-white/55">
                          Quick-Fill [Day]
                        </label>
                        <input
                          type="text"
                          value={callDay}
                          onChange={(e) => setCallDay(e.target.value)}
                          placeholder="e.g. Thursday"
                          className="h-9 w-full rounded-lg border border-white/12 bg-[#0a0a0d] px-3 text-xs text-white focus:border-[#34d399]/60 focus:outline-none"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="mb-1 block font-mono-meta text-[10px] uppercase tracking-wider text-white/55">
                          Quick-Fill [Time UK]
                        </label>
                        <input
                          type="text"
                          value={callTime}
                          onChange={(e) => setCallTime(e.target.value)}
                          placeholder="e.g. 2:00 PM UK"
                          className="h-9 w-full rounded-lg border border-white/12 bg-[#0a0a0d] px-3 text-xs text-white focus:border-[#34d399]/60 focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {["Tomorrow", "Thursday", "Friday"].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setCallDay(d)}
                            className={`rounded-md border px-2 py-1 font-mono-meta text-[10px] transition ${
                              callDay === d
                                ? "border-[#34d399]/40 bg-[#34d399]/15 text-[#34d399]"
                                : "border-white/10 bg-white/[0.04] text-white/60 hover:text-white"
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                        {["10:30 AM UK", "2:00 PM UK", "4:00 PM UK"].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setCallTime(t)}
                            className={`rounded-md border px-2 py-1 font-mono-meta text-[10px] transition ${
                              callTime === t
                                ? "border-[#38bdf8]/40 bg-[#38bdf8]/15 text-[#38bdf8]"
                                : "border-white/10 bg-white/[0.04] text-white/60 hover:text-white"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Script Message Body */}
                <div className="mt-4 rounded-xl border border-white/[0.08] bg-black/70 p-4 sm:p-5">
                  {script.optionalNoteLabel && (
                    <p className="mb-2.5 font-mono-meta text-[10px] uppercase tracking-[0.12em] text-white/45">
                      {script.optionalNoteLabel}
                    </p>
                  )}
                  <RenderedScriptBody
                    template={script.template}
                    tokenMap={tokenMap}
                  />
                </div>

                {/* Footer Metadata */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-meta text-[11px] text-white/45">
                  <span>
                    {charCount} chars
                    {script.isGuidanceOnly && charCount > 180 && (
                      <span className="ml-2 text-[#f59e0b]">
                        (trim under 180 chars before sending)
                      </span>
                    )}
                  </span>
                  {missingTokens.length > 0 ? (
                    <span className="text-[#f59e0b]">
                      Missing: {missingTokens.map((t) => `[${t}]`).join(", ")}
                    </span>
                  ) : (
                    <span className="text-[#34d399]">
                      All tokens merged — ready to send
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        {/* 3. LinkedIn Outreach Execution Rules & SOPs (3-Column Card Grid) */}
        <section
          aria-label="LinkedIn Outreach Execution Rules and SOPs"
          className="pt-2"
        >
          <div className="mb-4 flex items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white">
                Execution Rules &amp;{" "}
                <span className="font-serif-italic font-normal text-[#ff4533]">
                  SOPs
                </span>
              </h2>
              <p className="mt-0.5 text-xs text-white/55">
                Non-negotiable standards for Faizan &amp; Talha across every
                LinkedIn touchpoint.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {EXECUTION_SOPS.map((sop) => {
              const Icon =
                sop.accent === "sky"
                  ? Sparkles
                  : sop.accent === "brand"
                  ? ShieldCheck
                  : Zap;
              const accentClass =
                sop.accent === "sky"
                  ? "text-[#38bdf8] border-[#38bdf8]/30 bg-[#38bdf8]/12"
                  : sop.accent === "brand"
                  ? "text-[#ff7668] border-[#ff4533]/35 bg-[#ff4533]/12"
                  : "text-[#34d399] border-[#34d399]/30 bg-[#34d399]/12";

              return (
                <div
                  key={sop.number}
                  className="rounded-2xl glass-surface-solid p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${accentClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono-meta text-xs text-white/35">
                      SOP {sop.number}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-sm font-semibold text-white">
                    {sop.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/65">
                    {sop.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
