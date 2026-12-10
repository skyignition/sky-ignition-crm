"use client";

export default function KpiStrip({ metrics, dueOnlyActive, onToggleDueOnly }) {
  const faizanPct =
    metrics.total > 0
      ? Math.round((metrics.faizanCount / metrics.total) * 100)
      : 50;
  const talhaPct =
    metrics.total > 0
      ? Math.round((metrics.talhaCount / metrics.total) * 100)
      : 50;

  return (
    <section
      aria-label="Pipeline Summary"
      className="glow-box rounded-xl border border-white/[0.09] bg-[#0a0a0d]/90 backdrop-blur-xl"
    >
      <div className="relative z-10 grid grid-cols-2 divide-y divide-white/[0.07] sm:grid-cols-5 sm:divide-x sm:divide-y-0">
        {/* Total Leads */}
        <div className="px-5 py-3.5">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
            Total Leads
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight text-white tabular-nums">
              {metrics.total}
            </span>
            <span className="font-mono-meta text-[11px] text-white/45">
              A:{metrics.trackACount} · B:{metrics.trackBCount}
            </span>
          </div>
        </div>

        {/* Owner Split */}
        <div className="px-5 py-3.5">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
            Faizan / Talha
          </p>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-semibold text-white">
              {metrics.faizanCount}
            </span>
            <span className="text-sm text-white/30">/</span>
            <span className="text-2xl font-semibold text-white">
              {metrics.talhaCount}
            </span>
          </div>
          <div className="mt-1.5 flex h-1 w-full max-w-[120px] overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#ff4533]"
              style={{ width: `${faizanPct}%` }}
            />
            <div
              className="h-full bg-[#38bdf8]"
              style={{ width: `${talhaPct}%` }}
            />
          </div>
        </div>

        {/* Active Pipeline */}
        <div className="px-5 py-3.5">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
            Active Pipeline
          </p>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-semibold text-[#34d399]">
              {metrics.activePipelineCount}
            </span>
            <span className="font-mono-meta text-[11px] text-white/45">
              {metrics.inviteSentCount} invited
            </span>
          </div>
        </div>

        {/* Follow-Ups Due Today (Clickable Filter) */}
        <button
          type="button"
          onClick={onToggleDueOnly}
          className={`px-5 py-3.5 text-left transition ${
            dueOnlyActive
              ? "bg-[#f59e0b]/[0.09]"
              : "hover:bg-white/[0.03]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
              Follow-Ups Due
            </p>
            {dueOnlyActive && (
              <span className="font-mono-meta text-[10px] text-[#f59e0b]">
                ON
              </span>
            )}
          </div>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-semibold text-[#f59e0b]">
              {metrics.dueTodayCount}
            </span>
            <span
              className={`font-mono-meta text-[11px] ${
                metrics.overdueCount > 0 ? "text-[#ef4444]" : "text-white/45"
              }`}
            >
              {metrics.overdueCount} overdue
            </span>
          </div>
        </button>

        {/* Disqualified */}
        <div className="col-span-2 px-5 py-3.5 sm:col-span-1">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-white/45">
            Disqualified
          </p>
          <div className="mt-1 flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-semibold text-white/75">
              {metrics.disqualifiedCount}
            </span>
            <span className="font-mono-meta text-[11px] text-white/40">
              archived
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
