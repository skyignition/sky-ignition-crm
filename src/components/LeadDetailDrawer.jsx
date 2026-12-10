"use client";

import { useEffect, useState } from "react";
import {
  X,
  Globe,
  Linkedin,
  Copy,
  Check,
  Save,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  OWNERS,
  TRACKS,
  LINKEDIN_STAGES,
  ensureHttpUrl,
  getStageStyle,
  getTodayIso,
  addDaysIso,
  normalizeDateToIso,
} from "@/lib/constants";

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);
  if (!text) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Copy ${label}`}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono-meta text-[11px] text-white/45 transition hover:bg-white/[0.06] hover:text-white"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-[#34d399]" />
          <span className="text-[#34d399]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

export default function LeadDetailDrawer({
  lead,
  leadPosition,
  totalFiltered,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  availableStages,
  isSaving,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(null);
  const [showProfileEditor, setShowProfileEditor] = useState(false);

  useEffect(() => {
    if (!lead) {
      setForm(null);
      return;
    }
    setForm({
      ...lead,
      lastTouchDate:
        normalizeDateToIso(lead.lastTouchDate) || lead.lastTouchDate || "",
      nextFollowUpDate:
        normalizeDateToIso(lead.nextFollowUpDate) || lead.nextFollowUpDate || "",
    });
    setShowProfileEditor(false);
  }, [lead]);

  useEffect(() => {
    if (!lead) return;
    function handleKey(e) {
      if (e.key === "Escape") onClose();
      if (e.altKey && e.key === "ArrowUp" && hasPrev) {
        e.preventDefault();
        onPrev?.();
      }
      if (e.altKey && e.key === "ArrowDown" && hasNext) {
        e.preventDefault();
        onNext?.();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lead, onClose, hasPrev, hasNext, onPrev, onNext]);

  if (!lead || !form) return null;

  const stageOptions = Array.from(
    new Set([
      ...LINKEDIN_STAGES,
      ...(availableStages || []),
      ...(form.linkedinStage ? [form.linkedinStage] : []),
    ])
  ).filter(Boolean);

  const stageStyle = getStageStyle(form.linkedinStage);
  const websiteHref = ensureHttpUrl(form.websiteUrl);
  const linkedinHref = ensureHttpUrl(form.linkedinUrl);

  const trackedKeys = [
    "assignedOwner",
    "agencyName",
    "websiteUrl",
    "ukCity",
    "estHeadcount",
    "track",
    "coreNiche",
    "decisionMaker",
    "linkedinUrl",
    "auditHook1",
    "auditHook2",
    "growthSignal",
    "pitchAngle",
    "linkedinStage",
    "lastTouchDate",
    "nextFollowUpDate",
    "notes",
  ];

  const isDirty = trackedKeys.some((key) => {
    const orig =
      key === "lastTouchDate" || key === "nextFollowUpDate"
        ? normalizeDateToIso(lead[key]) || lead[key] || ""
        : lead[key] || "";
    return (form[key] || "") !== orig;
  });

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isDirty || isSaving) return;

    const updates = {};
    for (const key of trackedKeys) {
      const orig =
        key === "lastTouchDate" || key === "nextFollowUpDate"
          ? normalizeDateToIso(lead[key]) || lead[key] || ""
          : lead[key] || "";
      if ((form[key] || "") !== orig) {
        updates[key] = form[key] || "";
      }
    }

    if (Object.keys(updates).length > 0) {
      await onSave(lead.rowIndex, updates);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Lead details for ${lead.agencyName}`}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
      />

      {/* Crisp Editorial Slide-Over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[700px] flex-col border-l border-white/[0.1] bg-[#08080a] shadow-2xl">
        {/* Top Utility Bar: Lead # + Prev/Next + Close */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-3">
          <div className="flex items-center gap-3">
            <span className="font-mono-meta text-xs text-white/55">
              Lead #{lead.leadNumber || "—"}
            </span>
            {leadPosition > 0 && (
              <span className="font-mono-meta text-xs text-white/35">
                {leadPosition} of {totalFiltered}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              title="Previous lead (Alt+Up)"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.09] text-white/65 transition hover:border-white/25 hover:text-white disabled:opacity-25"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              title="Next lead (Alt+Down)"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/[0.09] text-white/65 transition hover:border-white/25 hover:text-white disabled:opacity-25"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="mx-1 h-4 w-px bg-white/10" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-white/55 transition hover:bg-white/[0.08] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Prominent Identity Header */}
        <div className="border-b border-white/[0.08] px-6 py-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-white">
                {form.agencyName || "Untitled Agency"}
              </h2>
              <p className="mt-1 text-[15px] font-medium text-white/85">
                {form.decisionMaker || "No decision-maker listed"}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-white/50">
                <span>{form.ukCity || "UK"}</span>
                {form.estHeadcount && (
                  <>
                    <span className="text-white/20">·</span>
                    <span>{form.estHeadcount} staff</span>
                  </>
                )}
                {form.coreNiche && (
                  <>
                    <span className="text-white/20">·</span>
                    <span>{form.coreNiche}</span>
                  </>
                )}
                <span className="text-white/20">·</span>
                <span className="text-white/70">
                  {form.assignedOwner || "Unassigned"}
                </span>
                {form.track && (
                  <>
                    <span className="text-white/20">·</span>
                    <span className="font-mono-meta text-xs text-white/60">
                      {form.track}
                    </span>
                  </>
                )}
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 font-mono-meta text-xs font-medium ${stageStyle.bg} ${stageStyle.border} ${stageStyle.text}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${stageStyle.dot}`} />
              {form.linkedinStage || "Not Started"}
            </span>
          </div>

          {/* Direct Action Links */}
          {(websiteHref || linkedinHref) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {linkedinHref && (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#38bdf8]/35 bg-[#38bdf8]/12 px-3 text-xs font-medium text-[#38bdf8] transition hover:bg-[#38bdf8]/20"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  <span>Open LinkedIn</span>
                </a>
              )}
              {websiteHref && (
                <a
                  href={websiteHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 text-xs font-medium text-white/85 transition hover:bg-white/[0.09]"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Visit Website</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            {/* Outreach Intelligence (Clean, High-Legibility Editorial Blocks) */}
            <section className="space-y-4">
              <h3 className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-white/45">
                Audit Hooks &amp; Pitch Intelligence
              </h3>

              <div className="divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-white/[0.02]">
                {/* Audit Hook 1 */}
                <div className="border-l-2 border-[#ff4533]/80 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[#ff7668]">
                      Website Audit Hook 1
                    </span>
                    <CopyButton text={form.auditHook1} label="Audit Hook 1" />
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-[1.65] text-white/92">
                    {form.auditHook1 || (
                      <span className="text-white/35">Not recorded yet.</span>
                    )}
                  </p>
                </div>

                {/* Audit Hook 2 */}
                <div className="border-l-2 border-[#ff4533]/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta text-[11px] uppercase tracking-wider text-white/60">
                      Website Audit Hook 2
                    </span>
                    <CopyButton text={form.auditHook2} label="Audit Hook 2" />
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-[1.65] text-white/90">
                    {form.auditHook2 || (
                      <span className="text-white/35">Not recorded yet.</span>
                    )}
                  </p>
                </div>

                {/* Active Growth Signal */}
                <div className="border-l-2 border-[#34d399]/75 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[#34d399]">
                      Active Growth Signal
                    </span>
                    <CopyButton text={form.growthSignal} label="Growth Signal" />
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-[1.65] text-white/90">
                    {form.growthSignal || (
                      <span className="text-white/35">Not recorded yet.</span>
                    )}
                  </p>
                </div>

                {/* White-Label Pitch Angle */}
                <div className="border-l-2 border-[#38bdf8]/75 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-meta text-[11px] uppercase tracking-wider text-[#38bdf8]">
                      White-Label Pitch Angle
                    </span>
                    <CopyButton text={form.pitchAngle} label="Pitch Angle" />
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-[1.65] text-white/90">
                    {form.pitchAngle || (
                      <span className="text-white/35">Not recorded yet.</span>
                    )}
                  </p>
                </div>
              </div>
            </section>

            {/* Pipeline & Notes Controls */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-white/45">
                  Pipeline &amp; Activity Log
                </h3>
                <span className="font-mono-meta text-[11px] text-white/35">
                  Sheet Row {lead.rowIndex}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <label className="mb-1.5 block text-xs font-medium text-white/70">
                    LinkedIn Stage
                  </label>
                  <select
                    value={form.linkedinStage}
                    onChange={(e) => updateField("linkedinStage", e.target.value)}
                    className="h-10 w-full rounded-lg border border-white/[0.12] bg-black px-3 text-sm text-white focus:border-white/35 focus:outline-none"
                  >
                    {stageOptions.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-medium text-white/70">
                      Last Touch
                    </label>
                    <button
                      type="button"
                      onClick={() => updateField("lastTouchDate", getTodayIso())}
                      className="font-mono-meta text-[11px] text-[#38bdf8] hover:underline"
                    >
                      Today
                    </button>
                  </div>
                  <input
                    type="date"
                    value={normalizeDateToIso(form.lastTouchDate) || ""}
                    onChange={(e) => updateField("lastTouchDate", e.target.value)}
                    className="h-10 w-full rounded-lg border border-white/[0.12] bg-black px-3 font-mono-meta text-xs text-white focus:border-white/35 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-medium text-white/70">
                      Next Follow-Up
                    </label>
                    <div className="flex items-center gap-2.5 font-mono-meta text-[11px]">
                      <button
                        type="button"
                        onClick={() =>
                          updateField("nextFollowUpDate", addDaysIso(2))
                        }
                        className="text-[#f59e0b] hover:underline"
                      >
                        +2d
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateField("nextFollowUpDate", addDaysIso(4))
                        }
                        className="text-[#f59e0b] hover:underline"
                      >
                        +4d
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateField("nextFollowUpDate", addDaysIso(7))
                        }
                        className="text-[#f59e0b] hover:underline"
                      >
                        +7d
                      </button>
                      {form.nextFollowUpDate && (
                        <button
                          type="button"
                          onClick={() => updateField("nextFollowUpDate", "")}
                          className="text-white/40 hover:text-white"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="date"
                    value={normalizeDateToIso(form.nextFollowUpDate) || ""}
                    onChange={(e) =>
                      updateField("nextFollowUpDate", e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-white/[0.12] bg-black px-3 font-mono-meta text-xs text-white focus:border-white/35 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/70">
                  Notes / Conversation Log
                </label>
                <textarea
                  rows={4}
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Log LinkedIn replies, call takeaways, or next steps..."
                  className="w-full rounded-lg border border-white/[0.12] bg-black p-3.5 text-sm leading-relaxed text-white placeholder:text-white/30 focus:border-white/35 focus:outline-none"
                />
              </div>
            </section>

            {/* Collapsible Profile & Hooks Editor */}
            <section className="rounded-xl border border-white/[0.08] bg-white/[0.015]">
              <button
                type="button"
                onClick={() => setShowProfileEditor((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-white/60 transition hover:text-white"
              >
                <span>Edit Lead Profile &amp; Audit Fields</span>
                {showProfileEditor ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showProfileEditor && (
                <div className="grid grid-cols-1 gap-3 border-t border-white/[0.08] p-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      Assigned Owner
                    </label>
                    <select
                      value={form.assignedOwner}
                      onChange={(e) =>
                        updateField("assignedOwner", e.target.value)
                      }
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    >
                      {OWNERS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      Track
                    </label>
                    <select
                      value={form.track}
                      onChange={(e) => updateField("track", e.target.value)}
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    >
                      {TRACKS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      Agency Name
                    </label>
                    <input
                      type="text"
                      value={form.agencyName}
                      onChange={(e) => updateField("agencyName", e.target.value)}
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      UK City
                    </label>
                    <input
                      type="text"
                      value={form.ukCity}
                      onChange={(e) => updateField("ukCity", e.target.value)}
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      Est. Headcount
                    </label>
                    <input
                      type="text"
                      value={form.estHeadcount}
                      onChange={(e) =>
                        updateField("estHeadcount", e.target.value)
                      }
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      Core Niche
                    </label>
                    <input
                      type="text"
                      value={form.coreNiche}
                      onChange={(e) => updateField("coreNiche", e.target.value)}
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-white/55">
                      Decision-Maker Name &amp; Title
                    </label>
                    <input
                      type="text"
                      value={form.decisionMaker}
                      onChange={(e) =>
                        updateField("decisionMaker", e.target.value)
                      }
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      Website URL
                    </label>
                    <input
                      type="text"
                      value={form.websiteUrl}
                      onChange={(e) => updateField("websiteUrl", e.target.value)}
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-white/55">
                      Decision-Maker LinkedIn URL
                    </label>
                    <input
                      type="text"
                      value={form.linkedinUrl}
                      onChange={(e) => updateField("linkedinUrl", e.target.value)}
                      className="h-9 w-full rounded-lg border border-white/12 bg-black px-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-white/55">
                      Website Audit Hook 1
                    </label>
                    <textarea
                      rows={2}
                      value={form.auditHook1}
                      onChange={(e) => updateField("auditHook1", e.target.value)}
                      className="w-full rounded-lg border border-white/12 bg-black p-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-white/55">
                      Website Audit Hook 2
                    </label>
                    <textarea
                      rows={2}
                      value={form.auditHook2}
                      onChange={(e) => updateField("auditHook2", e.target.value)}
                      className="w-full rounded-lg border border-white/12 bg-black p-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-white/55">
                      Active Growth Signal
                    </label>
                    <textarea
                      rows={2}
                      value={form.growthSignal}
                      onChange={(e) =>
                        updateField("growthSignal", e.target.value)
                      }
                      className="w-full rounded-lg border border-white/12 bg-black p-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-white/55">
                      White-Label Pitch Angle
                    </label>
                    <textarea
                      rows={2}
                      value={form.pitchAngle}
                      onChange={(e) => updateField("pitchAngle", e.target.value)}
                      className="w-full rounded-lg border border-white/12 bg-black p-2.5 text-xs text-white focus:border-white/35 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[#08080a] px-6 py-3.5">
            <span className="font-mono-meta text-xs text-white/45">
              {isSaving
                ? "Syncing to Google Sheets..."
                : isDirty
                ? "Unsaved changes"
                : "Synced with Google Sheets"}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-lg border border-white/[0.1] px-3.5 text-xs font-medium text-white/70 transition hover:border-white/25 hover:text-white"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={!isDirty || isSaving}
                className="btn-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </aside>
    </div>
  );
}
