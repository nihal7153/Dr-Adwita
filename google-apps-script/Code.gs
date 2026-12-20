/**
 * Belly Balance — Google Sheets Appointment Booking Backend
 * ---------------------------------------------------------
 * Paste this entire script into Extensions -> Apps Script
 * inside your Google Sheet, run `setupSheet()` once, then
 * Deploy -> New deployment -> Web app (Execute as: Me,
 * Who has access: Anyone).
 */

const CONFIG = {
  SHEET_NAME: "Appointments",
  CLINIC_NAME: "Belly Balance — Dr. Adwita Joshi (PT)",
  DOCTOR_EMAIL: "dradwitajoshi@gmail.com",
  CLINIC_ADDRESS:
    "Sakar Apartment, Shree Ganesh Time Square, Bhumkar Ghurge Marg, Bhumkar Nagar, Wakad, Pune – 411057",
  CLINIC_PHONE: "+91 77579 65397",

  // Toggle automatic confirmation emails on/off
  SEND_DOCTOR_EMAIL: true,
  SEND_PATIENT_EMAIL: true
};

const HEADERS = [
  "Booking Ref",
  "Submitted At",
  "Status",
  "Appointment Date",
  "Time Slot",
  "Program",
  "Duration",
  "Mode",
  "Patient Name",
  "Phone / WhatsApp",
  "Email",
  "Current Stage",
  "Concern / Notes",
  "Source"
];

/**
 * Run this function ONCE from the Apps Script editor to create
 * and neatly format the Appointments sheet with status dropdowns.
 */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  }

  // Write headers
  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange.setValues([HEADERS]);
  headerRange
    .setBackground("#2D4A3E")
    .setFontColor("#FFFDF9")
    .setFontWeight("bold")
    .setHorizontalAlignment("left")
    .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 36);
  sheet.setFrozenRows(1);

  // Comfortable column widths
  const widths = [165, 160, 125, 130, 110, 220, 90, 115, 180, 150, 220, 190, 280, 130];
  widths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));

  // Add Status dropdown validation for rows 2..1000
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Confirmed", "Completed", "Rescheduled", "Cancelled", "No-Show"], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange("C2:C1000").setDataValidation(statusRule);

  // Conditional formatting for Status column
  const statusRange = sheet.getRange("C2:C1000");
  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("Confirmed")
      .setBackground("#E7F4EC")
      .setFontColor("#256445")
      .setRanges([statusRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("Completed")
      .setBackground("#E6EEF8")
      .setFontColor("#1F4B80")
      .setRanges([statusRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("Rescheduled")
      .setBackground("#FCF3E3")
      .setFontColor("#7D5417")
      .setRanges([statusRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo("Cancelled")
      .setBackground("#FCEEED")
      .setFontColor("#B4423B")
      .setRanges([statusRange])
      .build()
  ];
  sheet.setConditionalFormatRules(rules);

  // Store Appointment Date as plain text YYYY-MM-DD to avoid timezone shifts
  sheet.getRange("D2:D1000").setNumberFormat("@");

  // Enable basic filter
  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, 1, HEADERS.length).createFilter();
  }
}

/**
 * GET endpoint: returns booked time slots for a given date.
 * Example: ?action=slots&date=2026-12-22
 */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "health";

    if (action === "slots") {
      const date = (e.parameter.date || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return jsonResponse({ status: "error", message: "Invalid date format (expected YYYY-MM-DD)." });
      }
      const bookedSlots = getBookedSlotsForDate_(date);
      return jsonResponse({ status: "success", date: date, bookedSlots: bookedSlots });
    }

    return jsonResponse({
      status: "success",
      service: CONFIG.CLINIC_NAME,
      message: "Booking API is online."
    });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.message });
  }
}

