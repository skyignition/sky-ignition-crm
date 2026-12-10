import { NextResponse } from "next/server";
import { verifyApiRequest } from "@/lib/auth";
import {
  getSheetsConfigStatus,
  fetchAllLeads,
  updateLeadInSheet,
  appendLeadToSheet,
} from "@/lib/googleSheets";

export const dynamic = "force-dynamic";

function unauthorizedResponse() {
  return NextResponse.json(
    { error: "Unauthorized" },
    { status: 401, headers: { "Cache-Control": "no-store" } }
  );
}

export async function GET(request) {
  if (!verifyApiRequest(request)) {
    return unauthorizedResponse();
  }

  const config = getSheetsConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        configured: false,
        missing: config.missing,
        leads: [],
        sheetTitle: null,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const data = await fetchAllLeads();
    return NextResponse.json(
      {
        configured: true,
        ...data,
        syncedAt: new Date().toISOString(),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[GET /api/sheets] Error:", error);
    return NextResponse.json(
      {
        configured: true,
        error: error?.message || "Failed to fetch leads from Google Sheets.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PATCH(request) {
  if (!verifyApiRequest(request)) {
    return unauthorizedResponse();
  }

  const config = getSheetsConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        error: `Google Sheets is not configured. Missing: ${config.missing.join(", ")}`,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const body = await request.json();
    const { rowIndex, updates } = body || {};

    if (!rowIndex || !updates || typeof updates !== "object") {
      return NextResponse.json(
        { error: "Missing required fields: rowIndex and updates." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const updatedLead = await updateLeadInSheet(rowIndex, updates);
    return NextResponse.json(
      {
        lead: updatedLead,
        syncedAt: new Date().toISOString(),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[PATCH /api/sheets] Error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to update lead in Google Sheets." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request) {
  if (!verifyApiRequest(request)) {
    return unauthorizedResponse();
  }

  const config = getSheetsConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        error: `Google Sheets is not configured. Missing: ${config.missing.join(", ")}`,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const body = await request.json();
    const { lead } = body || {};

    if (!lead || typeof lead !== "object" || !String(lead.agencyName || "").trim()) {
      return NextResponse.json(
        { error: "Agency Name is required to add a new lead." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const createdLead = await appendLeadToSheet(lead);
    return NextResponse.json(
      {
        lead: createdLead,
        syncedAt: new Date().toISOString(),
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[POST /api/sheets] Error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to append lead to Google Sheets." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
