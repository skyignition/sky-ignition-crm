export const SHEET_COLUMNS = [
  { key: "leadNumber", header: "Lead #", col: "A" },
  { key: "assignedOwner", header: "Assigned Owner", col: "B" },
  { key: "agencyName", header: "Agency Name", col: "C" },
  { key: "websiteUrl", header: "Website URL", col: "D" },
  { key: "ukCity", header: "UK City", col: "E" },
  { key: "estHeadcount", header: "Est. Headcount", col: "F" },
  { key: "track", header: "Track", col: "G" },
  { key: "coreNiche", header: "Core Niche", col: "H" },
  { key: "decisionMaker", header: "Decision-Maker Name & Title", col: "I" },
  { key: "linkedinUrl", header: "Decision-Maker LinkedIn URL", col: "J" },
  { key: "auditHook1", header: "Website Audit Hook 1", col: "K" },
  { key: "auditHook2", header: "Website Audit Hook 2", col: "L" },
  { key: "growthSignal", header: "Active Growth Signal", col: "M" },
  { key: "pitchAngle", header: "White-Label Pitch Angle", col: "N" },
  { key: "linkedinStage", header: "LinkedIn Stage", col: "O" },
  { key: "lastTouchDate", header: "Last Touch Date", col: "P" },
  { key: "nextFollowUpDate", header: "Next Follow-Up Date", col: "Q" },
  { key: "notes", header: "Notes / Conversation Log", col: "R" },
];

export const OWNERS = ["Faizan", "Talha"];

export const TRACKS = ["Track A - Non-Tech", "Track B - Boutique Dev"];

export const FUNNEL_STAGES = [
  {
    number: 1,
    rank: 0,
    name: "Not Started",
    phase: "Prospecting",
    phaseTone: "muted",
    trigger: "Lead verified, website audited & hooks logged",
    turnaround: "Same day",
  },
  {
    number: 2,
    rank: 1,
    name: "Warmed Up",
    phase: "Pre-Outreach",
    phaseTone: "muted",
    trigger: "Profile view + recent post engagement",
    turnaround: "24h pre-invite",
  },
  {
    number: 3,
    rank: 2,
    name: "Invite Sent",
    phase: "Outreach",
    phaseTone: "amber",
    trigger: "Personalized connection request sent",
    turnaround: "40 / day sprint",
  },
  {
    number: 4,
    rank: 3,
    name: "Accepted",
    phase: "Connected",
    phaseTone: "sky",
    trigger: "Decision-maker accepted connection",
    turnaround: "DM in 2–4h",
  },
  {
    number: 5,
    rank: 4,
    name: "DM #1 Sent",
    phase: "First Pitch",
    phaseTone: "sky",
    trigger: "Audit Hook #1 + soft opener delivered",
    turnaround: "2–4h post-accept",
  },
  {
    number: 6,
    rank: 5,
    name: "Audit Teaser Sent",
    phase: "Value Bump",
    phaseTone: "sky",
    trigger: "Audit Hook #2 / quick teardown teaser",
    turnaround: "+3 days",
  },
  {
    number: 7,
    rank: 6,
    name: "Follow-Up Sent",
    phase: "Nurture",
    phaseTone: "amber",
    trigger: "White-label pitch angle follow-up",
    turnaround: "+4–5 days",
  },
  {
    number: 8,
    rank: 7,
    name: "Replied - Curious",
    phase: "Engaged",
    phaseTone: "emerald",
    trigger: "Positive or curious reply received",
    turnaround: "< 1h response",
  },
  {
    number: 9,
    rank: 8,
    name: "Call Booked",
    phase: "Opportunity",
    phaseTone: "emerald",
    trigger: "15-min live demo scheduled",
    turnaround: "Brief 2h prior",
  },
  {
    number: 10,
    rank: 9,
    name: "Pilot / Client",
    phase: "Closed Won",
    phaseTone: "brand",
    trigger: "White-label pilot or retainer signed",
    turnaround: "Onboard < 24h",
  },
  {
    number: 11,
    rank: 10,
    name: "Disqualified / Ignored",
    phase: "Closed Lost",
    phaseTone: "red",
    trigger: "No fit or sequence exhausted",
    turnaround: "Archive",
  },
];

export const LINKEDIN_STAGES = FUNNEL_STAGES.map((s) => s.name);

export const PRIORITY_UK_HUBS = [
  { city: "Norwich", focus: "East Anglia Commercial Hub" },
  { city: "Bournemouth", focus: "South Coast Agency Cluster" },
  { city: "Nottingham", focus: "East Midlands Tech & Design Hub" },
  { city: "Sheffield", focus: "South Yorkshire Digital Center" },
  { city: "Exeter", focus: "South West Creative Core" },
  { city: "York", focus: "North Yorkshire Agency Hub" },
];

/**
 * Maps any sheet LinkedIn Stage string (including minor legacy variants)
 * to one of the 11 canonical funnel stages.
 */
