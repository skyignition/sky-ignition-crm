export function extractFirstName(decisionMaker) {
  const raw = String(decisionMaker || "").trim();
  if (!raw) return "";
  // Strip common honorifics and split off title after separators (-, —, |, ,, ()
  const namePart = raw.split(/\s*[—–\-|,(]\s*/)[0].trim();
  const tokens = namePart.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "";
  const honorifics = new Set(["mr", "mr.", "mrs", "mrs.", "ms", "ms.", "dr", "dr."]);
  if (tokens.length > 1 && honorifics.has(tokens[0].toLowerCase())) {
    return tokens[1];
  }
  return tokens[0];
}

export const OUTREACH_SCRIPTS = [
  {
    id: "stage-1",
    stageNumber: "Stage 1",
    title: "Blank Connection Request",
    targetTrack: "Both Tracks (Track A & B)",
    trackFilterKey: "both",
    timing: "Day 1 (Tue–Thu, 8–10 AM UK time / 1–3 PM PKT)",
    isGuidanceOnly: true,
    guidanceHeadline: "Send a BLANK connection request (no note) for the highest acceptance rate (55%–68%).",
    guidanceDetail:
      "Only attach a 1-line zero-pitch note (<180 chars) if you genuinely commented on a recent post of theirs within the last 48 hours.",
    optionalNoteLabel: "Optional 1-Line Post-Comment Note (<180 chars)",
    template:
      "Hey [First Name] — enjoyed your recent post on LinkedIn and had a quick look at [Agency Name]. Would be great to connect.",
    tokens: ["First Name", "Agency Name"],
  },
  {
    id: "stage-2",
    stageNumber: "Stage 2",
    title: "DM #1 — Track A (Non-Technical Agencies)",
    targetTrack: "Track A - Non-Tech",
    trackFilterKey: "Track A - Non-Tech",
    timing: "2–4 hours after acceptance",
    isGuidanceOnly: false,
    template: `Hey [First Name], appreciate the connect!

Had a quick look at [Agency Name] — really strong work in [Core Niche] around [UK City]. One quick thing I noticed on your site: [Website Audit Hook 1].

Reason I'm reaching out: we run a quiet white-label web & AI engineering bench under NDA for UK agencies — helping non-tech teams ship client builds, landing systems, and custom integrations without hiring full-time devs or giving up margin.

No pitch at all — just curious if you ever get client overflow on the dev/build side where a UK-hours engineering pod would be handy?`,
    tokens: [
      "First Name",
      "Agency Name",
      "Core Niche",
      "UK City",
      "Website Audit Hook 1",
    ],
  },
  {
    id: "stage-3",
    stageNumber: "Stage 3",
    title: "DM #1 — Track B (Boutique Dev / Tech Studios)",
    targetTrack: "Track B - Boutique Dev",
    trackFilterKey: "Track B - Boutique Dev",
    timing: "2–4 hours after acceptance",
    isGuidanceOnly: false,
    template: `Hey [First Name], thanks for connecting!

Took a look at [Agency Name]'s work out of [UK City] — super clean studio setup. Quick observation from your site: [Website Audit Hook 1].

We run a white-label engineering pod (Next.js, React, AI workflows) under strict NDA for boutique UK dev studios when sprint queues get tight or you want senior overflow capacity without adding permanent payroll.

Worth keeping on your radar for upcoming client sprints, or are you fully covered in-house at the moment?`,
    tokens: ["First Name", "Agency Name", "UK City", "Website Audit Hook 1"],
  },
  {
    id: "stage-4",
    stageNumber: "Stage 4",
    title: "Follow-Up #1 — Teaser Audit / Demo Value Bump",
    targetTrack: "Both Tracks (Track A & B)",
    trackFilterKey: "both",
    timing: "Day 4 (3 days after DM #1 if no reply)",
    isGuidanceOnly: false,
    template: `Hey [First Name] — quick follow-up so this doesn't get buried.

Alongside [Website Audit Hook 1], I also spotted a second quick win for [Agency Name]: [Website Audit Hook 2].

If it's useful, you can see how we structure white-label builds & live demos over at skyignitionlabs.com — happy to record a 2-min teardown or send over a sample sprint sheet if you ever need backup capacity. Either way, wishing you a strong week!`,
    tokens: [
      "First Name",
      "Website Audit Hook 1",
      "Agency Name",
      "Website Audit Hook 2",
    ],
  },
  {
    id: "stage-5",
    stageNumber: "Stage 5",
    title: "Discovery Call Transition",
    targetTrack: "Both Tracks (Track A & B)",
    trackFilterKey: "both",
    timing: "Immediately after a curious/positive reply",
    isGuidanceOnly: false,
    hasCallSlotInputs: true,
    template: `Awesome [First Name] — appreciate the reply!

Easiest way to see if we're a fit as a quiet backup pod for [Agency Name] is a quick 15-min walkthrough (zero fluff, we'll show live architecture + how our NDA white-label workflow runs).

Would [Day] at [Time UK] work on your end? Happy to send a calendar invite over — or let me know another slot that suits better.`,
    tokens: ["First Name", "Agency Name", "Day", "Time UK"],
  },
];

export const EXECUTION_SOPS = [
  {
    number: "01",
    title: "Personalization Tokens",
    accent: "sky",
    body: "Always replace [First Name], [Agency Name], [Core Niche], [UK City], and [Website Audit Hook 1 & 2] with exact values from Google Sheets. Never leave raw brackets in sent messages. Audit hooks must be factual, non-offensive observations.",
  },
  {
    number: "02",
    title: "Voice & Positioning",
    accent: "brand",
    body: "Quiet white-label engineering bench under NDA. Peer-to-peer tone. Never pitch generic dev services or sound like mass spam. Position as a flexible UK-hours engineering pod focused on protecting agency margins and handling client overflow.",
  },
  {
    number: "03",
    title: "Speed-to-Lead SOP",
    accent: "emerald",
    body: "Reply to any curious or positive inbound response within 15 minutes during UK working hours (1 PM – 6 PM PKT). Offer 2 specific slots for a 15-min call. Log every stage update immediately in the CRM / Google Sheet.",
  },
];

export function buildTokenMap(lead, callDay, callTime) {
  return {
    "First Name": lead ? extractFirstName(lead.decisionMaker) : "",
    "Agency Name": lead?.agencyName?.trim() || "",
    "Core Niche": lead?.coreNiche?.trim() || "",
    "UK City": lead?.ukCity?.trim() || "",
    "Website Audit Hook 1": lead?.auditHook1?.trim() || "",
    "Website Audit Hook 2": lead?.auditHook2?.trim() || "",
    Day: (callDay || "").trim(),
    "Time UK": (callTime || "").trim(),
  };
}

export function resolvePlainScript(template, tokenMap) {
  return template.replace(/\[([^\]]+)\]/g, (full, tokenName) => {
    const val = tokenMap[tokenName];
    return val ? val : full;
  });
}

export function getMissingTokens(tokens, tokenMap) {
  return (tokens || []).filter((t) => !tokenMap[t]);
}
