"use client";

import { useEffect, useState } from "react";
import { X, Plus, Loader2 } from "lucide-react";
import { OWNERS, TRACKS, LINKEDIN_STAGES } from "@/lib/constants";

const INITIAL_LEAD = {
  leadNumber: "",
  assignedOwner: "Faizan",
  agencyName: "",
  websiteUrl: "",
  ukCity: "",
  estHeadcount: "",
  track: "Track A - Non-Tech",
  coreNiche: "",
  decisionMaker: "",
  linkedinUrl: "",
  auditHook1: "",
  auditHook2: "",
  growthSignal: "",
  pitchAngle: "",
  linkedinStage: "Not Started",
  lastTouchDate: "",
  nextFollowUpDate: "",
  notes: "",
};

export default function NewLeadModal({
  isOpen,
  isSubmitting,
  nextLeadNumberHint,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_LEAD);

  useEffect(() => {
    if (isOpen) {
      setForm({
        ...INITIAL_LEAD,
        leadNumber: nextLeadNumberHint ? String(nextLeadNumberHint) : "",
      });
    }
  }, [isOpen, nextLeadNumberHint]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.agencyName.trim() || isSubmitting) return;
    await onSubmit(form);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add New Agency Lead"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0a0a0d] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">
              Add New{" "}
              <span className="font-serif-italic font-normal text-[#ff4533]">
                Agency Lead
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-white/55">
              Appends directly as a new row in the connected Google Sheet.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-white/65 transition hover:border-white/25 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Agency Name <span className="text-[#ff4533]">*</span>
              </label>
              <input
                type="text"
                required
                value={form.agencyName}
                onChange={(e) => updateField("agencyName", e.target.value)}
                placeholder="e.g. Northstar Digital Ltd"
                className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/75">
                  Lead #
                </label>
                <input
                  type="text"
                  value={form.leadNumber}
                  onChange={(e) => updateField("leadNumber", e.target.value)}
                  placeholder="Auto"
                  className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 font-mono-meta text-xs text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/75">
                  Assigned Owner
                </label>
                <select
                  value={form.assignedOwner}
                  onChange={(e) => updateField("assignedOwner", e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-xs text-white focus:border-[#ff4533]/70 focus:outline-none"
                >
                  {OWNERS.map((owner) => (
                    <option key={owner} value={owner}>
                      {owner}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Website URL
              </label>
              <input
                type="text"
                value={form.websiteUrl}
                onChange={(e) => updateField("websiteUrl", e.target.value)}
                placeholder="https://agency.co.uk"
                className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/75">
                  UK City
                </label>
                <input
                  type="text"
                  value={form.ukCity}
                  onChange={(e) => updateField("ukCity", e.target.value)}
                  placeholder="London, Manchester..."
                  className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/75">
                  Est. Headcount
                </label>
                <input
                  type="text"
                  value={form.estHeadcount}
                  onChange={(e) => updateField("estHeadcount", e.target.value)}
                  placeholder="e.g. 12-25"
                  className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Track
              </label>
              <select
                value={form.track}
                onChange={(e) => updateField("track", e.target.value)}
                className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-xs text-white focus:border-[#ff4533]/70 focus:outline-none"
              >
                {TRACKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Core Niche
              </label>
              <input
                type="text"
                value={form.coreNiche}
                onChange={(e) => updateField("coreNiche", e.target.value)}
                placeholder="e.g. Paid Media, Branding, SEO..."
                className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Decision-Maker Name &amp; Title
              </label>
              <input
                type="text"
                value={form.decisionMaker}
                onChange={(e) => updateField("decisionMaker", e.target.value)}
                placeholder="e.g. Sarah Jenkins — Managing Director"
                className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Decision-Maker LinkedIn URL
              </label>
              <input
                type="text"
                value={form.linkedinUrl}
                onChange={(e) => updateField("linkedinUrl", e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Website Audit Hook 1
              </label>
              <textarea
                rows={2}
                value={form.auditHook1}
                onChange={(e) => updateField("auditHook1", e.target.value)}
                placeholder="Primary technical or UX observation from their site..."
                className="w-full rounded-xl border border-white/12 bg-black/70 p-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Website Audit Hook 2
              </label>
              <textarea
                rows={2}
                value={form.auditHook2}
                onChange={(e) => updateField("auditHook2", e.target.value)}
                placeholder="Secondary observation or performance angle..."
                className="w-full rounded-xl border border-white/12 bg-black/70 p-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Active Growth Signal
              </label>
              <textarea
                rows={2}
                value={form.growthSignal}
                onChange={(e) => updateField("growthSignal", e.target.value)}
                placeholder="Hiring, new client wins, expanding services..."
                className="w-full rounded-xl border border-white/12 bg-black/70 p-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                White-Label Pitch Angle
              </label>
              <textarea
                rows={2}
                value={form.pitchAngle}
                onChange={(e) => updateField("pitchAngle", e.target.value)}
                placeholder="How Sky Ignition Labs plugs into their delivery..."
                className="w-full rounded-xl border border-white/12 bg-black/70 p-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                LinkedIn Stage
              </label>
              <select
                value={form.linkedinStage}
                onChange={(e) => updateField("linkedinStage", e.target.value)}
                className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-3 text-xs text-white focus:border-[#ff4533]/70 focus:outline-none"
              >
                {LINKEDIN_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/75">
                  Last Touch Date
                </label>
                <input
                  type="date"
                  value={form.lastTouchDate}
                  onChange={(e) => updateField("lastTouchDate", e.target.value)}
                  className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-2.5 font-mono-meta text-xs text-white focus:border-[#ff4533]/70 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/75">
                  Next Follow-Up Date
                </label>
                <input
                  type="date"
                  value={form.nextFollowUpDate}
                  onChange={(e) =>
                    updateField("nextFollowUpDate", e.target.value)
                  }
                  className="h-10 w-full rounded-xl border border-white/12 bg-black/70 px-2.5 font-mono-meta text-xs text-white focus:border-[#ff4533]/70 focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-white/75">
                Notes / Conversation Log
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Initial context or outreach notes..."
                className="w-full rounded-xl border border-white/12 bg-black/70 p-3 text-sm text-white placeholder:text-white/35 focus:border-[#ff4533]/70 focus:outline-none"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-white/10 bg-[#0a0a0d] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-xl border border-white/12 bg-white/[0.04] px-4 text-xs font-medium text-white/75 transition hover:border-white/25 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!form.agencyName.trim() || isSubmitting}
              className="btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Adding to Sheet...</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Lead</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
