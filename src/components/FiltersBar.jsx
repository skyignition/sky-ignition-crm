"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { OWNERS, TRACKS } from "@/lib/constants";

export default function FiltersBar({
  searchQuery,
  onSearchChange,
  ownerFilter,
  onOwnerChange,
  trackFilter,
  onTrackChange,
  cityFilter,
  onCityChange,
  stageFilter,
  onStageChange,
  dueOnly,
  onDueOnlyChange,
  availableCities,
  availableStages,
  filteredCount,
  totalCount,
  onResetFilters,
}) {
  const searchInputRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    ownerFilter !== "All" ||
    trackFilter !== "All" ||
    cityFilter !== "All" ||
    stageFilter !== "All" ||
    dueOnly;

  return (
    <section
      aria-label="Search and Filters"
      className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
    >
      {/* Left: Search + Owner Segmented Pills */}
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-[240px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search agency, contact, city, niche..."
            className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0a0a0d] pl-9 pr-12 text-sm text-white placeholder:text-white/38 transition focus:border-white/30 focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-white/45 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-white/10 px-1.5 py-0.5 font-mono-meta text-[10px] text-white/35">
              /
            </kbd>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by Owner"
          className="inline-flex h-9 items-center rounded-lg border border-white/[0.1] bg-[#0a0a0d] p-0.5"
        >
          {["All", ...OWNERS].map((owner) => {
            const active = ownerFilter === owner;
            return (
              <button
                key={owner}
                type="button"
                onClick={() => onOwnerChange(owner)}
                className={`h-full rounded-md px-3 text-xs font-medium transition ${
                  active
                    ? "bg-[#ff4533] text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {owner}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Clean Dropdowns + Count */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Filter by Track"
          value={trackFilter}
          onChange={(e) => onTrackChange(e.target.value)}
          className="h-9 rounded-lg border border-white/[0.1] bg-[#0a0a0d] px-2.5 text-xs text-white/80 focus:border-white/30 focus:outline-none"
        >
          <option value="All">All Tracks</option>
          {TRACKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by UK City"
          value={cityFilter}
          onChange={(e) => onCityChange(e.target.value)}
          className="h-9 rounded-lg border border-white/[0.1] bg-[#0a0a0d] px-2.5 text-xs text-white/80 focus:border-white/30 focus:outline-none"
        >
          <option value="All">All Cities</option>
          {cityFilter === "__other__" && (
            <option value="__other__">Other UK Regions</option>
          )}
          {cityFilter !== "All" &&
            cityFilter !== "__other__" &&
            !availableCities.includes(cityFilter) && (
              <option value={cityFilter}>{cityFilter}</option>
            )}
          {availableCities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by LinkedIn Stage"
          value={stageFilter}
          onChange={(e) => onStageChange(e.target.value)}
          className="h-9 rounded-lg border border-white/[0.1] bg-[#0a0a0d] px-2.5 text-xs text-white/80 focus:border-white/30 focus:outline-none"
        >
          <option value="All">All Stages</option>
          {availableStages.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => onDueOnlyChange(!dueOnly)}
          className={`h-9 rounded-lg border px-2.5 text-xs font-medium transition ${
            dueOnly
              ? "border-[#f59e0b]/50 bg-[#f59e0b]/15 text-[#f59e0b]"
              : "border-white/[0.1] bg-[#0a0a0d] text-white/65 hover:text-white"
          }`}
        >
          Due
        </button>

        <div className="ml-1 flex items-center gap-2 font-mono-meta text-xs text-white/45">
          <span>
            <strong className="font-medium text-white/85">
              {filteredCount}
            </strong>
            /{totalCount}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-[#ff4533] hover:text-[#ff5a4a]"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
