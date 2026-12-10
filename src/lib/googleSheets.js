import { google } from "googleapis";
import { SHEET_COLUMNS } from "@/lib/constants";

let cachedSheetTitle = null;
let cachedSheetTitleAt = 0;
const TITLE_CACHE_TTL_MS = 5 * 60 * 1000;

export function getSheetsConfigStatus() {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL?.trim() || "";
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.trim() || "";
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim() || "";

  const missing = [];
  if (!clientEmail) missing.push("GOOGLE_CLIENT_EMAIL");
  if (!privateKey) missing.push("GOOGLE_PRIVATE_KEY");
  if (!sheetId) missing.push("GOOGLE_SHEET_ID");

  return {
    configured: missing.length === 0,
    missing,
    clientEmail,
    sheetId,
  };
}

function getSheetsClient() {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL?.trim();
  const rawPrivateKey = process.env.GOOGLE_PRIVATE_KEY || "";
  const privateKey = rawPrivateKey.replace(/\\n/g, "\n").trim();

  if (!clientEmail || !privateKey) {
    throw new Error("Google Sheets service account credentials are not configured.");
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

function escapeSheetTitle(title) {
  return `'${String(title).replace(/'/g, "''")}'`;
}

async function resolveSheetTitle(sheets, spreadsheetId) {
  const configuredName = process.env.GOOGLE_SHEET_NAME?.trim();
  if (configuredName) return configuredName;

  const now = Date.now();
  if (cachedSheetTitle && now - cachedSheetTitleAt < TITLE_CACHE_TTL_MS) {
    return cachedSheetTitle;
  }

  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets(properties(title))",
  });

  const firstTitle = meta.data.sheets?.[0]?.properties?.title || "Sheet1";
  cachedSheetTitle = firstTitle;
  cachedSheetTitleAt = now;
  return firstTitle;
}

function rowArrayToLead(rowValues, rowIndex) {
  const lead = { rowIndex };
  for (let i = 0; i < SHEET_COLUMNS.length; i++) {
    const col = SHEET_COLUMNS[i];
    lead[col.key] = rowValues[i] !== undefined && rowValues[i] !== null ? String(rowValues[i]) : "";
  }
  return lead;
}

function leadToRowArray(lead) {
  return SHEET_COLUMNS.map((col) => {
    const val = lead[col.key];
    return val !== undefined && val !== null ? String(val) : "";
  });
}

export async function fetchAllLeads() {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID?.trim();
  const sheets = getSheetsClient();
  const sheetTitle = await resolveSheetTitle(sheets, spreadsheetId);
  const range = `${escapeSheetTitle(sheetTitle)}!A1:R`;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
    valueRenderOption: "FORMATTED_VALUE",
  });

  const rows = response.data.values || [];
  const headers = rows[0] || SHEET_COLUMNS.map((c) => c.header);
  const leads = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i] || [];
    const hasAnyValue = row.some((cell) => String(cell || "").trim() !== "");
    if (!hasAnyValue) continue;
    leads.push(rowArrayToLead(row, i + 1)); // 1-based Sheets row index
  }

  return {
    leads,
    headers,
    sheetTitle,
    spreadsheetId,
  };
}

export async function updateLeadInSheet(rowIndex, updates) {
  const numericRow = Number(rowIndex);
  if (!Number.isInteger(numericRow) || numericRow < 2) {
    throw new Error("Invalid rowIndex. Must be an integer >= 2.");
  }

  const spreadsheetId = process.env.GOOGLE_SHEET_ID?.trim();
  const sheets = getSheetsClient();
  const sheetTitle = await resolveSheetTitle(sheets, spreadsheetId);
  const rowRange = `${escapeSheetTitle(sheetTitle)}!A${numericRow}:R${numericRow}`;

  const currentRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: rowRange,
    valueRenderOption: "FORMATTED_VALUE",
  });

  const currentRow = currentRes.data.values?.[0] || [];
  const existingLead = rowArrayToLead(currentRow, numericRow);

  const mergedLead = { ...existingLead };
  for (const col of SHEET_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(updates, col.key)) {
      mergedLead[col.key] = updates[col.key] !== undefined && updates[col.key] !== null
        ? String(updates[col.key])
        : "";
    }
  }

  const nextRowValues = leadToRowArray(mergedLead);

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: rowRange,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [nextRowValues],
    },
  });

  return mergedLead;
}

export async function appendLeadToSheet(leadInput) {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID?.trim();
  const sheets = getSheetsClient();
  const sheetTitle = await resolveSheetTitle(sheets, spreadsheetId);
  const tableRange = `${escapeSheetTitle(sheetTitle)}!A1:R`;

  // Auto-compute Lead # if omitted
  let leadNumber = String(leadInput.leadNumber || "").trim();
  if (!leadNumber) {
    const colARes = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${escapeSheetTitle(sheetTitle)}!A2:A`,
      valueRenderOption: "FORMATTED_VALUE",
    });
    const colA = colARes.data.values || [];
    let maxNum = 0;
    for (const [val] of colA) {
      const parsed = parseInt(String(val || "").replace(/[^\d]/g, ""), 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
    leadNumber = String(maxNum + 1);
  }

  const newLeadData = {
    ...leadInput,
    leadNumber,
  };
  const rowArray = leadToRowArray(newLeadData);

  const appendRes = await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: tableRange,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [rowArray],
    },
  });

  const updatedRange = appendRes.data.updates?.updatedRange || "";
  const rowMatch = updatedRange.match(/!A(\d+):/i) || updatedRange.match(/(\d+)(?::[A-Z]+\d+)?$/i);
  const rowIndex = rowMatch ? parseInt(rowMatch[1], 10) : -1;

  return rowArrayToLead(rowArray, rowIndex);
}