export function resolveCanonicalStage(rawStage) {
  const s = (rawStage || "").trim().toLowerCase();
  if (!s || s === "not started" || s === "not contacted" || s === "new" || s === "to contact") {
    return FUNNEL_STAGES[0];
  }
  if (s.includes("disqualified") || s.includes("ignore") || s.includes("lost")) {
    return FUNNEL_STAGES[10];
  }
  if (s.includes("pilot") || s.includes("client") || s.includes("closed won") || s === "won") {
    return FUNNEL_STAGES[9];
  }
  if (s.includes("call booked") || s.includes("demo booked") || s.includes("meeting")) {
    return FUNNEL_STAGES[8];
  }
  if (s.includes("replied") || s.includes("curious") || s.includes("engaged") || s.includes("proposal")) {
    return FUNNEL_STAGES[7];
  }
  if (s.includes("follow-up") || s.includes("follow up") || s.includes("nurture")) {
    return FUNNEL_STAGES[6];
  }
  if (s.includes("audit teaser") || s.includes("teaser") || s.includes("value bump")) {
    return FUNNEL_STAGES[5];
  }
  if (s.includes("dm #1") || s.includes("dm 1") || s.includes("dm sent") || s.includes("first pitch")) {
    return FUNNEL_STAGES[4];
  }
  if (s.includes("accepted") || s.includes("connected")) {
    return FUNNEL_STAGES[3];
  }
  if (s.includes("invite")) {
    return FUNNEL_STAGES[2];
  }
  if (s.includes("warm")) {
    return FUNNEL_STAGES[1];
  }
  return FUNNEL_STAGES[0];
}

export function isDisqualifiedStage(stage) {
  return resolveCanonicalStage(stage).rank === 10;
}

export function isActivePipelineStage(stage) {
  const rank = resolveCanonicalStage(stage).rank;
  return rank >= 2 && rank <= 9;
}

export function getPhaseToneStyle(tone) {
  switch (tone) {
    case "brand":
      return {
        bg: "bg-[#ff4533]/14",
        border: "border-[#ff4533]/35",
        text: "text-[#ff7668]",
        dot: "bg-[#ff4533]",
        bar: "bg-[#ff4533]",
      };
    case "emerald":
      return {
        bg: "bg-[#34d399]/12",
        border: "border-[#34d399]/30",
        text: "text-[#34d399]",
        dot: "bg-[#34d399]",
        bar: "bg-[#34d399]",
      };
    case "sky":
      return {
        bg: "bg-[#38bdf8]/12",
        border: "border-[#38bdf8]/30",
        text: "text-[#38bdf8]",
        dot: "bg-[#38bdf8]",
        bar: "bg-[#38bdf8]",
      };
    case "amber":
      return {
        bg: "bg-[#f59e0b]/12",
        border: "border-[#f59e0b]/30",
        text: "text-[#f59e0b]",
        dot: "bg-[#f59e0b]",
        bar: "bg-[#f59e0b]",
      };
    case "red":
      return {
        bg: "bg-[#ef4444]/12",
        border: "border-[#ef4444]/30",
        text: "text-[#ef4444]",
        dot: "bg-[#ef4444]",
        bar: "bg-[#ef4444]",
      };
    default:
      return {
        bg: "bg-white/[0.05]",
        border: "border-white/15",
        text: "text-white/70",
        dot: "bg-white/45",
        bar: "bg-white/35",
      };
  }
}

export function getStageStyle(stage) {
  const canonical = resolveCanonicalStage(stage);
  return getPhaseToneStyle(canonical.phaseTone);
}

export function getOwnerBadgeStyle(owner) {
  const o = (owner || "").trim().toLowerCase();
  if (o === "faizan") {
    return "bg-[#ff4533]/12 text-[#ff7668] border-[#ff4533]/30";
  }
  if (o === "talha") {
    return "bg-[#38bdf8]/12 text-[#38bdf8] border-[#38bdf8]/30";
  }
  return "bg-white/[0.06] text-white/70 border-white/15";
}

export function getTrackBadgeStyle(track) {
  const t = (track || "").toLowerCase();
  if (t.includes("track a")) {
    return "bg-white/[0.06] text-white/80 border-white/12";
  }
  if (t.includes("track b")) {
    return "bg-[#34d399]/10 text-[#34d399] border-[#34d399]/25";
  }
  return "bg-white/[0.04] text-white/60 border-white/10";
}

export function ensureHttpUrl(url) {
  const raw = (url || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function normalizeDateToIso(value) {
  const raw = (value || "").trim();
  if (!raw) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }

  const slashMatch = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (slashMatch) {
    let [, a, b, c] = slashMatch;
    if (c.length === 2) c = `20${c}`;
    const n1 = parseInt(a, 10);
    const n2 = parseInt(b, 10);
    if (n1 > 12 && n2 <= 12) {
      return `${c}-${String(n2).padStart(2, "0")}-${String(n1).padStart(2, "0")}`;
    }
    return `${c}-${String(n1).padStart(2, "0")}-${String(n2).padStart(2, "0")}`;
  }

  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    const d = String(parsed.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  return "";
}

export function getFollowUpStatus(nextFollowUpDate, stage) {
  if (isDisqualifiedStage(stage)) return "none";
  const iso = normalizeDateToIso(nextFollowUpDate);
  if (!iso) return "none";
  const today = getTodayIso();
  if (iso < today) return "overdue";
  if (iso === today) return "today";
  return "upcoming";
}
