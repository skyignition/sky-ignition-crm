"use client";

import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  UserCheck,
  Ban,
  Clock,
  ArrowUpRight,
  CalendarRange,
  ShieldAlert,
} from "lucide-react";
import TopNav from "@/components/TopNav";

const INCLUSION_CRITERIA = [
  {
    number: "01",
    title: "Headcount (Green Light)",
    highlight: "1 to 10 employees",
    description:
      "Founder-led, lean UK B2B agencies with active client retainers and zero bureaucratic procurement. For 1–2 person shops, must clearly operate as an established consultancy/agency (not a hobbyist freelancer).",
    trigger: "Verify via LinkedIn Company Page & Companies House",
  },
  {
    number: "02",
    title: "Track A — Non-Technical Agencies",
    highlight: "Track A - Non-Tech",
    description:
      "Branding, creative studios, PR, paid ads/performance marketing (PPC/Meta), SEO, social media, or lead-gen agencies whose clients ask for websites, landing pages, or AI chat/voice/booking automations they currently outsource or turn down.",
    trigger: "Set Track = Track A - Non-Tech",
  },
  {
    number: "03",
    title: "Track B — Boutique Technical & Dev Studios",
    highlight: "Track B - Boutique Dev",
    description:
      "Small 1–10 person UK web dev, custom software, AI, or cybersecurity agencies serving end clients directly that need white-label overflow capacity, margin protection, or backlog offloading without hiring full-time UK developers.",
    trigger: "Set Track = Track B - Boutique Dev",
  },
  {
    number: "04",
    title: "Visible Technical Debt / Audit Hook",
    highlight: ">= 2 Concrete Flaws",
    description:
      "Agency's own website shows at least 2 concrete technical or conversion flaws (slow Core Web Vitals/load speed, outdated WordPress/Elementor build, broken mobile UI, missing security headers like CSP/HSTS, or no interactive lead capture/booking flow).",
    trigger: "Log Hook 1 & Hook 2 in Cols K & L",
  },
  {
    number: "05",
    title: "Active Growth Signals",
    highlight: "Recent 30-Day Activity",
    description:
      "Recent LinkedIn activity (within 30 days), active client case studies, or open hiring (especially hiring developers or account managers, signaling immediate capacity overflow).",
    trigger: "Log Growth Signal in Col M",
  },
];

const TARGET_UK_HUBS = [
  "Norwich",
  "Bournemouth",
  "Nottingham",
  "Sheffield",
  "Exeter",
  "York",
];

const TARGET_ROLES = [
  "Founder",
  "Co-Founder",
  "Managing Director",
  "Technical / Operations Director",
];

const EXCLUDED_CITIES = ["London", "Manchester", "Birmingham", "Edinburgh"];

const DAILY_WORKFLOW_STEPS = [
  {
    step: "Step 1",
    label: "Morning Check",
    time: "1:00 PM PKT",
    headline: "Acceptance Review",
    body: "Check all new LinkedIn connection acceptances. Update stage from Invite Sent to Accepted. Set Last Touch Date.",
    metaLabel: "Owner",
    metaValue: "Faizan & Talha",
    accent: "sky",
  },
  {
    step: "Step 2",
    label: "Pitch Delivery",
    time: "2–4h Post-Accept",
    headline: "Deploy DM #1",
    body: "Send tailored Track A or Track B pitch incorporating Website Audit Hook 1. Update stage to DM #1 Sent.",
    metaLabel: "Owner",
    metaValue: "Faizan & Talha",
    accent: "emerald",
  },
  {
    step: "Step 3",
    label: "New Outreach Sprint",
    time: "2:00 PM PKT",
    headline: "Send 20 Blank Invites",
    body: "Send 20 blank connection requests per founder (40 total). Update stage to Invite Sent.",
    metaLabel: "Target",
    metaValue: "20 Faizan / 20 Talha",
    accent: "brand",
  },
  {
    step: "Step 4",
    label: "Follow-Up & Calls",
    time: "4:00 PM PKT",
    headline: "Follow-Ups & Call Booking",
    body: "Send Follow-Up #1 teaser audit on Day 4 for silent leads. Rapidly convert curious replies into 15-min discovery calls.",
    metaLabel: "SLA",
    metaValue: "Within 15m of reply",
    accent: "amber",
  },
];

