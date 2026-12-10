"use client";

import { Globe, Linkedin, ChevronRight } from "lucide-react";
import {
  ensureHttpUrl,
  getStageStyle,
  getFollowUpStatus,
} from "@/lib/constants";

function splitDecisionMaker(raw) {
  const str = String(raw || "").trim();
  if (!str) return { name: "—", title: "" };
  const match = str.match(/^([^—–\-|]+?)\s*[—–\-|]\s*(.+)$/);
  if (match) {
    return { name: match[1].trim(), title: match[2].trim() };
  }
  return { name: str, title: "" };
}

function getShortTrack(track) {
  const t = (track || "").toLowerCase();
  if (t.includes("track a")) return "Track A · Non-Tech";
  if (t.includes("track b")) return "Track B · Boutique Dev";
  return track || "";
}

export default function LeadsTable({
  leads,
  isLoading,
  selectedRowIndex,
  onSelectLead,
}) {
  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0a0a0d]">
        <div className="divide-y divide-white/[0.06] px-5 py-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-6 py-4">
              <div className="h-4 w-8 animate-pulse rounded bg-white/[0.07]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 animate-pulse rounded bg-white/[0.09]" />
                <div className="h-3 w-32 animate-pulse rounded bg-white/[0.05]" />
              </div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-36 animate-pulse rounded bg-white/[0.08]" />
                <div className="h-3 w-28 animate-pulse rounded bg-white/[0.05]" />
              </div>
              <div className="h-4 w-24 animate-pulse rounded bg-white/[0.06]" />
              <div className="h-6 w-28 animate-pulse rounded-full bg-white/[0.07]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="rounded-xl border border-white/[0.09] bg-[#0a0a0d] px-6 py-20 text-center">
        <p className="text-base font-medium text-white">No matching leads</p>
        <p className="mt-1 text-sm text-white/50">
          Adjust your search or reset active filters to view all agencies.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#0a0a0d]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.015] font-mono-meta text-[11px] uppercase tracking-[0.09em] text-white/45">
              <th className="w-14 py-3.5 pl-5 pr-2 font-medium">#</th>
              <th className="px-3 py-3.5 font-medium">Agency</th>
              <th className="px-3 py-3.5 font-medium">Decision-Maker</th>
              <th className="px-3 py-3.5 font-medium">Location &amp; Track</th>
              <th className="px-3 py-3.5 font-medium">Owner</th>
              <th className="px-3 py-3.5 font-medium">Stage</th>
              <th className="px-3 py-3.5 font-medium">Follow-Up</th>
              <th className="py-3.5 pl-3 pr-5 text-right font-medium">Links</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/[0.06]">
            {leads.map((lead) => {
              const isSelected = lead.rowIndex === selectedRowIndex;
              const stageStyle = getStageStyle(lead.linkedinStage);
              const followStatus = getFollowUpStatus(
                lead.nextFollowUpDate,
                lead.linkedinStage
              );
              const websiteHref = ensureHttpUrl(lead.websiteUrl);
              const linkedinHref = ensureHttpUrl(lead.linkedinUrl);
              const dm = splitDecisionMaker(lead.decisionMaker);
              const ownerLower = (lead.assignedOwner || "").trim().toLowerCase();

              return (
                <tr
                  key={`${lead.rowIndex}-${lead.leadNumber}`}
                  onClick={() => onSelectLead(lead)}
                  className={`group cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#ff4533]/[0.09]"
                      : "hover:bg-white/[0.03]"
                  }`}
                >
                  {/* Lead # */}
                  <td className="whitespace-nowrap py-4 pl-5 pr-2 align-top font-mono-meta text-xs text-white/40 tabular-nums">
                    {lead.leadNumber || "—"}
                  </td>

                  {/* Agency Name (Prominent) + Niche / Headcount */}
                  <td className="max-w-[300px] px-3 py-4 align-top">
                    <div className="truncate text-[15px] font-semibold tracking-[-0.01em] text-white transition group-hover:text-white">
                      {lead.agencyName || "Untitled Agency"}
                    </div>
                    <div className="mt-1 truncate text-[13px] text-white/50">
                      {lead.coreNiche || "—"}
                      {lead.estHeadcount ? ` · ${lead.estHeadcount} staff` : ""}
                    </div>
                  </td>

                  {/* Decision-Maker Name (Prominent) + Title */}
                  <td className="max-w-[260px] px-3 py-4 align-top">
                    <div className="truncate text-[14.5px] font-medium text-white/95">
                      {dm.name}
                    </div>
                    {dm.title && (
                      <div className="mt-1 truncate text-xs text-white/48">
                        {dm.title}
                      </div>
                    )}
                  </td>

                  {/* UK City + Track */}
                  <td className="whitespace-nowrap px-3 py-4 align-top">
                    <div className="text-[13.5px] font-medium text-white/85">
                      {lead.ukCity || "—"}
                    </div>
                    <div className="mt-1 font-mono-meta text-[11px] text-white/45">
                      {getShortTrack(lead.track) || "—"}
                    </div>
                  </td>

                  {/* Owner (Clean dot + text, zero pill clutter) */}
                  <td className="whitespace-nowrap px-3 py-4 align-top">
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-white/85">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          ownerLower === "faizan"
                            ? "bg-[#ff4533]"
                            : ownerLower === "talha"
                            ? "bg-[#38bdf8]"
                            : "bg-white/30"
                        }`}
                      />
                      <span>{lead.assignedOwner || "—"}</span>
                    </span>
                  </td>

                  {/* LinkedIn Stage (Sole status pill per row) */}
                  <td className="whitespace-nowrap px-3 py-4 align-top">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono-meta text-[11.5px] font-medium ${stageStyle.bg} ${stageStyle.border} ${stageStyle.text}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${stageStyle.dot}`}
                      />
                      <span>{lead.linkedinStage || "Not Started"}</span>
                    </span>
                  </td>

                  {/* Next Follow-Up */}
                  <td className="whitespace-nowrap px-3 py-4 align-top font-mono-meta text-[12.5px] tabular-nums">
                    {lead.nextFollowUpDate ? (
                      <span
                        className={
                          followStatus === "overdue"
                            ? "font-medium text-[#ef4444]"
                            : followStatus === "today"
                            ? "font-medium text-[#f59e0b]"
                            : "text-white/65"
                        }
                      >
                        {lead.nextFollowUpDate}
                      </span>
                    ) : (
                      <span className="text-white/25">—</span>
                    )}
                  </td>

                  {/* Quick Links */}
                  <td
                    className="whitespace-nowrap py-4 pl-3 pr-5 text-right align-top"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {websiteHref ? (
                        <a
                          href={websiteHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open Agency Website"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.02] text-white/55 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                        >
                          <Globe className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex h-8 w-8 items-center justify-center text-white/15">
                          <Globe className="h-3.5 w-3.5" />
                        </span>
                      )}

                      {linkedinHref ? (
                        <a
                          href={linkedinHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open LinkedIn Profile"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.02] text-[#38bdf8]/80 transition hover:border-[#38bdf8]/45 hover:bg-[#38bdf8]/12 hover:text-[#38bdf8]"
                        >
                          <Linkedin className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex h-8 w-8 items-center justify-center text-white/15">
                          <Linkedin className="h-3.5 w-3.5" />
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectLead(lead)}
                        aria-label={`View ${lead.agencyName}`}
                        className="inline-flex h-8 w-6 items-center justify-center text-white/30 transition group-hover:translate-x-0.5 group-hover:text-white/80"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
