# Sky Ignition Labs — Internal B2B Agency CRM

Private, internal B2B Agency CRM built with **Next.js (App Router), React, JavaScript (JSX), and Tailwind CSS**, synced 1:1 with **Google Sheets** as the single source of truth.

## 1. Environment Setup (`.env.local`)

A 96-character random `CRM_ACCESS_KEY` has already been generated in `.env.local`. Add your Google Sheets Service Account credentials:

```env
CRM_ACCESS_KEY=<generated-96-char-key>

GOOGLE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID=your-google-spreadsheet-id

# Optional: tab name (defaults to the first tab in the spreadsheet)
GOOGLE_SHEET_NAME=
```

### Connecting Google Sheets
1. Create a Google Cloud Service Account and enable the **Google Sheets API**.
2. Generate a JSON key and copy `client_email` and `private_key` into `.env.local`.
3. Open your Google Sheet and click **Share** → add the `GOOGLE_CLIENT_EMAIL` with **Editor** access.
4. Copy the Sheet ID from the URL (`https://docs.google.com/spreadsheets/d/<GOOGLE_SHEET_ID>/edit`) into `.env.local`.

## 2. Running Locally

```bash
npm run dev
```

Open your private shareable link (the key is stored in `.env.local`):

```text
http://localhost:3000/?key=<CRM_ACCESS_KEY>
```

The middleware sets an `HttpOnly`, `SameSite=Lax` (`Secure` in HTTPS/production) session cookie and redirects to `/` so the key is stripped from the browser URL. Any unauthenticated request returns `404` on pages and `401` on `/api/*`.

## 3. Exact 18-Column Sheet Mapping (`A`–`R`)
1. `Lead #`
2. `Assigned Owner` (`Faizan`, `Talha`)
3. `Agency Name`
4. `Website URL`
5. `UK City`
6. `Est. Headcount`
7. `Track` (`Track A - Non-Tech`, `Track B - Boutique Dev`)
8. `Core Niche`
9. `Decision-Maker Name & Title`
10. `Decision-Maker LinkedIn URL`
11. `Website Audit Hook 1`
12. `Website Audit Hook 2`
13. `Active Growth Signal`
14. `White-Label Pitch Angle`
15. `LinkedIn Stage`
16. `Last Touch Date`
17. `Next Follow-Up Date`
18. `Notes / Conversation Log`
