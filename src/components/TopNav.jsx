"use client";

import Link from "next/link";
import {
  Plus,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "leads", label: "Leads", href: "/" },
  { id: "command-center", label: "Command Center", href: "/command-center" },
  { id: "weekly", label: "Weekly", href: "/weekly" },
  { id: "scripts", label: "Scripts", href: "/scripts" },
  { id: "qualification", label: "SOP", href: "/qualification" },
];

export default function TopNav({
  activeTab,
  sheetTitle,
  syncState,
  lastSyncedAt,
  isConfigured,
  onRefresh,
  onOpenNewLead,
}) {
  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-black/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1520px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand + Clean Navigation */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="h-2 w-2 rounded-full bg-[#ff4533] shadow-[0_0_10px_rgba(255,69,51,0.8)]" />
            <span className="flex items-baseline gap-1 text-[15px] font-semibold tracking-tight text-white">
              <span>Sky Ignition</span>
              <span className="font-serif-italic text-[17px] font-normal text-[#ff4533]">
                Labs
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-white/[0.09] text-white"
                      : "text-white/55 hover:bg-white/[0.04] hover:text-white/90"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Controls */}
        {(onRefresh || onOpenNewLead) && (
          <div className="flex items-center gap-2.5">
            {onRefresh && (
              <>
                <div className="hidden items-center gap-2 text-xs text-white/50 md:flex">
                  {syncState === "loading" || syncState === "saving" ? (
                    <Loader2 className="h-3 w-3 animate-spin text-[#38bdf8]" />
                  ) : syncState === "error" ? (
                    <AlertCircle className="h-3 w-3 text-[#ef4444]" />
                  ) : (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isConfigured ? "bg-[#34d399]" : "bg-[#f59e0b]"
                      }`}
                    />
                  )}
                  <span className="font-mono-meta text-[11px]">
                    {syncState === "saving"
                      ? "Saving..."
                      : syncState === "loading"
                      ? "Syncing..."
                      : syncState === "error"
                      ? "Sync error"
                      : !isConfigured
                      ? "Not connected"
                      : `${sheetTitle || "Sheet"}${
                          formattedSyncTime ? ` · ${formattedSyncTime}` : ""
                        }`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={syncState === "loading"}
                  title="Sync from Google Sheets"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-white/65 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white disabled:opacity-45"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      syncState === "loading" ? "animate-spin" : ""
                    }`}
                  />
                </button>
              </>
            )}

            {onOpenNewLead && (
              <button
                type="button"
                onClick={onOpenNewLead}
                disabled={!isConfigured}
                className="btn-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Lead</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
