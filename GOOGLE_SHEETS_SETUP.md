# Connecting the Booking Page to Google Sheets (5 Minutes)

The booking page (`book.html`) works immediately in **Demo Mode** (storing test bookings in your browser). Follow these steps to connect it to a real Google Sheet with **live double-booking prevention** and **optional email confirmations**.

---

## Step 1: Create the Google Sheet
1. Go to [sheets.new](https://sheets.new) while signed into the Google account that should manage clinic bookings.
2. Name the spreadsheet: **`Belly Balance Appointments`**.

## Step 2: Add the Apps Script Backend
1. In your new Google Sheet, click **Extensions → Apps Script**.
2. Delete any starter code (`function myFunction() {}`) inside `Code.gs`.
3. Open [`google-apps-script/Code.gs`](google-apps-script/Code.gs) from this project, copy **everything**, and paste it into the Apps Script editor.
4. At the top of `Code.gs`, verify/update:
   - `DOCTOR_EMAIL` (currently `dradwitajoshi@gmail.com`)
   - `CLINIC_PHONE` (currently `+91 77579 65397`)
   - `SEND_DOCTOR_EMAIL` / `SEND_PATIENT_EMAIL` (`true` or `false`)
5. Click the **Save** icon (`Ctrl+S`).

## Step 3: Format the Sheet Automatically
1. In the Apps Script toolbar dropdown (next to *Debug*), select **`setupSheet`**.
2. Click **Run**.
3. Google will ask for permission the first time: click **Review permissions → Choose your account → Advanced → Go to Untitled project (unsafe) → Allow**.
4. Switch back to your Google Sheet tab — you will see a formatted **`Appointments`** sheet with styled headers, frozen top row, status dropdowns (`Confirmed`, `Completed`, `Rescheduled`, `Cancelled`, `No-Show`), and color formatting.

## Step 4: Deploy as a Web App
1. Back in the Apps Script editor, click **Deploy → New deployment**.
2. Click the gear icon next to *Select type* → choose **Web app**.
3. Set:
   - **Description:** `Belly Balance Booking API`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` *(required so patients can submit bookings without logging in)*
4. Click **Deploy**.
5. Copy the generated **Web app URL** (it ends in `/exec`).

## Step 5: Connect the Website
1. Open [`js/config.js`](js/config.js).
2. Paste your copied URL into `googleScriptUrl`:
   ```js
   googleScriptUrl: "https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec",
   ```
3. Save the file and reload `book.html`.
   - The yellow **Demo Mode** banner will automatically disappear.
   - Submit a test booking — it should appear inside your **`Appointments`** Google Sheet within 1–2 seconds!
   - Refresh `book.html` and check the same date — the slot you just booked will now appear crossed out / unavailable automatically.

---

## Managing Appointments in Google Sheets
- **Cancel a booking to reopen the slot:** Change its **Status** dropdown to `Cancelled`. The website immediately makes that time slot bookable again.
- **Add a phone/walk-in booking manually:** Just type the row into the `Appointments` sheet with Date formatted as `YYYY-MM-DD` (e.g., `2026-12-24`), exact Time Slot label (e.g., `11:00 AM`), and Status `Confirmed` — the website will block that slot automatically!
- **Need to update `Code.gs` later?** Save your edits, then click **Deploy → Manage deployments → Edit (pencil) → New version → Deploy** so the same `/exec` URL picks up your changes.
