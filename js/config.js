/**
 * Belly Balance — Central Website & Booking Configuration
 * -----------------------------------------------------
 * Update any business detail, service, time slot, or your
 * Google Apps Script Web App URL in this single file.
 */

window.CLINIC_CONFIG = {
  brandName: "Belly Balance",
  tagline: "Women's Health, Prenatal & Postnatal Physiotherapy",
  doctorName: "Dr. Adwita Joshi",
  doctorCredentials: "PT · Certified Women's Health & Pelvic Floor Physiotherapist",

  // Contact details (verify preferred primary phone number before launch)
  phoneDisplay: "+91 77579 65397",
  phoneHref: "+917757965397",
  alternatePhoneDisplay: "+91 96676 00149",
  whatsappNumber: "917757965397", // Digits only, with country code
  email: "dradwitajoshi@gmail.com",
  instagramHandle: "@dradwitajoshi",
  instagramUrl: "https://www.instagram.com/dradwitajoshi/",

  // Location & Timings
  addressShort: "Wakad, Pune · Online Worldwide",
  addressFull:
    "Sakar Apartment, Shree Ganesh Time Square, Bhumkar Ghurge Marg, Bhumkar Nagar, Wakad, Pune – 411057",
  mapsSearchUrl:
    "https://www.google.com/maps/search/?api=1&query=Sakar+Apartment+Shree+Ganesh+Time+Square+Bhumkar+Nagar+Wakad+Pune+411057",
  timingsDisplay: "Mon – Sat · 9:00 AM – 6:00 PM (Sunday Closed)",
  closedWeekdays: [0], // 0 = Sunday

  // Booking & Google Sheets Integration
  // Paste your deployed Google Apps Script Web App URL here.
  // Leave empty ("") to run in Demo Mode (saves locally in browser).
  googleScriptUrl:
    "https://script.google.com/macros/s/AKfycbw8qCPJDA7NyTB53So-xMeC5LV-7oCLvbFCEGXR7bRHLHnL0y2mscEuo8U-Ms66eEqn0g/exec",
  clinicTimeZone: "Asia/Kolkata",
  bookingLookaheadDays: 14,

  // Consultation note shown on booking page (edit freely)
  firstVisitNote:
    "Initial discovery call / assessment is tailored to your trimester, recovery stage, or health goals.",

  // Services catalog (shared across Homepage & Booking Page)
  services: [
    {
      id: "antenatal",
      name: "Antenatal & Pregnancy Physio",
      shortName: "Antenatal Care",
      duration: "45 min",
      modes: ["In-Clinic", "Online"],
      feeLabel: "Ask / Confirm at clinic",
      icon: "leaf",
      summary:
        "Evidence-based relief for back pain, pelvic girdle pain, and sciatica with safe trimester-wise strength and labor preparation.",
      highlights: [
        "Lower back, hip & sciatica relief",
        "Safe prenatal strength & mobility",
        "Breathwork & labor positioning prep"
      ]
    },
    {
      id: "postnatal",
      name: "Postnatal & Core Recovery",
      shortName: "Postnatal Recovery",
      duration: "45 min",
      modes: ["In-Clinic", "Online"],
      feeLabel: "Ask / Confirm at clinic",
      icon: "heart",
      summary:
        "Gentle, progressive postpartum rehabilitation for diastasis recti, C-section or episiotomy scar healing, and core rebuilding.",
      highlights: [
        "Diastasis recti assessment & rehab",
        "C-section & episiotomy scar care",
        "Return-to-exercise progression"
      ]
    },
    {
      id: "pelvic-floor",
      name: "Pelvic Floor & Bladder Therapy",
      shortName: "Pelvic Floor Therapy",
      duration: "45 min",
      modes: ["In-Clinic", "Online"],
      feeLabel: "Ask / Confirm at clinic",
      icon: "shield",
      summary:
        "Confidential, compassionate care for leakage, urgency, frequency, pelvic heaviness, and weak or overactive pelvic floor muscles.",
      highlights: [
        "Stress & urge incontinence support",
        "Pelvic organ comfort & pressure care",
        "Personalized daily activation plans"
      ]
    },
    {
      id: "garbhasanskar",
      name: "Couple's Garbhasanskar",
      shortName: "Garbhasanskar",
      duration: "60 min",
      modes: ["In-Clinic", "Online"],
      feeLabel: "Ask / Confirm at clinic",
      icon: "sparkles",
      summary:
        "Guided sessions for expecting couples nurturing emotional bonding, mindful breathing, calm communication, and holistic pregnancy wellness.",
      highlights: [
        "Partner-led comfort & bonding rituals",
        "Guided relaxation & positive mindfulness",
        "Calm preparation for birth together"
      ]
    },
    {
      id: "prenatal-yoga",
      name: "Customized Prenatal Yoga",
      shortName: "Prenatal Yoga",
      duration: "45 min",
      modes: ["In-Clinic", "Online"],
      feeLabel: "Ask / Confirm at clinic",
      icon: "sun",
      summary:
        "Physiotherapist-designed prenatal yoga sequences adapted to each trimester for posture, flexibility, stamina, and restful sleep.",
      highlights: [
        "Trimester-safe guided flows",
        "Posture, swelling & fatigue relief",
        "Pranayama for calm nervous system"
      ]
    },
    {
      id: "womens-wellness",
      name: "PCOD, Cycle & Menopause Care",
      shortName: "Women's Wellness",
      duration: "45 min",
      modes: ["In-Clinic", "Online"],
      feeLabel: "Ask / Confirm at clinic",
      icon: "lotus",
      summary:
        "Holistic physiotherapy and lifestyle movement plans supporting PCOD/PCOS, painful or irregular periods, and menopause transitions.",
      highlights: [
        "Strength & metabolic movement plans",
        "Pelvic & lower-back pain management",
        "Long-term bone & joint resilience"
      ]
    }
  ],

  // Daily appointment slots (Mon–Sat, 9:00 AM – 6:00 PM)
  timeSlots: [
    { time: "09:30 AM", period: "Morning" },
    { time: "10:15 AM", period: "Morning" },
    { time: "11:00 AM", period: "Morning" },
    { time: "11:45 AM", period: "Morning" },
    { time: "12:30 PM", period: "Afternoon" },
    { time: "02:00 PM", period: "Afternoon" },
    { time: "02:45 PM", period: "Afternoon" },
    { time: "03:30 PM", period: "Afternoon" },
    { time: "04:15 PM", period: "Evening" },
    { time: "05:00 PM", period: "Evening" },
    { time: "05:30 PM", period: "Evening" }
  ]
};