function getStepAccentClasses(accent) {
  switch (accent) {
    case "brand":
      return {
        pill: "border-[#ff4533]/40 bg-[#ff4533]/15 text-[#ff7668]",
        dot: "bg-[#ff4533]",
        meta: "text-[#ff7668]",
      };
    case "emerald":
      return {
        pill: "border-[#34d399]/35 bg-[#34d399]/12 text-[#34d399]",
        dot: "bg-[#34d399]",
        meta: "text-[#34d399]",
      };
    case "amber":
      return {
        pill: "border-[#f59e0b]/35 bg-[#f59e0b]/12 text-[#f59e0b]",
        dot: "bg-[#f59e0b]",
        meta: "text-[#f59e0b]",
      };
    default:
      return {
        pill: "border-[#38bdf8]/35 bg-[#38bdf8]/12 text-[#38bdf8]",
        dot: "bg-[#38bdf8]",
        meta: "text-[#38bdf8]",
      };
  }
}

export default function QualificationWorkspace() {
  return (
    <div className="min-h-screen pb-16">
      <TopNav activeTab="qualification" />

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 pt-5 sm:px-6 lg:px-8">
        {/* 1. Page Header — ONLY .glow-box on this page */}
        <section className="glow-box rounded-2xl glass-card p-5 sm:p-6">
          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[#ff7668]">
                Sky Ignition Labs · Qualification &amp; Operations
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Lead Qualification{" "}
                <span className="font-serif-italic font-normal text-[#ff4533]">
                  Framework &amp; Daily SOP
                </span>
              </h1>
              <p className="mt-1.5 text-sm text-white/65">
                Standard Operating Procedures, Lead Filtering Criteria, and
                Daily Sprint Routine for Faizan &amp; Talha
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 text-xs font-medium text-white/85 transition hover:border-white/25 hover:bg-white/[0.1]"
              >
                <span>Open Leads Workspace</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/scripts"
                className="btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
              >
                <span>Outreach Scripts</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Mandatory Inclusion Criteria (Green Light — Meet >= 3 of 4) */}
        <section
          aria-label="Mandatory Inclusion Criteria"
          className="rounded-2xl glass-surface-solid p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#34d399]/35 bg-[#34d399]/12 text-[#34d399]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Mandatory Inclusion Criteria{" "}
                  <span className="font-serif-italic font-normal text-[#34d399]">
                    (Green Light)
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-white/55">
                  Every prospect added to Google Sheets must pass headcount +
                  track fit and meet at least 3 of 4 core qualification checks.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34d399]/35 bg-[#34d399]/12 px-3 py-1 font-mono-meta text-[11px] font-medium text-[#34d399]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
              Meet &gt;= 3 of 4
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {INCLUSION_CRITERIA.map((item, idx) => (
              <div
                key={item.number}
                className={`flex flex-col justify-between rounded-xl border border-white/[0.08] bg-black/55 p-4 transition hover:border-[#34d399]/30 ${
                  idx === INCLUSION_CRITERIA.length - 1 ? "lg:col-span-2" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-meta text-xs text-[#34d399]">
                        {item.number}
                      </span>
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                    </div>
                    <span className="rounded-md border border-[#34d399]/30 bg-[#34d399]/10 px-2 py-0.5 font-mono-meta text-[11px] text-[#34d399]">
                      {item.highlight}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-white/70">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-white/[0.07] pt-3">
                  <span className="font-mono-meta text-[10px] uppercase tracking-wider text-white/45">
                    Trigger:
                  </span>
                  <span className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono-meta text-[11px] text-white/85">
                    {item.trigger}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Priority Geography & Decision-Maker Target (2-Column Grid) */}
        <section
          aria-label="Priority Geography and Decision-Maker Target"
          className="grid grid-cols-1 gap-5 lg:grid-cols-2"
        >
          {/* Card A — Target Regional UK Hubs */}
          <div className="flex flex-col justify-between rounded-2xl glass-surface-solid p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#38bdf8]/35 bg-[#38bdf8]/12 text-[#38bdf8]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <h2 className="text-base font-bold tracking-tight text-white">
                    Target Regional{" "}
                    <span className="font-serif-italic font-normal text-[#38bdf8]">
                      UK Hubs
                    </span>
                  </h2>
                </div>
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-white/45">
                  Tier 2 &amp; Tier 3
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-white/70">
                Focus exclusively on Tier 2 &amp; Tier 3 UK regional commercial
                hubs — aiming for balanced city sprints. Always confirm a true
                regional headquarters (not London agencies using regional SEO
                landing pages).
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {TARGET_UK_HUBS.map((city) => (
                  <Link
                    key={city}
                    href={`/?city=${encodeURIComponent(city)}`}
                    title={`View ${city} leads`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#38bdf8]/30 bg-[#38bdf8]/10 px-2.5 py-1 font-mono-meta text-xs text-[#38bdf8] transition hover:border-[#38bdf8]/60 hover:bg-[#38bdf8]/20"
                  >
                    <span>{city}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-75" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-white/[0.08] pt-3.5">
              <span className="font-mono-meta text-[10px] uppercase tracking-wider text-white/45">
                Trigger:
              </span>
              <span className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono-meta text-[11px] text-white/85">
                Match UK City to Col E dropdown
              </span>
            </div>
          </div>

          {/* Card B — Primary Contact Target */}
          <div className="flex flex-col justify-between rounded-2xl glass-surface-solid p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#ff4533]/35 bg-[#ff4533]/12 text-[#ff7668]">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  <h2 className="text-base font-bold tracking-tight text-white">
                    Primary Contact{" "}
                    <span className="font-serif-italic font-normal text-[#ff4533]">
                      Target
                    </span>
                  </h2>
                </div>
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-white/45">
                  Decision-Maker
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-white/70">
                Target direct commercial and delivery owners with authority to
                greenlight a white-label sprint or NDA engineering bench. Must
                have a verified, active LinkedIn profile URL.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {TARGET_ROLES.map((role) => (
                  <span
                    key={role}
                    className="rounded-lg border border-white/12 bg-white/[0.05] px-2.5 py-1 font-mono-meta text-xs text-white/85"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-white/[0.08] pt-3.5">
              <span className="font-mono-meta text-[10px] uppercase tracking-wider text-white/45">
                Trigger:
              </span>
              <span className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-0.5 font-mono-meta text-[11px] text-white/85">
                Capture in Cols I &amp; J
              </span>
            </div>
          </div>
        </section>

        {/* 4. Strict Disqualifiers (Red Lights — Zero Tolerance) */}
        <section
          aria-label="Strict Disqualifiers"
          className="rounded-2xl border border-[#ef4444]/30 bg-[#0a0a0d] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ef4444]/20 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ef4444]/35 bg-[#ef4444]/12 text-[#ef4444]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Strict Disqualifiers{" "}
                  <span className="font-serif-italic font-normal text-[#ef4444]">
                    (Red Lights)
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-white/55">
                  Zero-tolerance filters to protect reply rates and avoid
                  oversaturated hubs or poor-fit prospects.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ef4444]/35 bg-[#ef4444]/12 px-3 py-1 font-mono-meta text-[11px] font-medium text-[#ef4444]">
              <Ban className="h-3 w-3" />
              Zero Tolerance
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Disqualifier 1: Excluded Cities */}
            <div className="flex flex-col justify-between rounded-xl border border-[#ef4444]/25 bg-[#ef4444]/[0.04] p-4">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  1. Excluded Cities (Zero Tolerance)
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Do NOT include agencies headquartered in saturated Tier 1
                  metropolitan markets:
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {EXCLUDED_CITIES.map((city) => (
                    <span
                      key={city}
                      className="rounded-md border border-[#ef4444]/35 bg-[#ef4444]/12 px-2.5 py-1 font-mono-meta text-xs text-[#fca5a5] line-through decoration-[#ef4444]"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#ef4444]/20 pt-3">
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[#ef4444]">
                  Action:
                </span>
                <span className="font-mono-meta text-[11px] text-[#fca5a5]">
                  Disqualify immediately; do not add to CRM
                </span>
              </div>
            </div>

            {/* Disqualifier 2: Excluded Profiles & Business Models */}
            <div className="flex flex-col justify-between rounded-xl border border-[#ef4444]/25 bg-[#ef4444]/[0.04] p-4">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  2. Excluded Profiles &amp; Business Models
                </h3>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-white/70">
                  <li>
                    • Hobbyist solo freelancers without established B2B client
                    retainers
                  </li>
                  <li>
                    • Mid-to-large agencies (
                    <span className="font-mono-meta text-[#fca5a5]">
                      15+ staff
                    </span>
                    ) with procurement layers
                  </li>
                  <li>
                    • Direct white-label / offshore dev resellers (competitors)
                  </li>
                  <li>
                    • Inactive companies with dead sites, broken links, or zero
                    LinkedIn presence in 60+ days
                  </li>
                </ul>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#ef4444]/20 pt-3">
                <span className="font-mono-meta text-[10px] uppercase tracking-wider text-[#ef4444]">
                  Action:
                </span>
                <span className="font-mono-meta text-[11px] text-[#fca5a5]">
                  Mark Disqualified / Ignored
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Daily Co-Founder Operational Workflow (Tue–Fri Sprint) */}
        <section
          aria-label="Daily Co-Founder Operational Workflow"
          className="rounded-2xl glass-surface-solid p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#ff4533]/35 bg-[#ff4533]/12 text-[#ff7668]">
                <CalendarRange className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Daily Co-Founder Operational{" "}
                  <span className="font-serif-italic font-normal text-[#ff4533]">
                    Workflow
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-white/55">
                  Tue–Fri Sprint during UK working hours (1 PM – 6 PM PKT) ·
                  50/50 split = 40 blank invites/day combined · Friday dashboard
                  review
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono-meta text-[11px]">
              <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-white/75">
                Tue–Fri · 1 PM – 6 PM PKT
              </span>
              <span className="rounded-full border border-[#ff4533]/35 bg-[#ff4533]/12 px-3 py-1 text-[#ff7668]">
                40 Invites / Day
              </span>
            </div>
          </div>

          {/* 4-Step Responsive Timeline */}
          <div className="relative mt-6 grid grid-cols-1 gap-4 lg:grid-cols-4">
            {/* Desktop connecting hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-6 right-6 top-6 hidden h-px bg-white/10 lg:block"
            />

            {DAILY_WORKFLOW_STEPS.map((item) => {
              const tone = getStepAccentClasses(item.accent);
              return (
                <div
                  key={item.step}
                  className="relative flex flex-col justify-between rounded-xl border border-white/[0.08] bg-black/60 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-meta text-[11px] font-medium ${tone.pill}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
                        />
                        {item.step}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-meta text-[11px] text-white/60">
                        <Clock className="h-3 w-3 text-white/40" />
                        {item.time}
                      </span>
                    </div>

                    <p className="mt-3 font-mono-meta text-[10px] uppercase tracking-[0.14em] text-white/45">
                      {item.label}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-white">
                      {item.headline}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/68">
                      {item.body}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3 font-mono-meta text-[11px]">
                    <span className="text-white/45">{item.metaLabel}</span>
                    <span className={`font-medium ${tone.meta}`}>
                      {item.metaValue}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
