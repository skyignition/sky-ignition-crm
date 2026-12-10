import {
  FUNNEL_STAGES,
  PRIORITY_UK_HUBS,
  resolveCanonicalStage,
} from "@/lib/constants";

function safePct(numerator, denominator) {
  if (!denominator || denominator <= 0) return null;
  return (numerator / denominator) * 100;
}

export function formatPct(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "0.0%";
  }
  return `${value.toFixed(1)}%`;
}

function summarizeLeads(list) {
  let totalLeads = list.length;
  let invitesSent = 0;
  let accepted = 0;
  let dmsSent = 0;
  let positiveReplies = 0;
  let callsBooked = 0;
  let pilotsWon = 0;
  let disqualified = 0;

  for (const lead of list) {
    const { rank } = resolveCanonicalStage(lead.linkedinStage);
    if (rank === 10) {
      disqualified++;
      continue;
    }
    if (rank >= 2) invitesSent++;
    if (rank >= 3) accepted++;
    if (rank >= 4) dmsSent++;
    if (rank >= 7) positiveReplies++;
    if (rank >= 8) callsBooked++;
    if (rank >= 9) pilotsWon++;
  }

  const acceptanceRate = safePct(accepted, invitesSent);
  const replyRate = safePct(positiveReplies, dmsSent);
  const bookingRate = safePct(callsBooked, invitesSent);

  return {
    totalLeads,
    invitesSent,
    accepted,
    acceptanceRate,
    dmsSent,
    positiveReplies,
    replyRate,
    callsBooked,
    bookingRate,
    pilotsWon,
    disqualified,
  };
}

function normalizeOwner(rawOwner) {
  const o = (rawOwner || "").trim().toLowerCase();
  if (o === "faizan") return "Faizan";
  if (o === "talha") return "Talha";
  return "Unassigned";
}

function normalizeTrack(rawTrack) {
  const t = (rawTrack || "").trim().toLowerCase();
  if (t.includes("track a") || t.includes("non-tech")) return "Track A - Non-Tech";
  if (t.includes("track b") || t.includes("boutique")) return "Track B - Boutique Dev";
  return "Other";
}

