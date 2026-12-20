/**
 * Belly Balance — Shared Navigation & Homepage Interactions
 */
(function () {
  "use strict";

  const cfg = window.CLINIC_CONFIG;

  const ICONS = {
    leaf: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>',
    sparkles: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/></svg>',
    sun: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    lotus: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5c-1.8 2.4-2.5 4.9-2.5 7.5 0 2.2 1 4.1 2.5 5.5 1.5-1.4 2.5-3.3 2.5-5.5C14.5 9.9 13.8 7.4 12 5Z"/><path d="M12 18c-3.5-.2-6.7-2-8.5-5.2 2.9-.5 5.7.4 7.6 2.6"/><path d="M12 18c3.5-.2 6.7-2 8.5-5.2-2.9-.5-5.7.4-7.6 2.6"/></svg>',
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>'
  };

  /* Sticky Header Shadow */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Auto-highlight active nav link across multi-page site */
  const currentPage = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a, .mobile-nav-list a").forEach((link) => {
    const href = (link.getAttribute("href") || "").split("#")[0].split("?")[0].toLowerCase();
    const isMatch = href === currentPage || (currentPage === "" && href === "index.html");
    link.classList.toggle("is-active", isMatch);
    if (isMatch) link.setAttribute("aria-current", "page");
  });

  /* Mobile Drawer */
  const menuBtn = document.querySelector(".menu-toggle");
  const drawer = document.querySelector(".mobile-drawer");
  const closeBtn = document.querySelector(".drawer-close");

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
  }

  if (menuBtn) menuBtn.addEventListener("click", () => setDrawer(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setDrawer(false));
  if (drawer) {
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawer(false));
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setDrawer(false);
  });

  /* Hydrate shared contact info from config.js */
  if (cfg) {
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    document.querySelectorAll("[data-config-phone]").forEach((el) => {
      el.textContent = cfg.phoneDisplay;
      if (el.tagName === "A") el.href = "tel:" + cfg.phoneHref;
    });
    document.querySelectorAll("[data-config-email]").forEach((el) => {
      el.textContent = cfg.email;
      if (el.tagName === "A") el.href = "mailto:" + cfg.email;
    });
    document.querySelectorAll("[data-config-address]").forEach((el) => {
      el.textContent = cfg.addressFull;
    });
    document.querySelectorAll("[data-config-timings]").forEach((el) => {
      el.textContent = cfg.timingsDisplay;
    });
    document.querySelectorAll("[data-config-wa]").forEach((el) => {
      const msg = encodeURIComponent(
        el.dataset.waMessage ||
          "Hi Dr. Adwita, I would like to enquire about an appointment at Belly Balance."
      );
      el.href = `https://wa.me/${cfg.whatsappNumber}?text=${msg}`;
    });
    document.querySelectorAll("[data-config-maps]").forEach((el) => {
      el.href = cfg.mapsSearchUrl;
    });
    document.querySelectorAll("[data-config-ig]").forEach((el) => {
      el.href = cfg.instagramUrl;
      if (!el.dataset.keepText) el.textContent = cfg.instagramHandle;
    });
  }

  /* Render Services Grid on Homepage */
  const servicesContainer = document.getElementById("services-grid");
  if (servicesContainer && cfg && Array.isArray(cfg.services)) {
    servicesContainer.innerHTML = cfg.services
      .map(
        (svc) => `
      <article class="service-card reveal">
        <div class="service-card__top">
          <div class="service-card__icon" aria-hidden="true">${ICONS[svc.icon] || ICONS.leaf}</div>
          <span class="pill pill--sage">${svc.duration}</span>
        </div>
        <h3>${svc.name}</h3>
        <p>${svc.summary}</p>
        <ul class="service-card__list">
          ${svc.highlights.map((h) => `<li>${h}</li>`).join("")}
        </ul>
        <div class="service-card__footer">
          <span class="service-card__modes">${svc.modes.join(" · ")}</span>
          <a class="link-arrow" href="book.html?service=${encodeURIComponent(svc.id)}">
            Book slot ${ICONS.arrow}
          </a>
        </div>
      </article>`
      )
      .join("");
  }

  /* Interactive "Who We Help" Stage Tabs */
  const STAGES = {
    expecting: {
      tag: "Pregnancy · 1st, 2nd & 3rd Trimester",
      title: "Move comfortably through every trimester",
      desc: "Pregnancy changes your posture, center of gravity, and pelvic load rapidly. Guided physiotherapy eases aches early and prepares your body with calm confidence for birth.",
      image: "assets/images/hero-wellness.jpg",
      objectPosition: "72% center",
      alt: "Expecting Indian mother practicing calm prenatal breathing",
      points: [
        "Relief from lower back pain, sciatica & pelvic girdle pain",
        "Safe trimester-wise strength, mobility & prenatal yoga",
        "Breathwork, perineal relaxation & labor positioning prep"
      ],
      serviceId: "antenatal",
      cta: "Book Antenatal Consultation"
    },
    postpartum: {
      tag: "Postpartum · 6 Weeks to Years After Delivery",
      title: "Rebuild your core gently, from the inside out",
      desc: "Whether you delivered naturally or via C-section, your core and pelvic floor deserve structured recovery—not rushed crunch workouts. Start safely at your own pace.",
      image: "assets/images/postnatal-care.jpg",
      alt: "New mother doing gentle postnatal core recovery breathwork",
      points: [
        "Diastasis recti assessment & progressive core closure",
        "C-section & episiotomy scar comfort and mobility care",
        "Neck, wrist & upper-back relief for nursing mothers"
      ],
      serviceId: "postnatal",
      cta: "Book Postnatal Assessment"
    },
    pelvic: {
      tag: "Confidential Pelvic Floor Care",
      title: "Restore comfort, control & everyday confidence",
      desc: "Leaking when you laugh, cough, or run is common—but it is never something you simply have to live with. Get discreet, evidence-based pelvic floor rehabilitation.",
      image: "assets/images/clinic-studio.jpg",
      alt: "Peaceful minimalist women's physiotherapy clinic room",
      points: [
        "Care for urine leakage, urgency, frequency & weak pelvic floor",
        "Support for pelvic heaviness, tension & discomfort",
        "Clear, home-friendly breathing & activation routines"
      ],
      serviceId: "pelvic-floor",
      cta: "Book Pelvic Floor Consult"
    },
    couple: {
      tag: "Couple's Garbhasanskar & Wellness",
      title: "Prepare together with calm bonding & mindfulness",
      desc: "Shared sessions help expecting partners feel deeply involved—learning supportive comfort techniques, positive routines, and mindful breathing for a peaceful pregnancy.",
      image: "assets/images/garbhasanskar-couple.jpg",
      alt: "Indian expecting couple practicing mindful Garbhasanskar together",
      points: [
        "Guided couple bonding, affirmations & mindfulness practices",
        "Partner comfort measures for late pregnancy & labor",
        "Balanced lifestyle & emotional wellness guidance"
      ],
      serviceId: "garbhasanskar",
      cta: "Book Couple's Session"
    }
  };

  const tabBtns = document.querySelectorAll(".stage-tab");
  const panelImg = document.getElementById("stage-image");
  const panelTag = document.getElementById("stage-tag");
  const panelTitle = document.getElementById("stage-title");
  const panelDesc = document.getElementById("stage-desc");
  const panelList = document.getElementById("stage-points");
  const panelCta = document.getElementById("stage-cta");

  function renderStage(key) {
    const data = STAGES[key];
    if (!data || !panelTitle) return;
    tabBtns.forEach((btn) => {
      const active = btn.dataset.stage === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    if (panelImg) {
      panelImg.src = data.image;
      panelImg.alt = data.alt;
      panelImg.style.objectPosition = data.objectPosition || "center 25%";
    }
    panelTag.textContent = data.tag;
    panelTitle.textContent = data.title;
    panelDesc.textContent = data.desc;
    panelList.innerHTML = data.points
      .map(
        (p) =>
          `<li><span class="check-list__icon" aria-hidden="true">${ICONS.check}</span><span>${p}</span></li>`
      )
      .join("");
    panelCta.href = `book.html?service=${encodeURIComponent(data.serviceId)}`;
    panelCta.innerHTML = `${data.cta} ${ICONS.arrow}`;
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => renderStage(btn.dataset.stage));
  });
  if (tabBtns.length) renderStage("expecting");

  /* FAQ Accordion */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!btn || !answer) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      // Close sibling items for clean reading rhythm
      document.querySelectorAll(".faq-item.is-open").forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove("is-open");
          openItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
          openItem.querySelector(".faq-answer").style.maxHeight = null;
        }
      });

      item.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + "px" : null;
    });
  });

  /* Subtle Scroll Reveal */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
})();
