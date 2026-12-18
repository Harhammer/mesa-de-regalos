/**
 * Backend for the gift registry: a Google Sheet that records every gift.
 *
 * Setup:
 * 1. Create a new Google Sheet, then Extensions > Apps Script, paste this file.
 * 2. Deploy > New deployment > Web app: execute as "Me", access "Anyone".
 * 3. Copy the web app URL into CONFIG.apiUrl in index.html.
 *
 * Sheet "Regalos" columns: date, itemId, itemName, parts, amount, name, message, method, paid
 * Tick "paid" by hand once the money arrived. Delete a row to free a gift again.
 */

const SHEET_NAME = "Regalos";
const HEADER = ["date", "itemId", "itemName", "parts", "amount", "name", "message", "method", "paid"];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
  }
  return sh;
}

function taken_() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const taken = {};
  for (const r of rows) {
    if (!r[1]) continue;
    taken[r[1]] = (taken[r[1]] || 0) + Number(r[3] || 0);
  }
  return taken;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return json_({ taken: taken_() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const g = JSON.parse(e.postData.contents);
    const parts = Number(g.parts);
    const maxParts = Number(g.maxParts);
    if (!g.itemId || !g.name || !(parts >= 1) || !(maxParts >= 1)) {
      return json_({ ok: false, error: "invalid" });
    }
    const taken = taken_();
    if ((taken[g.itemId] || 0) + parts > maxParts) {
      return json_({ ok: false, error: "taken", taken: taken });
    }
    // strip leading = + - @ so guest input is never run as a formula
    const clean = s => String(s || "").slice(0, 500).replace(/^[=+\-@]+/, "");
    sheet_().appendRow([new Date(), clean(g.itemId), clean(g.itemName), parts, Number(g.amount) || 0,
                        clean(g.name), clean(g.message), clean(g.method), false]);
    taken[g.itemId] = (taken[g.itemId] || 0) + parts;
    return json_({ ok: true, taken: taken });
  } finally {
    lock.releaseLock();
  }
}
