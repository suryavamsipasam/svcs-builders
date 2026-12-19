# Saving enquiries to a Google Sheet

Both enquiry forms (Contact and Land Partnership) open WhatsApp with the visitor's
details. If the visitor never presses **Send**, the enquiry is lost. With this
setup, every form submission is **also** saved as a new row in a Google Sheet.

Takes about 10 minutes. No server or paid service needed.

## 1. Create the sheet

1. Create a new Google Sheet, e.g. "SVCS Website Leads".
2. Leave it empty. The script adds the header row automatically.

## 2. Add the script

1. In the sheet: **Extensions → Apps Script**.
2. Delete what is there and paste:

```javascript
const COLUMNS = [
  'submittedAt', 'type', 'name', 'phone', 'email', 'interest', 'message',
  'landLocation', 'landExtent', 'roadWidth', 'landFacing', 'page',
];

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);

  const data = JSON.parse(e.postData.contents || '{}');
  // Prefix with ' so Sheets doesn't treat user input as a formula
  const safe = (v) => (v === undefined || v === null ? '' : "'" + String(v).slice(0, 2000));
  sheet.appendRow(COLUMNS.map((c) => (c === 'submittedAt' ? new Date() : safe(data[c]))));

  // Optional: email yourself on every new lead (uncomment and set the address)
  // MailApp.sendEmail('you@example.com', 'New website lead: ' + (data.name || ''),
  //   JSON.stringify(data, null, 2));

  return ContentService.createTextOutput('ok');
}
```

3. Click **Deploy → New deployment**, choose type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**, approve the permissions, and copy the **Web app URL**
   (looks like `https://script.google.com/macros/s/AKfy.../exec`).

## 3. Connect the website

Create a file named `.env.local` in the project root (it is git-ignored) with:

```
REACT_APP_LEAD_WEBHOOK_URL=https://script.google.com/macros/s/AKfy.../exec
```

Restart `npm start` (or rebuild for production). Submit a test enquiry; a row
should appear in the sheet within a few seconds.

When set, the success message also tells visitors their details were saved.

## Optional: Google Analytics

To see visits, WhatsApp/call clicks, flat enquiries and language changes,
create a GA4 property and add its Measurement ID to `.env.local`:

```
REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

Events sent: `whatsapp_click`, `phone_call_click`, `map_directions_click`,
`generate_lead`, `unit_select`, `unit_enquiry`, `project_tab_view`, `share`,
`brochure_download`, `language_change`, plus page views.