export function computeCommandCenterAnalytics(allLeads, ownerFilter = "Combined") {
  const scopedLeads =
    ownerFilter === "Combined"
      ? allLeads
      : allLeads.filter((l) => normalizeOwner(l.assignedOwner) === ownerFilter);

  // 1. Executive KPIs (respects active owner filter)
  const kpis = summarizeLeads(scopedLeads);

  // 2. Co-Founder Performance Split (always computed from allLeads for comparison,
  //    or highlights active owner in UI)
  const ownerBuckets = {
    Faizan: [],
    Talha: [],
    Unassigned: [],
  };
  for (const lead of allLeads) {
    ownerBuckets[normalizeOwner(lead.assignedOwner)].push(lead);
  }

  const coFounderRows = [
    { label: "Faizan", ...summarizeLeads(ownerBuckets.Faizan) },
    { label: "Talha", ...summarizeLeads(ownerBuckets.Talha) },
    { label: "Unassigned", ...summarizeLeads(ownerBuckets.Unassigned) },
  ];
  const coFounderTotal = {
    label: "Total",
    ...summarizeLeads(allLeads),
  };

  // 3. Track Breakdown (respects ownerFilter)
  const trackALeads = scopedLeads.filter(
    (l) => normalizeTrack(l.track) === "Track A - Non-Tech"
  );
  const trackBLeads = scopedLeads.filter(
    (l) => normalizeTrack(l.track) === "Track B - Boutique Dev"
  );

  const trackRows = [
    {
      track: "Track A - Non-Tech",
      focus: "Branding, Paid Ads, SEO & Social Agencies",
      ...summarizeLeads(trackALeads),
    },
    {
      track: "Track B - Boutique Dev",
      focus: "1–10 Person Web Dev, AI & Software",
      ...summarizeLeads(trackBLeads),
    },
  ];
  const trackTotal = {
    track: "Total",
    focus: "Combined Pipeline",
    ...summarizeLeads(scopedLeads),
  };

  // 4. Priority UK Regional Hubs Breakdown (respects ownerFilter)
  const hubCitySet = new Set(PRIORITY_UK_HUBS.map((h) => h.city.toLowerCase()));
  const hubBuckets = new Map();
  for (const h of PRIORITY_UK_HUBS) {
    hubBuckets.set(h.city.toLowerCase(), []);
  }
  const otherHubLeads = [];

  for (const lead of scopedLeads) {
    const cityNorm = (lead.ukCity || "").trim().toLowerCase();
    let matchedKey = null;
    for (const key of hubCitySet) {
      if (cityNorm === key || cityNorm.includes(key)) {
        matchedKey = key;
        break;
      }
    }
    if (matchedKey) {
      hubBuckets.get(matchedKey).push(lead);
    } else {
      otherHubLeads.push(lead);
    }
  }

  const regionalHubRows = PRIORITY_UK_HUBS.map((hub) => {
    const bucket = hubBuckets.get(hub.city.toLowerCase()) || [];
    const summary = summarizeLeads(bucket);
    const trackACount = bucket.filter(
      (l) => normalizeTrack(l.track) === "Track A - Non-Tech"
    ).length;
    const trackBCount = bucket.filter(
      (l) => normalizeTrack(l.track) === "Track B - Boutique Dev"
    ).length;
    return {
      city: hub.city,
      filterValue: hub.city,
      focus: hub.focus,
      trackACount,
      trackBCount,
      ...summary,
    };
  });

  const otherSummary = summarizeLeads(otherHubLeads);
  regionalHubRows.push({
    city: "Other",
    filterValue: "__other__",
    focus: "Additional UK Regions",
    trackACount: otherHubLeads.filter(
      (l) => normalizeTrack(l.track) === "Track A - Non-Tech"
    ).length,
    trackBCount: otherHubLeads.filter(
      (l) => normalizeTrack(l.track) === "Track B - Boutique Dev"
    ).length,
    ...otherSummary,
  });

  const maxHubLeads = Math.max(
    1,
    ...regionalHubRows.map((row) => row.totalLeads)
  );

  const regionalHubTotal = {
    city: "Total",
    filterValue: "All",
    focus: "All UK Regions",
    trackACount: trackALeads.length,
    trackBCount: trackBLeads.length,
    ...summarizeLeads(scopedLeads),
  };

  // 5. LinkedIn Conversion Funnel (all 11 stages, respects ownerFilter)
  const stageCounts = new Array(FUNNEL_STAGES.length).fill(0);
  for (const lead of scopedLeads) {
    const { rank } = resolveCanonicalStage(lead.linkedinStage);
    stageCounts[rank] = (stageCounts[rank] || 0) + 1;
  }

  const totalPipelineCount = scopedLeads.length;
  const funnelRows = FUNNEL_STAGES.map((stage) => {
    const activeLeads = stageCounts[stage.rank] || 0;
    const pctOfPipeline = safePct(activeLeads, totalPipelineCount) || 0;

    // Cumulative In-Funnel: for stages 0..9, all non-disqualified leads at or past this stage
    let cumulativeInFunnel = activeLeads;
    if (stage.rank <= 9) {
      cumulativeInFunnel = 0;
      for (let r = stage.rank; r <= 9; r++) {
        cumulativeInFunnel += stageCounts[r] || 0;
      }
    }

    return {
      ...stage,
      activeLeads,
      pctOfPipeline,
      cumulativeInFunnel,
    };
  });

  return {
    kpis,
    coFounderRows,
    coFounderTotal,
    trackRows,
    trackTotal,
    regionalHubRows,
    regionalHubTotal,
    maxHubLeads,
    funnelRows,
  };
}
