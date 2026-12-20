/**
 * Belly Balance — Appointment Booking Engine (Google Sheets + Demo Mode)
 * ----------------------------------------------------------------------
 * When CLINIC_CONFIG.googleScriptUrl is empty, bookings run in Demo Mode
 * using localStorage so double-booking checks and confirmation receipts
 * work immediately during preview. Once the Google Apps Script Web App
 * URL is pasted in js/config.js, every booking syncs live with Google Sheets.
 */
(function () {
  "use strict";

  const cfg = window.CLINIC_CONFIG;
  if (!cfg) return;

  const STORAGE_KEY = "belly_balance_demo_bookings_v1";
  const isLive = Boolean(cfg.googleScriptUrl && cfg.googleScriptUrl.trim().startsWith("http"));

  /* Elements */
  const demoBanner = document.getElementById("demo-banner");
  const serviceOptionsEl = document.getElementById("service-options");
  const modeButtons = document.querySelectorAll(".mode-btn");
  const dateStripEl = document.getElementById("date-strip");
  const dateInputEl = document.getElementById("booking-date-input");
  const slotStatusEl = document.getElementById("slot-status");
  const slotsContainerEl = document.getElementById("slots-container");
  const bookingForm = document.getElementById("booking-form");
  const errorBox = document.getElementById("booking-error");
  const submitBtn = document.getElementById("submit-booking-btn");
  const confirmView = document.getElementById("confirmation-view");

  /* Summary elements */
  const sumService = document.getElementById("sum-service");
  const sumDuration = document.getElementById("sum-duration");
  const sumMode = document.getElementById("sum-mode");
  const sumDate = document.getElementById("sum-date");
  const sumTime = document.getElementById("sum-time");
  const sumNote = document.getElementById("sum-note");

  /* State */
  const params = new URLSearchParams(window.location.search);
  const requestedServiceId = params.get("service");
  const defaultService =
    cfg.services.find((s) => s.id === requestedServiceId) || cfg.services[0];

  const state = {
    serviceId: defaultService.id,
    mode: "In-Clinic",
    date: "",
    time: "",
    bookedSlots: [],
    loadingSlots: false
  };

  if (isLive && demoBanner) {
    demoBanner.classList.add("is-hidden");
  }
  if (sumNote && cfg.firstVisitNote) {
    sumNote.textContent = cfg.firstVisitNote;
  }

  /* Helpers */
  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function parseISODate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDisplayDate(iso) {
    if (!iso) return "—";
    const d = parseISODate(iso);
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function isClosedDate(d) {
    return (cfg.closedWeekdays || [0]).includes(d.getDay());
  }

  function getSelectedService() {
    return cfg.services.find((s) => s.id === state.serviceId) || cfg.services[0];
  }

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.classList.add("is-visible");
    errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function clearError() {
    if (!errorBox) return;
    errorBox.textContent = "";
    errorBox.classList.remove("is-visible");
  }

  function generateBookingRef(isoDate) {
    const compact = isoDate.replace(/-/g, "");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `BB-${compact}-${rand}`;
  }

  function normalizePhone(raw) {
    return raw.replace(/[^\d+]/g, "").trim();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* LocalStorage helpers for Demo Mode */
  function readDemoBookings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveDemoBooking(record) {
    const all = readDemoBookings();
    all.push(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  }

  function getDemoBookedSlots(isoDate) {
    return readDemoBookings()
      .filter((b) => b.date === isoDate && b.status !== "Cancelled")
      .map((b) => b.time);
  }

  /* Convert slot label ("02:45 PM") to 24h hours/minutes */
  function parseTimeLabel(label) {
    const match = String(label).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return { hours: 10, minutes: 0 };
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3].toUpperCase();
    if (meridiem === "PM" && hours !== 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    return { hours, minutes };
  }

  function isSlotInPast(isoDate, slotLabel) {
    const now = new Date();
    if (isoDate !== toISODate(now)) return false;
    const { hours, minutes } = parseTimeLabel(slotLabel);
    const slotTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
    return slotTime.getTime() <= now.getTime() + 30 * 60 * 1000; // 30-min buffer
  }

  /* Render Services */
  function renderServices() {
    serviceOptionsEl.innerHTML = cfg.services
      .map((svc) => {
        const selected = svc.id === state.serviceId;
        return `
        <label class="service-option ${selected ? "is-selected" : ""}" data-service-id="${svc.id}">
          <input type="radio" name="service" value="${svc.id}" ${selected ? "checked" : ""} />
          <span class="service-option__check" aria-hidden="true">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
          <span class="service-option__title">${svc.name}</span>
          <span class="service-option__meta">${svc.duration} · ${svc.modes.join(" / ")}</span>
        </label>`;
      })
      .join("");

    serviceOptionsEl.querySelectorAll(".service-option").forEach((card) => {
      card.addEventListener("click", () => {
        state.serviceId = card.dataset.serviceId;
        renderServices();
        updateSummary();
      });
    });
  }

  /* Mode Toggle */
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mode = btn.dataset.mode;
      modeButtons.forEach((b) => {
        const active = b.dataset.mode === state.mode;
        b.classList.toggle("is-selected", active);
        b.setAttribute("aria-checked", String(active));
      });
      updateSummary();
    });
  });

  /* Build Open Dates Strip */
  function getUpcomingOpenDates(count) {
    const dates = [];
    const cursor = new Date();
    // If after 5:00 PM today, start showing from tomorrow
    if (cursor.getHours() >= 17) {
      cursor.setDate(cursor.getDate() + 1);
    }
    while (dates.length < count) {
      if (!isClosedDate(cursor)) {
        dates.push(new Date(cursor));
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return dates;
  }

  function renderDateStrip() {
    const openDates = getUpcomingOpenDates(cfg.bookingLookaheadDays || 14);
    const today = new Date();
    dateInputEl.min = toISODate(today);

    if (!state.date) {
      state.date = toISODate(openDates[0]);
    }
    dateInputEl.value = state.date;

    dateStripEl.innerHTML = openDates
      .map((d) => {
        const iso = toISODate(d);
        const day = d.toLocaleDateString("en-IN", { weekday: "short" });
        const mon = d.toLocaleDateString("en-IN", { month: "short" });
        return `
        <button type="button" class="date-chip ${iso === state.date ? "is-selected" : ""}" data-date="${iso}">
          <span class="date-chip__day">${day}</span>
          <span class="date-chip__num">${d.getDate()}</span>
          <span class="date-chip__mon">${mon}</span>
        </button>`;
      })
      .join("");

    dateStripEl.querySelectorAll(".date-chip").forEach((chip) => {
      chip.addEventListener("click", () => selectDate(chip.dataset.date));
    });
  }

  async function selectDate(isoDate) {
    if (!isoDate) return;
    const d = parseISODate(isoDate);
    if (isClosedDate(d)) {
      showError("Clinic is closed on Sundays. Please pick any day from Monday to Saturday.");
      dateInputEl.value = state.date;
      return;
    }
    clearError();
    state.date = isoDate;
    state.time = "";
    dateInputEl.value = isoDate;
    dateStripEl.querySelectorAll(".date-chip").forEach((chip) => {
      chip.classList.toggle("is-selected", chip.dataset.date === isoDate);
    });
    updateSummary();
    await loadSlotsForDate(isoDate);
  }

  dateInputEl.addEventListener("change", (e) => {
    const val = e.target.value;
    if (!val) return;
    const todayIso = toISODate(new Date());
    if (val < todayIso) {
      showError("Please select today or a future date.");
      dateInputEl.value = state.date;
      return;
    }
    selectDate(val);
  });

  /* Fetch Booked Slots (Live Google Sheets OR Demo Mode localStorage) */
  async function loadSlotsForDate(isoDate) {
    state.loadingSlots = true;
    slotStatusEl.innerHTML = `<span class="spinner spinner--dark" aria-hidden="true"></span> Checking live availability for ${formatDisplayDate(isoDate)}…`;
    slotsContainerEl.innerHTML = "";

    let booked = [];
    if (isLive) {
      try {
        const url = `${cfg.googleScriptUrl}?action=slots&date=${encodeURIComponent(isoDate)}&_t=${Date.now()}`;
        const res = await fetch(url, { method: "GET" });
        const data = await res.json();
        if (data && Array.isArray(data.bookedSlots)) {
          booked = data.bookedSlots;
        }
      } catch (err) {
        console.warn("Could not fetch live slots, showing default schedule:", err);
        slotStatusEl.textContent = "Showing standard schedule (live sync reconnecting)";
      }
    } else {
      await new Promise((r) => setTimeout(r, 180));
      booked = getDemoBookedSlots(isoDate);
    }

    state.bookedSlots = booked;
    state.loadingSlots = false;
    renderSlots();
  }

  function renderSlots() {
    const periods = ["Morning", "Afternoon", "Evening"];
    let availableCount = 0;

    slotsContainerEl.innerHTML = periods
      .map((period) => {
        const list = cfg.timeSlots.filter((s) => s.period === period);
        if (!list.length) return "";
        const buttons = list
          .map((slot) => {
            const booked = state.bookedSlots.includes(slot.time);
            const past = isSlotInPast(state.date, slot.time);
            const unavailable = booked || past;
            if (!unavailable) availableCount++;
            const selected = state.time === slot.time && !unavailable;
            return `<button type="button" class="slot-btn ${booked ? "is-booked" : ""} ${selected ? "is-selected" : ""}" data-time="${slot.time}" ${unavailable ? "disabled" : ""} title="${booked ? "Already booked" : past ? "Time passed" : "Select " + slot.time}">${slot.time}</button>`;
          })
          .join("");
        return `
        <div class="slot-group">
          <div class="slot-group__label">${period}</div>
          <div class="slot-grid">${buttons}</div>
        </div>`;
      })
      .join("");

    slotStatusEl.textContent =
      availableCount > 0
        ? `${availableCount} open slot${availableCount === 1 ? "" : "s"} on ${formatDisplayDate(state.date)}`
        : `No open slots left on ${formatDisplayDate(state.date)} — please try the next date.`;

    slotsContainerEl.querySelectorAll(".slot-btn:not(:disabled)").forEach((btn) => {
      btn.addEventListener("click", () => {
        clearError();
        state.time = btn.dataset.time;
        slotsContainerEl.querySelectorAll(".slot-btn").forEach((b) => {
          b.classList.toggle("is-selected", b.dataset.time === state.time);
        });
        updateSummary();
      });
    });
  }

  /* Update Sticky Summary Sidebar */
  function updateSummary() {
    const svc = getSelectedService();
    if (sumService) sumService.textContent = svc.name;
    if (sumDuration) sumDuration.textContent = svc.duration;
    if (sumMode) sumMode.textContent = state.mode;
    if (sumDate) sumDate.textContent = formatDisplayDate(state.date);
    if (sumTime) sumTime.textContent = state.time || "Select a slot";
  }

  /* Build Google Calendar Web Event Link */
  function buildGoogleCalendarUrl(record) {
    const d = parseISODate(record.date);
    const { hours, minutes } = parseTimeLabel(record.time);
    const durationMins = parseInt(record.duration, 10) || 45;

    // Interpret chosen date/time as IST (+05:30) and convert to UTC for Google Calendar
    const startUtcMs = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), hours - 5, minutes - 30);
    const endUtcMs = startUtcMs + durationMins * 60 * 1000;
    const fmt = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const title = `${record.service} — ${cfg.brandName}`;
    const details = `Booking Ref: ${record.bookingRef}\nPractitioner: ${cfg.doctorName}\nMode: ${record.mode}\nPhone: ${cfg.phoneDisplay}\nNotes: ${record.notes || "None"}`;
    const location = record.mode === "In-Clinic" ? cfg.addressFull : "Online Video Consultation (link shared on WhatsApp/Email)";

    const qs = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${fmt(startUtcMs)}/${fmt(endUtcMs)}`,
      details,
      location
    });
    return `https://calendar.google.com/calendar/render?${qs.toString()}`;
  }

  /* Submit Handler */
  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const name = document.getElementById("patient-name").value.trim();
    const rawPhone = document.getElementById("patient-phone").value.trim();
    const phone = normalizePhone(rawPhone);
    const email = document.getElementById("patient-email").value.trim();
    const stage = document.getElementById("patient-stage").value;
    const notes = document.getElementById("patient-notes").value.trim();
    const consent = document.getElementById("patient-consent").checked;

    if (!state.date) {
      showError("Please choose an appointment date.");
      return;
    }
    if (!state.time) {
      showError("Please pick an available time slot before confirming.");
      return;
    }
    if (name.length < 2) {
      showError("Please enter your full name.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      showError("Please enter a valid 10-digit phone or WhatsApp number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError("Please enter a valid email address.");
      return;
    }
    if (!consent) {
      showError("Please tick the consent checkbox to proceed with your booking.");
      return;
    }

    const svc = getSelectedService();
    const record = {
      bookingRef: generateBookingRef(state.date),
      serviceId: svc.id,
      service: svc.name,
      duration: svc.duration,
      mode: state.mode,
      date: state.date,
      time: state.time,
      name,
      phone: rawPhone,
      email,
      stage: stage || "Not specified",
      notes,
      status: "Confirmed",
      source: window.location.hostname || "local-demo"
    };

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Reserving your slot…';

    try {
      if (isLive) {
        // Sending as text/plain avoids CORS preflight issues with Google Apps Script
        const response = await fetch(cfg.googleScriptUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(record)
        });
        const result = await response.json();

        if (!result || result.status !== "success") {
          const msg =
            (result && result.message) ||
            "Could not save your booking right now. Please try another slot or WhatsApp us.";
          if (result && result.code === "SLOT_TAKEN") {
            await loadSlotsForDate(state.date);
          }
          showError(msg);
          return;
        }
        if (result.bookingRef) record.bookingRef = result.bookingRef;
      } else {
        // Demo Mode: verify slot isn't already taken locally, then save
        await new Promise((r) => setTimeout(r, 550));
        if (getDemoBookedSlots(record.date).includes(record.time)) {
          await loadSlotsForDate(state.date);
          showError("That slot was just booked. Please select another available time.");
          return;
        }
        saveDemoBooking(record);
      }

      showConfirmation(record);
    } catch (err) {
      console.error("Booking submission failed:", err);
      showError(
        "Unable to reach the booking sheet right now. Please check your connection or confirm instantly on WhatsApp."
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Confirm Appointment";
    }
  });

  /* Show Confirmation Receipt */
  function showConfirmation(record) {
    bookingForm.style.display = "none";
    confirmView.classList.add("is-visible");

    document.getElementById("confirm-ref").textContent = `Ref: ${record.bookingRef}`;
    document.getElementById("confirm-subtitle").textContent = isLive
      ? `Saved to our appointment calendar! We look forward to seeing you, ${record.name}.`
      : `Demo Mode: Reserved locally in your browser for ${record.name}. Connect your Google Sheet URL in js/config.js to save live bookings.`;

    document.getElementById("confirm-details").innerHTML = `
      <div class="summary-list" style="padding-bottom:0; margin-bottom:0; border-bottom:0;">
        <div class="summary-row"><span class="summary-row__label">Program</span><span class="summary-row__val">${escapeHtml(record.service)}</span></div>
        <div class="summary-row"><span class="summary-row__label">Mode</span><span class="summary-row__val">${escapeHtml(record.mode)}</span></div>
        <div class="summary-row"><span class="summary-row__label">Date</span><span class="summary-row__val">${escapeHtml(formatDisplayDate(record.date))}</span></div>
        <div class="summary-row"><span class="summary-row__label">Time</span><span class="summary-row__val">${escapeHtml(record.time)} IST</span></div>
        <div class="summary-row"><span class="summary-row__label">Patient</span><span class="summary-row__val">${escapeHtml(record.name)}</span></div>
        <div class="summary-row"><span class="summary-row__label">Phone</span><span class="summary-row__val">${escapeHtml(record.phone)}</span></div>
      </div>`;

    document.getElementById("add-gcal-link").href = buildGoogleCalendarUrl(record);

    const waText = encodeURIComponent(
      `Hi Dr. Adwita, I just booked an appointment at Belly Balance.\n` +
        `Ref: ${record.bookingRef}\n` +
        `Program: ${record.service}\n` +
        `Mode: ${record.mode}\n` +
        `Date: ${formatDisplayDate(record.date)} at ${record.time}\n` +
        `Name: ${record.name}`
    );
    document.getElementById("confirm-wa-link").href = `https://wa.me/${cfg.whatsappNumber}?text=${waText}`;

    confirmView.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.getElementById("book-another-btn").addEventListener("click", async () => {
    bookingForm.reset();
    state.time = "";
    confirmView.classList.remove("is-visible");
    bookingForm.style.display = "block";
    renderServices();
    await loadSlotsForDate(state.date);
    updateSummary();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* Init */
  renderServices();
  renderDateStrip();
  updateSummary();
  loadSlotsForDate(state.date);
})();
