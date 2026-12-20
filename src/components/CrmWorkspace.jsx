"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, X, FileSpreadsheet } from "lucide-react";
import TopNav from "@/components/TopNav";
import KpiStrip from "@/components/KpiStrip";
import FiltersBar from "@/components/FiltersBar";
import LeadsTable from "@/components/LeadsTable";
import LeadDetailDrawer from "@/components/LeadDetailDrawer";
import NewLeadModal from "@/components/NewLeadModal";
import {
  LINKEDIN_STAGES,
  PRIORITY_UK_HUBS,
  getTodayIso,
  isDisqualifiedStage,
  isActivePipelineStage,
  getFollowUpStatus,
  resolveCanonicalStage,
} from "@/lib/constants";

export default function CrmWorkspace() {
  const [activeTab, setActiveTab] = useState("leads");
  const [leads, setLeads] = useState([]);
  const [sheetTitle, setSheetTitle] = useState(null);
  const [isConfigured, setIsConfigured] = useState(true);
  const [missingEnv, setMissingEnv] = useState([]);
  const [syncState, setSyncState] = useState("loading"); // loading | idle | saving | error
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [errorBanner, setErrorBanner] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [ownerFilter, setOwnerFilter] = useState("All");
  const [trackFilter, setTrackFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [dueOnly, setDueOnly] = useState(false);
  const [filtersHydrated, setFiltersHydrated] = useState(false);

  // Drawer & Modal
  const [selectedRowIndex, setSelectedRowIndex] = useState(null);
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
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

  // Hydrate filters from URL on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const owner = params.get("owner");
    const city = params.get("city");
    const stage = params.get("stage");
    const track = params.get("track");
    const due = params.get("due");

    if (q) setSearchQuery(q);
    if (owner) setOwnerFilter(owner);
    if (city) setCityFilter(city);
    if (stage) setStageFilter(stage);
    if (track) setTrackFilter(track);
    if (due === "1" || due === "true") setDueOnly(true);
    setFiltersHydrated(true);
  }, []);

  // Persist active filters to URL so refreshes keep state consistent
  useEffect(() => {
    if (!filtersHydrated || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (ownerFilter !== "All") params.set("owner", ownerFilter);
    if (trackFilter !== "All") params.set("track", trackFilter);
    if (cityFilter !== "All") params.set("city", cityFilter);
    if (stageFilter !== "All") params.set("stage", stageFilter);
    if (dueOnly) params.set("due", "1");

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [
    filtersHydrated,
    searchQuery,
    ownerFilter,
    trackFilter,
    cityFilter,
    stageFilter,
    dueOnly,
  ]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.rowIndex === selectedRowIndex) || null,
    [leads, selectedRowIndex]
  );

  // Dynamic city & stage options
  const availableCities = useMemo(() => {
    const set = new Set();
    leads.forEach((l) => {
      const c = (l.ukCity || "").trim();
      if (c) set.add(c);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leads]);

  const availableStages = useMemo(() => {
    const set = new Set(LINKEDIN_STAGES);
    leads.forEach((l) => {
      const s = (l.linkedinStage || "").trim();
      if (s) set.add(s);
    });
    return Array.from(set);
  }, [leads]);

  // KPI Metrics (computed across all leads in sheet)
  const metrics = useMemo(() => {
    let faizanCount = 0;
    let talhaCount = 0;
    let trackACount = 0;
    let trackBCount = 0;
    let inviteSentCount = 0;
    let activePipelineCount = 0;
    let repliedOrBookedCount = 0;
    let dueTodayCount = 0;
    let overdueCount = 0;
    let disqualifiedCount = 0;

    for (const lead of leads) {
      const owner = (lead.assignedOwner || "").trim().toLowerCase();
      if (owner === "faizan") faizanCount++;
      else if (owner === "talha") talhaCount++;

      const track = (lead.track || "").toLowerCase();
      if (track.includes("track a")) trackACount++;
      else if (track.includes("track b")) trackBCount++;

      const stage = (lead.linkedinStage || "").toLowerCase();
      if (isDisqualifiedStage(stage)) {
        disqualifiedCount++;
      } else if (isActivePipelineStage(stage)) {
        activePipelineCount++;
      }

      if (stage.includes("invite sent")) {
        inviteSentCount++;
      }
      if (
        stage.includes("replied") ||
        stage.includes("call booked") ||
        stage.includes("proposal") ||
        stage.includes("closed won")
      ) {
        repliedOrBookedCount++;
      }

      const followStatus = getFollowUpStatus(
        lead.nextFollowUpDate,
        lead.linkedinStage
      );
      if (followStatus === "today") dueTodayCount++;
      else if (followStatus === "overdue") overdueCount++;
    }

    return {
      total: leads.length,
      faizanCount,
      talhaCount,
      trackACount,
      trackBCount,
      inviteSentCount,
      activePipelineCount,
      repliedOrBookedCount,
      dueTodayCount,
      overdueCount,
      disqualifiedCount,
    };
  }, [leads]);

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (ownerFilter !== "All") {
        if (
          (lead.assignedOwner || "").trim().toLowerCase() !==
          ownerFilter.toLowerCase()
        ) {
          return false;
        }
      }

      if (trackFilter !== "All") {
        if ((lead.track || "").trim() !== trackFilter) return false;
      }

      if (cityFilter !== "All") {
        const leadCity = (lead.ukCity || "").trim().toLowerCase();
        if (cityFilter === "__other__") {
          const isPriority = PRIORITY_UK_HUBS.some((h) =>
            leadCity.includes(h.city.toLowerCase())
          );
          if (isPriority) return false;
        } else if (
          leadCity !== cityFilter.toLowerCase() &&
          !leadCity.includes(cityFilter.toLowerCase())
        ) {
          return false;
        }
      }

      if (stageFilter !== "All") {
        const leadCanonical = resolveCanonicalStage(lead.linkedinStage).name;
        const filterCanonical = resolveCanonicalStage(stageFilter).name;
        const rawLeadStage = (lead.linkedinStage || "Not Started").trim();
        if (rawLeadStage !== stageFilter && leadCanonical !== filterCanonical) {
          return false;
        }
      }

      if (dueOnly) {
        const status = getFollowUpStatus(
          lead.nextFollowUpDate,
          lead.linkedinStage
        );
        if (status !== "today" && status !== "overdue") return false;
      }

      if (q) {
        const haystack = [
          lead.leadNumber,
          lead.agencyName,
          lead.decisionMaker,
          lead.ukCity,
          lead.coreNiche,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [leads, searchQuery, ownerFilter, trackFilter, cityFilter, stageFilter, dueOnly]);

  const nextLeadNumberHint = useMemo(() => {
    let maxNum = 0;
    for (const l of leads) {
      const n = parseInt(String(l.leadNumber || "").replace(/[^\d]/g, ""), 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
    return maxNum + 1;
  }, [leads]);

  // Two-Way Sync: Update Lead (with optimistic UI + rollback)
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

  // Two-Way Sync: Append New Lead (with optimistic UI + rollback)
  async function handleCreateLead(newLeadPayload) {
    const previousLeads = leads;
    const tempRowIndex = -Date.now();
    const optimisticLead = {
      ...newLeadPayload,
      rowIndex: tempRowIndex,
      leadNumber: newLeadPayload.leadNumber || String(nextLeadNumberHint),
    };

    setSyncState("saving");
    setLeads((prev) => [optimisticLead, ...prev]);

    try {
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead: newLeadPayload }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to add lead to Google Sheets.");
      }

      setLeads((prev) =>
        prev.map((item) => (item.rowIndex === tempRowIndex ? data.lead : item))
      );
      setLastSyncedAt(data.syncedAt || new Date().toISOString());
      setSyncState("idle");
      setIsNewLeadOpen(false);
      showToast(
        "success",
        `Added ${data.lead.agencyName} (Lead #${data.lead.leadNumber}) to Google Sheets`
      );
    } catch (err) {
      setLeads(previousLeads);
      setSyncState("error");
      showToast("error", err.message || "Failed to add lead — rolled back.");
    }
  }

  function handleResetFilters() {
    setSearchQuery("");
    setOwnerFilter("All");
    setTrackFilter("All");
    setCityFilter("All");
    setStageFilter("All");
    setDueOnly(false);
  }

  return (
    <div className="min-h-screen pb-16">
      <TopNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        sheetTitle={sheetTitle}
        syncState={syncState}
        lastSyncedAt={lastSyncedAt}
        isConfigured={isConfigured}
        onRefresh={fetchLeads}
        onOpenNewLead={() => setIsNewLeadOpen(true)}
      />

      <main className="mx-auto max-w-[1520px] space-y-5 px-4 pt-6 sm:px-6 lg:px-8">
        {/* Clean, minimal title bar */}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-white">
            UK Agency{" "}
            <span className="font-serif-italic font-normal text-[#ff4533]">
              Pipeline
            </span>
          </h1>
          <span className="font-mono-meta text-xs text-white/40">
            Click any agency to inspect hooks &amp; update stage
          </span>
        </div>

        {/* Google Sheets Setup Banner (when credentials aren't configured yet) */}
        {!isConfigured && (
          <div className="glow-box rounded-2xl glass-card border-[#f59e0b]/35 p-5">
            <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl border border-[#f59e0b]/35 bg-[#f59e0b]/15 p-2 text-[#f59e0b]">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Connect Your Google Sheet to Go Live
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/70">
                    Your private CRM gate is active, but Google Sheets credentials
                    are not yet set in{" "}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono-meta text-white">
                      .env.local
                    </code>
                    . Add{" "}
                    <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono-meta text-[#f59e0b]">
                      {missingEnv.join(", ")}
                    </code>{" "}
                    and share your Google Sheet with the service account email as{" "}
                    <strong className="text-white">Editor</strong>, then restart
                    the server.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={fetchLeads}
                className="shrink-0 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.12]"
              >
                Retry Connection
              </button>
            </div>
          </div>
        )}

        {/* Sync Error Banner */}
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

        {/* KPI Strip */}
        <KpiStrip
          metrics={metrics}
          dueOnlyActive={dueOnly}
          onToggleDueOnly={() => setDueOnly((v) => !v)}
        />

        {/* Filters & Search */}
        <FiltersBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          ownerFilter={ownerFilter}
          onOwnerChange={setOwnerFilter}
          trackFilter={trackFilter}
          onTrackChange={setTrackFilter}
          cityFilter={cityFilter}
          onCityChange={setCityFilter}
          stageFilter={stageFilter}
          onStageChange={setStageFilter}
          dueOnly={dueOnly}
          onDueOnlyChange={setDueOnly}
          availableCities={availableCities}
          availableStages={availableStages}
          filteredCount={filteredLeads.length}
          totalCount={leads.length}
          onResetFilters={handleResetFilters}
        />

        {/* Leads Table */}
        <LeadsTable
          leads={filteredLeads}
          isLoading={syncState === "loading" && leads.length === 0}
          selectedRowIndex={selectedRowIndex}
          availableStages={availableStages}
          onSelectLead={(lead) => setSelectedRowIndex(lead.rowIndex)}
          onStageChange={(rowIndex, nextStage) =>
            handleUpdateLead(rowIndex, {
              linkedinStage: nextStage,
              lastTouchDate: getTodayIso(),
            })
          }
        />
      </main>

      {/* Slide-Over Detail Drawer */}
      <LeadDetailDrawer
        lead={selectedLead}
        leadPosition={
          selectedLead
            ? filteredLeads.findIndex((l) => l.rowIndex === selectedLead.rowIndex) + 1
            : 0
        }
        totalFiltered={filteredLeads.length}
        hasPrev={
          selectedLead
            ? filteredLeads.findIndex((l) => l.rowIndex === selectedLead.rowIndex) > 0
            : false
        }
        hasNext={
          selectedLead
            ? (() => {
                const idx = filteredLeads.findIndex(
                  (l) => l.rowIndex === selectedLead.rowIndex
                );
                return idx >= 0 && idx < filteredLeads.length - 1;
              })()
            : false
        }
        onPrev={() => {
          if (!selectedLead) return;
          const idx = filteredLeads.findIndex(
            (l) => l.rowIndex === selectedLead.rowIndex
          );
          if (idx > 0) setSelectedRowIndex(filteredLeads[idx - 1].rowIndex);
        }}
        onNext={() => {
          if (!selectedLead) return;
          const idx = filteredLeads.findIndex(
            (l) => l.rowIndex === selectedLead.rowIndex
          );
          if (idx >= 0 && idx < filteredLeads.length - 1) {
            setSelectedRowIndex(filteredLeads[idx + 1].rowIndex);
          }
        }}
        availableStages={availableStages}
        isSaving={syncState === "saving"}
        onClose={() => setSelectedRowIndex(null)}
        onSave={handleUpdateLead}
      />

      {/* Add New Lead Modal */}
      <NewLeadModal
        isOpen={isNewLeadOpen}
        isSubmitting={syncState === "saving"}
        nextLeadNumberHint={nextLeadNumberHint}
        onClose={() => setIsNewLeadOpen(false)}
        onSubmit={handleCreateLead}
      />

      {/* Floating Toast Notification */}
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