/**
 * POST endpoint: validates, checks for slot conflicts inside a lock,
 * appends the booking row, and optionally sends confirmation emails.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const raw = (e && e.postData && e.postData.contents) || "{}";
    const data = JSON.parse(raw);

    // Basic validation
    const required = ["date", "time", "service", "name", "phone", "email"];
    for (let i = 0; i < required.length; i++) {
      const field = required[i];
      if (!data[field] || String(data[field]).trim() === "") {
        return jsonResponse({
          status: "error",
          message: "Missing required field: " + field
        });
      }
    }

    const sheet = getOrCreateSheet_();
    const date = String(data.date).trim();
    const time = String(data.time).trim();

    // Reject duplicate active bookings for the exact same date & time slot
    const bookedSlots = getBookedSlotsForDate_(date);
    if (bookedSlots.indexOf(time) !== -1) {
      return jsonResponse({
        status: "error",
        code: "SLOT_TAKEN",
        message: "Sorry, " + time + " on " + date + " was just booked. Please pick another slot."
      });
    }

    const bookingRef =
      data.bookingRef ||
      "BB-" + date.replace(/-/g, "") + "-" + Math.floor(1000 + Math.random() * 9000);
    const submittedAt = Utilities.formatDate(
      new Date(),
      "Asia/Kolkata",
      "dd MMM yyyy, hh:mm a"
    );

    const row = [
      bookingRef,
      submittedAt,
      "Confirmed",
      "'" + date, // Force literal YYYY-MM-DD text
      time,
      sanitize_(data.service),
      sanitize_(data.duration || "45 min"),
      sanitize_(data.mode || "In-Clinic"),
      sanitize_(data.name),
      "'" + sanitize_(data.phone), // Preserve leading +91
      sanitize_(data.email),
      sanitize_(data.stage || "Not specified"),
      sanitize_(data.notes || ""),
      sanitize_(data.source || "website")
    ];

    sheet.appendRow(row);

    // Optional email alerts (wrapped safely so email quota issues never fail a saved booking)
    try {
      sendEmails_(Object.assign({}, data, { bookingRef: bookingRef }));
    } catch (mailErr) {
      Logger.log("Email notification skipped: " + mailErr.message);
    }

    return jsonResponse({
      status: "success",
      bookingRef: bookingRef,
      message: "Appointment saved to Google Sheet."
    });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.message });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

/* ---------------- Internal Helpers ---------------- */

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    setupSheet();
    sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  }
  return sheet;
}

function getBookedSlotsForDate_(targetDate) {
  const sheet = getOrCreateSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  // Columns C (Status), D (Appointment Date), E (Time Slot)
  const values = sheet.getRange(2, 3, lastRow - 1, 3).getDisplayValues();
  const booked = [];

  for (let i = 0; i < values.length; i++) {
    const status = String(values[i][0] || "").trim().toLowerCase();
    const rowDate = String(values[i][1] || "").trim().replace(/^'/, "");
    const rowTime = String(values[i][2] || "").trim();

    if (rowDate === targetDate && status !== "cancelled" && rowTime) {
      booked.push(rowTime);
    }
  }
  return booked;
}

function sendEmails_(booking) {
  const locationLine =
    booking.mode === "In-Clinic"
      ? CONFIG.CLINIC_ADDRESS
      : "Online Video Consultation (meeting link will be shared prior to your session)";

  if (CONFIG.SEND_DOCTOR_EMAIL && CONFIG.DOCTOR_EMAIL) {
    MailApp.sendEmail({
      to: CONFIG.DOCTOR_EMAIL,
      subject: "New Booking: " + booking.name + " (" + booking.date + " · " + booking.time + ")",
      body:
        "A new appointment has been booked on the Belly Balance website.\n\n" +
        "Ref: " + booking.bookingRef + "\n" +
        "Program: " + booking.service + "\n" +
        "Mode: " + booking.mode + "\n" +
        "Date & Time: " + booking.date + " at " + booking.time + " IST\n" +
        "Patient: " + booking.name + "\n" +
        "Phone / WhatsApp: " + booking.phone + "\n" +
        "Email: " + booking.email + "\n" +
        "Stage: " + (booking.stage || "Not specified") + "\n" +
        "Notes: " + (booking.notes || "None") + "\n"
    });
  }

  if (CONFIG.SEND_PATIENT_EMAIL && booking.email) {
    MailApp.sendEmail({
      to: booking.email,
      subject: "Appointment Confirmed — " + CONFIG.CLINIC_NAME + " (" + booking.bookingRef + ")",
      body:
        "Hi " + booking.name + ",\n\n" +
        "Your appointment with " + CONFIG.CLINIC_NAME + " has been reserved.\n\n" +
        "Booking Reference: " + booking.bookingRef + "\n" +
        "Program: " + booking.service + " (" + (booking.duration || "45 min") + ")\n" +
        "Mode: " + booking.mode + "\n" +
        "Date & Time: " + booking.date + " at " + booking.time + " IST\n" +
        "Location: " + locationLine + "\n\n" +
        "Need to reschedule or have a quick question? Call or WhatsApp us at " +
        CONFIG.CLINIC_PHONE + ".\n\n" +
        "Warm regards,\n" +
        CONFIG.CLINIC_NAME
    });
  }
}

/** Prevent spreadsheet formula injection from user-supplied text. */
function sanitize_(val) {
  const s = String(val == null ? "" : val).trim();
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
