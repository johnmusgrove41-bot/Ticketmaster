/* ==========================================================================
   TICKETMASTER UI REPLICA — APPLICATION LOGIC
   Handles search, autocomplete, filtering, carousel, interactive SVG seat map,
   ticket checkout with hold timer, SafeTix passes, Saved events, and Sell flow.
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // STATE & PERSISTENCE
  // --------------------------------------------------------------------------
  const STORAGE_KEYS = {
    saved: "tm_replica_saved_v1",
    orders: "tm_replica_orders_v1",
    user: "tm_replica_user_v1",
    reminders: "tm_replica_reminders_v1"
  };

  const state = {
    location: "All Locations",
    date: "all",
    query: "",
    category: "All",
    sort: "recommended",
    presaleOnly: false,
    heroIndex: 0,
    heroTimer: null,
    savedIds: loadJSON(STORAGE_KEYS.saved, []),
    orders: loadJSON(STORAGE_KEYS.orders, []),
    user: loadJSON(STORAGE_KEYS.user, null),
    reminders: loadJSON(STORAGE_KEYS.reminders, []),

    // Active Event Modal State
    activeEvent: null,
    selectedSection: null,
    ticketQty: 2,
    maxPrice: 650,
    seatType: "all",
    includeFees: false,
    seatSort: "lowest",
    mapZoom: 1,
    selectedListing: null,
    checkoutSeconds: 480,
    checkoutInterval: null
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);

  const els = {
    regionBtn: $("regionBtn"),
    regionLabel: $("regionLabel"),
    regionDropdown: $("regionDropdown"),
    brandHome: $("brandHome"),
    mobileMenuBtn: $("mobileMenuBtn"),
    mobileNav: $("mobileNav"),
    openSavedBtn: $("openSavedBtn"),
    savedCount: $("savedCount"),
    openMyTicketsBtn: $("openMyTicketsBtn"),
    ticketsCount: $("ticketsCount"),
    signInBtn: $("signInBtn"),
    signInLabel: $("signInLabel"),
    citiesNavBtn: $("citiesNavBtn"),

    locationSelect: $("locationSelect"),
    dateSelect: $("dateSelect"),
    searchInput: $("searchInput"),
    clearSearchBtn: $("clearSearchBtn"),
    searchSubmitBtn: $("searchSubmitBtn"),
    autocompleteDropdown: $("autocompleteDropdown"),

    heroCarousel: $("heroCarousel"),
    heroDots: $("heroDots"),
    heroPrev: $("heroPrev"),
    heroNext: $("heroNext"),

    trendingTrack: $("trendingTrack"),
    trendPrev: $("trendPrev"),
    trendNext: $("trendNext"),

    categoryGrid: $("categoryGrid"),
    discoverTitle: $("discoverTitle"),
    sortSelect: $("sortSelect"),
    categoryTabs: $("categoryTabs"),
    presaleOnlyToggle: $("presaleOnlyToggle"),
    activeFiltersBar: $("activeFiltersBar"),
    resultsCount: $("resultsCount"),
    filterPills: $("filterPills"),
    clearAllFiltersBtn: $("clearAllFiltersBtn"),
    eventsGrid: $("eventsGrid"),
    emptyState: $("emptyState"),
    resetEmptyBtn: $("resetEmptyBtn"),

    presaleGrid: $("presaleGrid"),
    citiesGrid: $("citiesGrid"),

    // Event Modal
    eventModalBackdrop: $("eventModalBackdrop"),
    closeEventModal: $("closeEventModal"),
    emBackBtn: $("emBackBtn"),
    modalEventTitle: $("modalEventTitle"),
    modalEventBadge: $("modalEventBadge"),
    modalEventSub: $("modalEventSub"),
    emSaveBtn: $("emSaveBtn"),
    seatSelectionView: $("seatSelectionView"),
    checkoutView: $("checkoutView"),
    confirmationView: $("confirmationView"),
    seatmapSvgWrap: $("seatmapSvgWrap"),
    seatmapTooltip: $("seatmapTooltip"),
    selectedSectionHint: $("selectedSectionHint"),
    clearSectionBtn: $("clearSectionBtn"),
    zoomInBtn: $("zoomInBtn"),
    zoomOutBtn: $("zoomOutBtn"),
    zoomResetBtn: $("zoomResetBtn"),
    ticketQtySelect: $("ticketQtySelect"),
    maxPriceSlider: $("maxPriceSlider"),
    maxPriceValue: $("maxPriceValue"),
    seatTypePills: $("seatTypePills"),
    includeFeesToggle: $("includeFeesToggle"),
    listingsCountText: $("listingsCountText"),
    seatSortSelect: $("seatSortSelect"),
    seatListingsList: $("seatListingsList"),

    checkoutTimer: $("checkoutTimer"),
    checkoutForm: $("checkoutForm"),
    checkoutBtnTotal: $("checkoutBtnTotal"),
    orderSummaryCard: $("orderSummaryCard"),

    // Side Drawer & Modals
    sideDrawerBackdrop: $("sideDrawerBackdrop"),
    drawerTitle: $("drawerTitle"),
    drawerBody: $("drawerBody"),
    closeDrawerBtn: $("closeDrawerBtn"),

    authModalBackdrop: $("authModalBackdrop"),
    closeAuthModal: $("closeAuthModal"),
    authForm: $("authForm"),
    authName: $("authName"),
    authEmail: $("authEmail"),

    sellTicketsLink: $("sellTicketsLink"),
    footerSellLink: $("footerSellLink"),
    sellModalBackdrop: $("sellModalBackdrop"),
    closeSellModal: $("closeSellModal"),
    sellForm: $("sellForm"),
    sellEventSelect: $("sellEventSelect"),

    toastContainer: $("toastContainer")
  };

  // --------------------------------------------------------------------------
  // HELPERS
  // --------------------------------------------------------------------------
  function getMinPrice(ev) {
    if (!ev.listings || !ev.listings.length) return 0;
    return Math.min(...ev.listings.map((l) => l.price));
  }

  function calcWithFees(basePrice) {
    const serviceFee = Math.round(basePrice * 0.18 * 100) / 100;
    const facilityFee = 6.5;
    return +(basePrice + serviceFee + facilityFee).toFixed(2);
  }

  function formatMoney(num) {
    return "$" + Number(num).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function showToast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    els.toastContainer.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3100);
  }

  function isSaved(eventId) {
    return state.savedIds.includes(eventId);
  }

  function toggleSave(eventId, silent = false) {
    const idx = state.savedIds.indexOf(eventId);
    if (idx === -1) {
      state.savedIds.push(eventId);
      if (!silent) showToast("Event added to Saved.");
    } else {
      state.savedIds.splice(idx, 1);
      if (!silent) showToast("Removed from Saved.");
    }
    saveJSON(STORAGE_KEYS.saved, state.savedIds);
    updateHeaderBadges();
    renderTrending();
    renderDiscoverEvents();
    if (state.activeEvent && state.activeEvent.id === eventId) {
      els.emSaveBtn.classList.toggle("saved", isSaved(eventId));
    }
  }

  function updateHeaderBadges() {
    if (state.savedIds.length > 0) {
      els.savedCount.textContent = state.savedIds.length;
      els.savedCount.classList.remove("hidden");
    } else {
      els.savedCount.classList.add("hidden");
    }

    if (state.orders.length > 0) {
      els.ticketsCount.textContent = state.orders.length;
      els.ticketsCount.classList.remove("hidden");
    } else {
      els.ticketsCount.classList.add("hidden");
    }

    if (state.user) {
      const firstName = state.user.name.split(" ")[0];
      els.signInLabel.textContent = `Hi, ${firstName}`;
    } else {
      els.signInLabel.textContent = "Sign In / Register";
    }
  }

  function heartSvg() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
  }

  // --------------------------------------------------------------------------
  // HERO CAROUSEL
  // --------------------------------------------------------------------------
  const featuredEvents = TICKET_DATA.events.filter((e) => e.featured);

  function renderHero() {
    els.heroCarousel.innerHTML = featuredEvents
      .map((ev, idx) => {
        const minP = getMinPrice(ev);
        const saved = isSaved(ev.id);
        return `
        <div class="hero-slide ${idx === state.heroIndex ? "active" : ""}" data-slide="${idx}">
          <img class="hero-bg-img" src="${ev.image}" alt="${ev.title}" />
          <div class="hero-scrim"></div>
          <div class="container hero-content-wrap">
            <div class="hero-content">
              <span class="hero-badge ${ev.badgeType === "low" ? "resale" : ""}">${ev.badge || "FEATURED"}</span>
              <h1 class="hero-title">${ev.title}</h1>
              <p class="hero-subtitle">${ev.subtitle}</p>
              <div class="hero-meta-row">
                <span class="hero-meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  ${ev.dateDisplay} • ${ev.timeDisplay}
                </span>
                <span class="hero-meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  ${ev.venue}, ${ev.city}
                </span>
                <span class="hero-meta-item">From $${minP}</span>
              </div>
              <div class="hero-cta-row">
                <button class="btn-primary hero-tickets-btn" data-event-id="${ev.id}">Find Tickets</button>
                <button class="btn-outline-light hero-save-btn" data-event-id="${ev.id}">
                  ${heartSvg()} ${saved ? "Saved" : "Save Event"}
                </button>
              </div>
            </div>
          </div>
        </div>`;
      })
      .join("");

    els.heroDots.innerHTML = featuredEvents
      .map(
        (_, idx) =>
          `<button class="hero-dot ${idx === state.heroIndex ? "active" : ""}" data-dot="${idx}" aria-label="Slide ${idx + 1}"></button>`
      )
      .join("");

    els.heroCarousel.querySelectorAll(".hero-tickets-btn").forEach((btn) => {
      btn.addEventListener("click", () => openEventModal(btn.dataset.eventId));
    });

    els.heroCarousel.querySelectorAll(".hero-save-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleSave(btn.dataset.eventId);
        renderHero();
      });
    });

    els.heroDots.querySelectorAll(".hero-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        goToHeroSlide(Number(dot.dataset.dot));
      });
    });
  }

  function goToHeroSlide(index) {
    state.heroIndex = (index + featuredEvents.length) % featuredEvents.length;
    els.heroCarousel.querySelectorAll(".hero-slide").forEach((slide, i) => {
      slide.classList.toggle("active", i === state.heroIndex);
    });
    els.heroDots.querySelectorAll(".hero-dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === state.heroIndex);
    });
  }

  function startHeroAutoplay() {
    clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => goToHeroSlide(state.heroIndex + 1), 6500);
  }

  // --------------------------------------------------------------------------
  // TRENDING, CATEGORIES, CITIES & PRESALES
  // --------------------------------------------------------------------------
  function buildEventCardHTML(ev, extraClass = "event-card") {
    const minP = getMinPrice(ev);
    const saved = isSaved(ev.id);
    return `
      <article class="${extraClass}" data-event-id="${ev.id}">
        <div class="card-media">
          <img src="${ev.image}" alt="${ev.title}" loading="lazy" />
          ${ev.badge ? `<span class="card-tag ${ev.badgeType}">${ev.badge}</span>` : ""}
          <button class="heart-btn ${saved ? "saved" : ""}" data-save-id="${ev.id}" aria-label="Save ${ev.title}">
            ${heartSvg()}
          </button>
        </div>
        <div class="card-body">
          <div class="card-cat-date">
            <span>${ev.category}</span>
            <span class="card-date-str">${ev.dateDisplay}</span>
          </div>
          <h3 class="card-title">${ev.title}</h3>
          <p class="card-venue">${ev.venue} • ${ev.city}</p>
          <div class="card-footer">
            <div class="card-price">
              <span>From</span>
              $${minP}
            </div>
            <button class="card-cta" type="button">See Tickets</button>
          </div>
        </div>
      </article>
    `;
  }

  function wireCardEvents(container) {
    container.querySelectorAll("[data-event-id]").forEach((card) => {
      card.addEventListener("click", (e) => {
        const saveBtn = e.target.closest("[data-save-id]");
        if (saveBtn) {
          e.stopPropagation();
          toggleSave(saveBtn.dataset.saveId);
          return;
        }
        openEventModal(card.dataset.eventId);
      });
    });
  }

  function renderTrending() {
    const items = TICKET_DATA.events.filter((e) => e.trending);
    els.trendingTrack.innerHTML = items.map((ev) => buildEventCardHTML(ev, "trend-card")).join("");
    wireCardEvents(els.trendingTrack);
  }

  function renderCategories() {
    els.categoryGrid.innerHTML = TICKET_DATA.categories
      .map(
        (cat) => `
        <button class="category-tile" data-cat-pick="${cat.name}">
          <img src="${cat.image}" alt="${cat.name}" loading="lazy" />
          <div class="category-overlay">
            <h3>${cat.name}</h3>
            <span>${cat.countLabel}</span>
          </div>
        </button>`
      )
      .join("");

    els.categoryGrid.querySelectorAll("[data-cat-pick]").forEach((tile) => {
      tile.addEventListener("click", () => {
        setCategoryFilter(tile.dataset.catPick, true);
      });
    });
  }

  function renderCities() {
    els.citiesGrid.innerHTML = TICKET_DATA.cities
      .map(
        (c) => `
        <button class="city-card" data-city-pick="${c.name}">
          <img src="${c.image}" alt="${c.name}" loading="lazy" />
          <div class="city-overlay">
            <div class="city-name">${c.name}</div>
            <div class="city-count">${c.count}</div>
          </div>
        </button>`
      )
      .join("");

    els.citiesGrid.querySelectorAll("[data-city-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.location = btn.dataset.cityPick;
        els.locationSelect.value = state.location;
        renderDiscoverEvents();
        document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
        showToast(`Showing events in ${state.location}`);
      });
    });
  }

  // Presale countdowns
  const presaleTargets = TICKET_DATA.presales.map((p) => ({
    ...p,
    targetTime: Date.now() + p.offsetSeconds * 1000
  }));

  function formatCountdown(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
  }

  function renderPresales() {
    els.presaleGrid.innerHTML = presaleTargets
      .map((p) => {
        const reminded = state.reminders.includes(p.id);
        return `
        <div class="presale-card">
          <div class="presale-top">
            <img class="presale-thumb" src="${p.image}" alt="${p.title}" />
            <div>
              <h3>${p.title}</h3>
              <p>${p.venue}</p>
            </div>
          </div>
          <div class="presale-bottom">
            <div>
              <span class="countdown-label">PRESALE STARTS IN</span>
              <span class="countdown-val" data-presale-timer="${p.id}">${formatCountdown(p.targetTime - Date.now())}</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button class="remind-btn ${reminded ? "active" : ""}" data-remind-id="${p.id}">
                ${reminded ? "✓ Reminder Set" : "Remind Me"}
              </button>
              <button class="remind-btn" style="background:rgba(255,255,255,0.14);" data-open-ev="${p.eventId}">Preview</button>
            </div>
          </div>
        </div>`;
      })
      .join("");

    els.presaleGrid.querySelectorAll("[data-remind-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.remindId;
        const idx = state.reminders.indexOf(id);
        if (idx === -1) {
          state.reminders.push(id);
          showToast("Presale alert enabled! We'll notify you 15 minutes before drop.");
        } else {
          state.reminders.splice(idx, 1);
          showToast("Presale reminder removed.");
        }
        saveJSON(STORAGE_KEYS.reminders, state.reminders);
        renderPresales();
      });
    });

    els.presaleGrid.querySelectorAll("[data-open-ev]").forEach((btn) => {
      btn.addEventListener("click", () => openEventModal(btn.dataset.openEv));
    });
  }

  function startPresaleClock() {
    setInterval(() => {
      presaleTargets.forEach((p) => {
        const el = document.querySelector(`[data-presale-timer="${p.id}"]`);
        if (el) el.textContent = formatCountdown(p.targetTime - Date.now());
      });
    }, 1000);
  }

  // --------------------------------------------------------------------------
  // DISCOVER EVENTS FILTERING & SORTING
  // --------------------------------------------------------------------------
  function getFilteredEvents() {
    const q = state.query.trim().toLowerCase();
    let list = TICKET_DATA.events.filter((ev) => {
      if (state.location !== "All Locations" && ev.city !== state.location) return false;
      if (state.date !== "all" && ev.dateBucket !== state.date) return false;
      if (state.category !== "All" && ev.category !== state.category) return false;
      if (state.presaleOnly && !["presale", "low"].includes(ev.badgeType)) return false;
      if (q) {
        const haystack = `${ev.title} ${ev.subtitle} ${ev.venue} ${ev.city} ${ev.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === "date") {
      list.sort((a, b) => a.dateISO.localeCompare(b.dateISO));
    } else if (state.sort === "price-asc") {
      list.sort((a, b) => getMinPrice(a) - getMinPrice(b));
    } else if (state.sort === "price-desc") {
      list.sort((a, b) => getMinPrice(b) - getMinPrice(a));
    }
    return list;
  }

  function renderDiscoverEvents() {
    const filtered = getFilteredEvents();

    // Update heading
    if (state.location !== "All Locations") {
      els.discoverTitle.textContent = `Discover Events in ${state.location}`;
    } else {
      els.discoverTitle.textContent = "Discover Events Near You";
    }

    // Active filter pills
    const pills = [];
    if (state.location !== "All Locations") pills.push({ key: "location", label: state.location });
    if (state.date !== "all") pills.push({ key: "date", label: els.dateSelect.options[els.dateSelect.selectedIndex].text });
    if (state.category !== "All") pills.push({ key: "category", label: state.category });
    if (state.query.trim()) pills.push({ key: "query", label: `"${state.query.trim()}"` });
    if (state.presaleOnly) pills.push({ key: "presaleOnly", label: "Presale & Low Tickets" });

    if (pills.length > 0) {
      els.activeFiltersBar.classList.remove("hidden");
      els.resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? "event" : "events"} found`;
      els.filterPills.innerHTML = pills
        .map(
          (p) =>
            `<span class="filter-pill">${p.label} <button data-remove-filter="${p.key}" aria-label="Remove ${p.label}">&times;</button></span>`
        )
        .join("");

      els.filterPills.querySelectorAll("[data-remove-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const k = btn.dataset.removeFilter;
          if (k === "location") { state.location = "All Locations"; els.locationSelect.value = state.location; }
          if (k === "date") { state.date = "all"; els.dateSelect.value = "all"; }
          if (k === "category") { setCategoryFilter("All", false); return; }
          if (k === "query") { state.query = ""; els.searchInput.value = ""; els.clearSearchBtn.classList.add("hidden"); }
          if (k === "presaleOnly") { state.presaleOnly = false; els.presaleOnlyToggle.checked = false; }
          renderDiscoverEvents();
        });
      });
    } else {
      els.activeFiltersBar.classList.add("hidden");
    }

    // Render grid or empty state
    if (filtered.length === 0) {
      els.eventsGrid.innerHTML = "";
      els.emptyState.classList.remove("hidden");
    } else {
      els.emptyState.classList.add("hidden");
      els.eventsGrid.innerHTML = filtered.map((ev) => buildEventCardHTML(ev, "event-card")).join("");
      wireCardEvents(els.eventsGrid);
    }
  }

  function setCategoryFilter(cat, scroll = false) {
    state.category = cat;
    els.categoryTabs.querySelectorAll(".cat-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.cat === cat);
    });
    document.querySelectorAll(".nav-item[data-nav-cat]").forEach((item) => {
      item.classList.toggle("active", item.dataset.navCat === cat);
    });
    renderDiscoverEvents();
    if (scroll) {
      document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
    }
  }

  function resetAllFilters() {
    state.location = "All Locations";
    state.date = "all";
    state.query = "";
    state.category = "All";
    state.presaleOnly = false;
    els.locationSelect.value = "All Locations";
    els.dateSelect.value = "all";
    els.searchInput.value = "";
    els.clearSearchBtn.classList.add("hidden");
    els.presaleOnlyToggle.checked = false;
    setCategoryFilter("All", false);
  }

  // --------------------------------------------------------------------------
  // LIVE SEARCH AUTOCOMPLETE
  // --------------------------------------------------------------------------
  function renderAutocomplete() {
    const q = els.searchInput.value.trim().toLowerCase();
    els.clearSearchBtn.classList.toggle("hidden", !q);
    if (!q) {
      els.autocompleteDropdown.classList.add("hidden");
      return;
    }

    const matches = TICKET_DATA.events
      .filter((ev) =>
        `${ev.title} ${ev.venue} ${ev.city} ${ev.category}`.toLowerCase().includes(q)
      )
      .slice(0, 6);

    if (matches.length === 0) {
      els.autocompleteDropdown.innerHTML = `<div class="ac-item"><div class="ac-info"><div class="ac-title">No quick matches for "${els.searchInput.value}"</div><div class="ac-sub">Press Search to filter all events</div></div></div>`;
    } else {
      els.autocompleteDropdown.innerHTML = matches
        .map(
          (ev) => `
          <div class="ac-item" data-ac-id="${ev.id}">
            <img class="ac-thumb" src="${ev.image}" alt="${ev.title}" />
            <div class="ac-info">
              <div class="ac-title">${ev.title}</div>
              <div class="ac-sub">${ev.dateDisplay} • ${ev.venue} • ${ev.city}</div>
            </div>
            <div class="ac-price">From $${getMinPrice(ev)}</div>
          </div>`
        )
        .join("");

      els.autocompleteDropdown.querySelectorAll("[data-ac-id]").forEach((row) => {
        row.addEventListener("click", () => {
          els.autocompleteDropdown.classList.add("hidden");
          openEventModal(row.dataset.acId);
        });
      });
    }
    els.autocompleteDropdown.classList.remove("hidden");
  }

  // --------------------------------------------------------------------------
  // INTERACTIVE EVENT DETAIL + SVG VENUE SEAT MAP
  // --------------------------------------------------------------------------
  function getSectionColor(listings) {
    if (!listings.length) return "#cbd5e1";
    if (listings.some((l) => l.type === "standard")) return "#026cdf";
    if (listings.some((l) => l.type === "resale")) return "#e01a7b";
    return "#5b21b6";
  }

  function renderVenueSvg(ev) {
    const bySection = {};
    ev.listings.forEach((l) => {
      if (!bySection[l.section]) bySection[l.section] = [];
      bySection[l.section].push(l);
    });

    const secAttrs = (secName) => {
      const list = bySection[secName] || [];
      const fill = getSectionColor(list);
      const isSold = list.length === 0;
      const isSelected = state.selectedSection === secName;
      const dimmed = state.selectedSection && !isSelected && !isSold;
      const cls = `venue-section ${isSold ? "sold" : ""} ${isSelected ? "selected" : ""} ${dimmed ? "dimmed" : ""}`;
      return `class="${cls}" data-section="${secName}" fill="${fill}" stroke="#ffffff" stroke-width="1.8"`;
    };

    if (ev.venueType === "theater") {
      return `
      <svg viewBox="0 0 560 430" xmlns="http://www.w3.org/2000/svg">
        <rect x="130" y="18" width="300" height="44" rx="10" fill="#121212"/>
        <text x="280" y="45" text-anchor="middle" fill="#ffffff" font-size="14" font-weight="800" letter-spacing="3">BROADWAY STAGE</text>

        <!-- Orchestra -->
        <path d="M90 88 L190 82 L182 190 L66 184 Z" ${secAttrs("ORCH L")}/>
        <path d="M198 82 L362 82 L370 192 L190 192 Z" ${secAttrs("ORCH C")}/>
        <path d="M370 82 L470 88 L494 184 L378 190 Z" ${secAttrs("ORCH R")}/>
        <text x="130" y="142" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">ORCH L</text>
        <text x="280" y="142" text-anchor="middle" fill="#fff" font-size="13" font-weight="800" pointer-events="none">ORCHESTRA C</text>
        <text x="430" y="142" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">ORCH R</text>

        <!-- Mezzanine -->
        <path d="M74 214 L184 210 L176 294 L56 286 Z" ${secAttrs("MEZZ L")}/>
        <path d="M192 210 L368 210 L376 296 L184 296 Z" ${secAttrs("MEZZ C")}/>
        <path d="M376 210 L486 214 L504 286 L384 294 Z" ${secAttrs("MEZZ R")}/>
        <text x="122" y="256" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" pointer-events="none">MEZZ L</text>
        <text x="280" y="256" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">MEZZANINE C</text>
        <text x="438" y="256" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" pointer-events="none">MEZZ R</text>

        <!-- Balcony -->
        <path d="M90 318 L192 316 L186 386 L76 378 Z" ${secAttrs("BALC L")}/>
        <path d="M200 316 L360 316 L366 388 L194 388 Z" ${secAttrs("BALC C")}/>
        <path d="M368 316 L470 318 L484 378 L374 386 Z" ${secAttrs("BALC R")}/>
        <text x="134" y="356" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" pointer-events="none">BALC L</text>
        <text x="280" y="356" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">BALCONY C</text>
        <text x="426" y="356" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" pointer-events="none">BALC R</text>
      </svg>`;
    }

    if (ev.venueType === "stadium") {
      return `
      <svg viewBox="0 0 560 430" xmlns="http://www.w3.org/2000/svg">
        <!-- Outer Bowl Shell -->
        <rect x="26" y="22" width="508" height="386" rx="115" fill="#e6ecf5" stroke="#cbd5e1" stroke-width="2"/>

        <!-- Upper Deck 300s -->
        <rect x="135" y="34" width="290" height="38" rx="14" ${secAttrs("314")}/>
        <text x="280" y="57" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 314 • UPPER</text>

        <rect x="135" y="358" width="290" height="38" rx="14" ${secAttrs("326")}/>
        <text x="280" y="381" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 326 • UPPER</text>

        <!-- Club 200s -->
        <rect x="125" y="80" width="310" height="36" rx="10" ${secAttrs("212")}/>
        <text x="280" y="103" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 212 • CLUB</text>

        <rect x="125" y="314" width="310" height="36" rx="10" ${secAttrs("226")}/>
        <text x="280" y="337" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 226 • CLUB</text>

        <!-- Lower Bowl 100s -->
        <rect x="120" y="124" width="150" height="34" rx="8" ${secAttrs("112")}/>
        <text x="195" y="146" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 112</text>

        <rect x="278" y="124" width="162" height="34" rx="8" ${secAttrs("114")}/>
        <text x="359" y="146" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 114</text>

        <rect x="120" y="272" width="320" height="34" rx="8" ${secAttrs("126")}/>
        <text x="280" y="294" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 126 • LOWER</text>

        <!-- Field / Stage -->
        <rect x="108" y="166" width="344" height="98" rx="16" fill="#134e2a" stroke="#ffffff" stroke-width="2"/>
        ${
          ev.category === "Sports"
            ? `<line x1="280" y1="166" x2="280" y2="264" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
               <circle cx="280" cy="215" r="22" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
               <text x="280" y="220" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800" letter-spacing="2">STADIUM FIELD</text>`
            : `<rect x="116" y="176" width="76" height="78" rx="8" fill="#121212"/>
               <text x="154" y="220" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">STAGE</text>
               <rect x="202" y="176" width="114" height="78" rx="8" ${secAttrs("FLOOR A")}/>
               <text x="259" y="220" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">FLOOR A</text>
               <rect x="324" y="176" width="118" height="78" rx="8" ${secAttrs("FLOOR B")}/>
               <text x="383" y="220" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">FLOOR B</text>`
        }
      </svg>`;
    }

    // Arena (default for basketball, concerts, cirque)
    return `
    <svg viewBox="0 0 560 430" xmlns="http://www.w3.org/2000/svg">
      <rect x="30" y="20" width="500" height="390" rx="100" fill="#e8eef6" stroke="#cbd5e1" stroke-width="2"/>

      <!-- Upper 300s -->
      <rect x="150" y="34" width="260" height="38" rx="12" ${secAttrs("304")}/>
      <text x="280" y="57" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 304 • UPPER</text>

      <rect x="150" y="358" width="260" height="38" rx="12" ${secAttrs("312")}/>
      <text x="280" y="381" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 312 • UPPER</text>

      <!-- Mid 200s -->
      <rect x="135" y="80" width="290" height="36" rx="10" ${secAttrs("204")}/>
      <text x="280" y="103" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 204 • CLUB</text>

      <rect x="135" y="314" width="290" height="36" rx="10" ${secAttrs("210")}/>
      <text x="280" y="337" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 210 • CLUB</text>

      <!-- Lower 100s -->
      <rect x="145" y="124" width="270" height="36" rx="8" ${secAttrs("104")}/>
      <text x="280" y="147" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 104 • LOWER CENTER</text>

      <rect x="145" y="270" width="270" height="36" rx="8" ${secAttrs("116")}/>
      <text x="280" y="293" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">SEC 116 • LOWER</text>

      <rect x="424" y="150" width="66" height="130" rx="12" ${secAttrs("108")}/>
      <text x="457" y="220" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" pointer-events="none">108</text>

      <!-- Arena Center Court or Stage + Floor -->
      ${
        ev.category === "Sports"
          ? `<rect x="155" y="168" width="250" height="94" rx="10" fill="#c88a4b" stroke="#fff" stroke-width="2"/>
             <circle cx="280" cy="215" r="20" fill="none" stroke="#fff" stroke-width="2"/>
             <line x1="280" y1="168" x2="280" y2="262" stroke="#fff" stroke-width="2"/>
             <rect x="215" y="236" width="130" height="24" rx="6" ${secAttrs("FLOOR")}/>
             <text x="280" y="252" text-anchor="middle" fill="#fff" font-size="11" font-weight="800" pointer-events="none">COURTSIDE FLOOR</text>`
          : `<rect x="70" y="166" width="76" height="98" rx="10" fill="#121212"/>
             <text x="108" y="220" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">STAGE</text>
             <rect x="156" y="168" width="256" height="94" rx="10" ${secAttrs("FLOOR")}/>
             <text x="284" y="220" text-anchor="middle" fill="#fff" font-size="14" font-weight="800" pointer-events="none">ARENA FLOOR / PIT</text>`
      }
    </svg>`;
  }

  function openEventModal(eventId) {
    const ev = TICKET_DATA.events.find((e) => e.id === eventId);
    if (!ev) return;

    state.activeEvent = ev;
    state.selectedSection = null;
    state.selectedListing = null;
    state.seatType = "all";
    state.maxPrice = 650;
    state.mapZoom = 1;
    clearInterval(state.checkoutInterval);

    els.modalEventTitle.textContent = ev.title;
    els.modalEventBadge.textContent = ev.badge || "VERIFIED";
    els.modalEventSub.textContent = `${ev.dateDisplay} • ${ev.timeDisplay} • ${ev.venue}, ${ev.city}`;
    els.emSaveBtn.classList.toggle("saved", isSaved(ev.id));

    els.maxPriceSlider.value = 650;
    els.maxPriceValue.textContent = "$650+";
    els.seatTypePills.querySelectorAll(".type-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.type === "all");
    });

    showModalStep("seats");
    renderSeatMapAndListings();
    els.eventModalBackdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeEventModal() {
    clearInterval(state.checkoutInterval);
    els.eventModalBackdrop.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function showModalStep(step) {
    els.seatSelectionView.classList.toggle("hidden", step !== "seats");
    els.checkoutView.classList.toggle("hidden", step !== "checkout");
    els.confirmationView.classList.toggle("hidden", step !== "confirm");
    els.emBackBtn.classList.toggle("hidden", step !== "checkout");
  }

  function renderSeatMapAndListings() {
    const ev = state.activeEvent;
    if (!ev) return;

    // 1. Render SVG Map
    els.seatmapSvgWrap.innerHTML = renderVenueSvg(ev);
    els.seatmapSvgWrap.style.transform = `scale(${state.mapZoom})`;

    // Wire SVG section hover & click
    els.seatmapSvgWrap.querySelectorAll(".venue-section").forEach((node) => {
      const sec = node.dataset.section;
      const secListings = ev.listings.filter((l) => l.section === sec);

      node.addEventListener("mouseenter", (e) => {
        if (!secListings.length) return;
        const low = Math.min(...secListings.map((l) => (state.includeFees ? calcWithFees(l.price) : l.price)));
        els.seatmapTooltip.innerHTML = `<strong>Section ${sec}</strong><br/>From ${formatMoney(low)} • ${secListings.length} listing${secListings.length > 1 ? "s" : ""}`;
        els.seatmapTooltip.classList.remove("hidden");
        positionTooltip(e);
      });

      node.addEventListener("mousemove", positionTooltip);

      node.addEventListener("mouseleave", () => {
        els.seatmapTooltip.classList.add("hidden");
      });

      node.addEventListener("click", () => {
        if (!secListings.length) {
          showToast(`Section ${sec} is currently sold out.`);
          return;
        }
        state.selectedSection = state.selectedSection === sec ? null : sec;
        renderSeatMapAndListings();
      });
    });

    // Update map footer hint
    if (state.selectedSection) {
      els.selectedSectionHint.textContent = `Filtering seats in Section ${state.selectedSection}`;
      els.clearSectionBtn.classList.remove("hidden");
    } else {
      els.selectedSectionHint.textContent = "Click any colored section on the map to filter seats, or browse all listings on the right.";
      els.clearSectionBtn.classList.add("hidden");
    }

    // 2. Filter & Sort Listings
    let list = ev.listings.filter((l) => {
      if (state.selectedSection && l.section !== state.selectedSection) return false;
      if (state.seatType !== "all" && l.type !== state.seatType) return false;
      const comparePrice = state.includeFees ? calcWithFees(l.price) : l.price;
      if (state.maxPrice < 650 && comparePrice > state.maxPrice) return false;
      return true;
    });

    if (state.seatSort === "lowest") {
      list.sort((a, b) => a.price - b.price);
    } else if (state.seatSort === "highest") {
      list.sort((a, b) => b.price - a.price);
    } else if (state.seatSort === "best") {
      const rank = { platinum: 0, standard: 1, resale: 2 };
      list.sort((a, b) => rank[a.type] - rank[b.type] || b.price - a.price);
    }

    els.listingsCountText.textContent = `${list.length} ${list.length === 1 ? "listing" : "listings"} available`;

    if (list.length === 0) {
      els.seatListingsList.innerHTML = `<div class="drawer-empty"><strong>No tickets match your seat filters</strong><p style="margin-top:6px;font-size:13px;">Try raising the max price slider or clearing the selected section.</p></div>`;
      return;
    }

    const typeLabel = {
      standard: "Standard Admission",
      resale: "Verified Resale Ticket",
      platinum: "Official Platinum"
    };
    const typeDot = {
      standard: "var(--tm-blue)",
      resale: "var(--tm-resale)",
      platinum: "var(--tm-platinum)"
    };

    els.seatListingsList.innerHTML = list
      .map((l) => {
        const displayPrice = state.includeFees ? calcWithFees(l.price) : l.price;
        return `
        <div class="seat-listing-card" data-listing-id="${l.id}" data-listing-sec="${l.section}">
          <div class="sl-left">
            <span class="sl-dot" style="background:${typeDot[l.type]}"></span>
            <div>
              <div class="sl-section">Sec ${l.section} • Row ${l.row}</div>
              <div class="sl-type">${typeLabel[l.type]} • Seats ${l.seats}</div>
              <span class="sl-perk">${l.perk}</span>
            </div>
          </div>
          <div class="sl-right">
            <div class="sl-price">${formatMoney(displayPrice)}</div>
            <div class="sl-price-note">${state.includeFees ? "ea incl. fees" : "ea + fees"}</div>
          </div>
        </div>`;
      })
      .join("");

    // Listing hover highlights map section; click opens checkout
    els.seatListingsList.querySelectorAll(".seat-listing-card").forEach((card) => {
      card.addEventListener("mouseenter", () => {
        const target = els.seatmapSvgWrap.querySelector(`[data-section="${card.dataset.listingSec}"]`);
        if (target) target.classList.add("selected");
      });
      card.addEventListener("mouseleave", () => {
        const target = els.seatmapSvgWrap.querySelector(`[data-section="${card.dataset.listingSec}"]`);
        if (target && state.selectedSection !== card.dataset.listingSec) {
          target.classList.remove("selected");
        }
      });
      card.addEventListener("click", () => {
        const listing = ev.listings.find((x) => x.id === card.dataset.listingId);
        if (listing) startCheckout(listing);
      });
    });
  }

  function positionTooltip(e) {
    const rect = els.seatmapSvgWrap.parentElement.getBoundingClientRect();
    els.seatmapTooltip.style.left = `${Math.min(rect.width - 170, Math.max(10, e.clientX - rect.left + 14))}px`;
    els.seatmapTooltip.style.top = `${Math.max(10, e.clientY - rect.top - 48)}px`;
  }

  // --------------------------------------------------------------------------
  // CHECKOUT FLOW & SAFETIX CONFIRMATION
  // --------------------------------------------------------------------------
  function startCheckout(listing) {
    state.selectedListing = listing;
    const ev = state.activeEvent;
    const qty = state.ticketQty;
    const subtotal = listing.price * qty;
    const serviceFee = +(subtotal * 0.18).toFixed(2);
    const facilityFee = +(6.5 * qty).toFixed(2);
    const orderFee = 4.95;
    const total = +(subtotal + serviceFee + facilityFee + orderFee).toFixed(2);

    if (state.user) {
      $("buyerName").value = state.user.name;
      $("buyerEmail").value = state.user.email;
    }

    els.checkoutBtnTotal.textContent = formatMoney(total);
    els.orderSummaryCard.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-event-box">
        <img src="${ev.image}" alt="${ev.title}" />
        <div>
          <strong style="font-size:14px;display:block;margin-bottom:2px;">${ev.title}</strong>
          <span style="font-size:12px;color:var(--text-secondary);">${ev.dateDisplay} • ${ev.timeDisplay}<br/>${ev.venue}</span>
        </div>
      </div>
      <div class="summary-line">
        <span>Section ${listing.section}, Row ${listing.row}</span>
        <strong>${qty} ${qty > 1 ? "Tickets" : "Ticket"}</strong>
      </div>
      <div class="summary-line">
        <span>Tickets (${formatMoney(listing.price)} × ${qty})</span>
        <strong>${formatMoney(subtotal)}</strong>
      </div>
      <div class="summary-line">
        <span>Service Fee</span>
        <strong>${formatMoney(serviceFee)}</strong>
      </div>
      <div class="summary-line">
        <span>Facility Charge</span>
        <strong>${formatMoney(facilityFee)}</strong>
      </div>
      <div class="summary-line">
        <span>Order Processing Fee</span>
        <strong>${formatMoney(orderFee)}</strong>
      </div>
      <div class="summary-line">
        <span>SafeTix™ Mobile Delivery</span>
        <strong style="color:#16a34a;">FREE</strong>
      </div>
      <div class="summary-total">
        <span>Total</span>
        <span>${formatMoney(total)}</span>
      </div>
    `;

    // Start 8:00 countdown hold timer
    state.checkoutSeconds = 480;
    updateCheckoutTimerDisplay();
    clearInterval(state.checkoutInterval);
    state.checkoutInterval = setInterval(() => {
      state.checkoutSeconds--;
      if (state.checkoutSeconds <= 0) {
        clearInterval(state.checkoutInterval);
        showToast("Your ticket hold expired. Please select seats again.");
        showModalStep("seats");
        return;
      }
      updateCheckoutTimerDisplay();
    }, 1000);

    showModalStep("checkout");
  }

  function updateCheckoutTimerDisplay() {
    const m = Math.floor(state.checkoutSeconds / 60);
    const s = state.checkoutSeconds % 60;
    els.checkoutTimer.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function completeDemoOrder(e) {
    e.preventDefault();
    clearInterval(state.checkoutInterval);

    const ev = state.activeEvent;
    const listing = state.selectedListing;
    const qty = state.ticketQty;
    const total = els.checkoutBtnTotal.textContent;
    const orderNumber = `TM-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const seatStart = Math.floor(1 + Math.random() * 6);
    const seatLabel = qty === 1 ? `${seatStart}` : `${seatStart}-${seatStart + qty - 1}`;

    const order = {
      orderNumber,
      eventId: ev.id,
      title: ev.title,
      venue: `${ev.venue}, ${ev.city}`,
      date: `${ev.dateDisplay} • ${ev.timeDisplay}`,
      image: ev.image,
      section: listing.section,
      row: listing.row,
      seats: seatLabel,
      qty,
      total,
      buyerName: $("buyerName").value,
      purchasedAt: new Date().toLocaleDateString()
    };

    state.orders.unshift(order);
    saveJSON(STORAGE_KEYS.orders, state.orders);
    updateHeaderBadges();

    els.confirmationView.innerHTML = `
      <div class="confirm-wrapper">
        <div class="confirm-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2>You're Going! Order Confirmed</h2>
        <p>Order <strong>#${order.orderNumber}</strong> • Confirmation sent to <strong>${$("buyerEmail").value}</strong></p>

        <div class="safetix-pass">
          <div class="pass-header">
            <div class="pass-header-top">
              <span>SAFETIX™ MOBILE ENTRY</span>
              <span>${order.qty} ${order.qty > 1 ? "TICKETS" : "TICKET"}</span>
            </div>
            <div class="pass-seat-grid">
              <div><span>SEC</span><strong>${order.section}</strong></div>
              <div><span>ROW</span><strong>${order.row}</strong></div>
              <div><span>SEAT</span><strong>${order.seats}</strong></div>
            </div>
          </div>
          <div class="pass-body">
            <h4>${order.title}</h4>
            <p>${order.date}<br/>${order.venue}</p>
            <div class="safetix-barcode">
              <div class="barcode-bars">
                <div class="barcode-scanline"></div>
              </div>
              <div class="barcode-note">Encrypted SafeTix™ • Screenshots will not get you in</div>
            </div>
          </div>
        </div>

        <div class="confirm-actions">
          <button class="btn-primary" id="viewInMyTicketsBtn">View in My Tickets</button>
          <button class="btn-secondary" id="addToWalletBtn">Add to Mobile Wallet</button>
          <button class="btn-secondary" id="doneOrderBtn">Continue Browsing</button>
        </div>
      </div>
    `;

    $("viewInMyTicketsBtn").addEventListener("click", () => {
      closeEventModal();
      openSideDrawer("tickets");
    });
    $("addToWalletBtn").addEventListener("click", () => {
      showToast("SafeTix™ pass saved to demo mobile wallet!");
    });
    $("doneOrderBtn").addEventListener("click", closeEventModal);

    showModalStep("confirm");
    showToast(`Order #${order.orderNumber} confirmed!`);
  }

  // --------------------------------------------------------------------------
  // SIDE DRAWER (MY TICKETS & SAVED EVENTS)
  // --------------------------------------------------------------------------
  function openSideDrawer(mode) {
    if (mode === "tickets") {
      els.drawerTitle.textContent = `My Tickets (${state.orders.length})`;
      if (state.orders.length === 0) {
        els.drawerBody.innerHTML = `<div class="drawer-empty"><strong>No tickets purchased yet</strong><p style="margin-top:6px;font-size:13px;">Select any event, pick seats on the interactive map, and complete a demo checkout to generate your SafeTix™ mobile pass.</p></div>`;
      } else {
        els.drawerBody.innerHTML = state.orders
          .map(
            (o) => `
            <div class="safetix-pass" style="margin:0;max-width:100%;">
              <div class="pass-header">
                <div class="pass-header-top">
                  <span>ORDER #${o.orderNumber}</span>
                  <span>${o.qty} ${o.qty > 1 ? "TICKETS" : "TICKET"}</span>
                </div>
                <div class="pass-seat-grid">
                  <div><span>SEC</span><strong>${o.section}</strong></div>
                  <div><span>ROW</span><strong>${o.row}</strong></div>
                  <div><span>SEAT</span><strong>${o.seats}</strong></div>
                </div>
              </div>
              <div class="pass-body">
                <h4>${o.title}</h4>
                <p>${o.date}<br/>${o.venue}</p>
                <div class="safetix-barcode" style="margin-bottom:12px;">
                  <div class="barcode-bars"><div class="barcode-scanline"></div></div>
                  <div class="barcode-note">Active SafeTix™ Pass • Paid ${o.total}</div>
                </div>
                <div style="display:flex;gap:8px;">
                  <button class="btn-secondary" style="flex:1;padding:8px;font-size:12px;" data-transfer-order="${o.orderNumber}">Transfer</button>
                  <button class="btn-secondary" style="flex:1;padding:8px;font-size:12px;color:#b91c1c;" data-cancel-order="${o.orderNumber}">Cancel Ticket</button>
                </div>
              </div>
            </div>`
          )
          .join("");

        els.drawerBody.querySelectorAll("[data-transfer-order]").forEach((btn) => {
          btn.addEventListener("click", () => showToast(`Transfer link copied for Order #${btn.dataset.transferOrder}`));
        });
        els.drawerBody.querySelectorAll("[data-cancel-order]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.orders = state.orders.filter((x) => x.orderNumber !== btn.dataset.cancelOrder);
            saveJSON(STORAGE_KEYS.orders, state.orders);
            updateHeaderBadges();
            openSideDrawer("tickets");
            showToast("order removed.");
          });
        });
      }
    } else {
      const savedEvents = TICKET_DATA.events.filter((e) => state.savedIds.includes(e.id));
      els.drawerTitle.textContent = `Saved Events (${savedEvents.length})`;
      if (savedEvents.length === 0) {
        els.drawerBody.innerHTML = `<div class="drawer-empty"><strong>No saved events yet</strong><p style="margin-top:6px;font-size:13px;">Tap the heart icon on any event card to bookmark it here.</p></div>`;
      } else {
        els.drawerBody.innerHTML = savedEvents
          .map(
            (ev) => `
            <div class="drawer-item-card">
              <img src="${ev.image}" alt="${ev.title}" />
              <div style="flex:1;min-width:0;">
                <strong style="font-size:14px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ev.title}</strong>
                <span style="font-size:12px;color:var(--text-secondary);display:block;margin-bottom:6px;">${ev.dateDisplay} • ${ev.city}</span>
                <div style="display:flex;gap:8px;">
                  <button class="card-cta" data-drawer-open="${ev.id}">See Tickets</button>
                  <button class="link-btn" data-drawer-unsave="${ev.id}">Remove</button>
                </div>
              </div>
            </div>`
          )
          .join("");

        els.drawerBody.querySelectorAll("[data-drawer-open]").forEach((btn) => {
          btn.addEventListener("click", () => {
            closeSideDrawer();
            openEventModal(btn.dataset.drawerOpen);
          });
        });
        els.drawerBody.querySelectorAll("[data-drawer-unsave]").forEach((btn) => {
          btn.addEventListener("click", () => {
            toggleSave(btn.dataset.drawerUnsave, true);
            openSideDrawer("saved");
          });
        });
      }
    }

    els.sideDrawerBackdrop.classList.remove("hidden");
  }

  function closeSideDrawer() {
    els.sideDrawerBackdrop.classList.add("hidden");
  }

  // --------------------------------------------------------------------------
  // SELL TICKETS MODAL (ACTUALLY ADDS LIVE LISTING TO THE EVENT!)
  // --------------------------------------------------------------------------
  function populateSellEvents() {
    els.sellEventSelect.innerHTML = TICKET_DATA.events
      .map((ev) => `<option value="${ev.id}">${ev.title} (${ev.city})</option>`)
      .join("");
  }

  function openSellModal(e) {
    e.preventDefault();
    populateSellEvents();
    els.sellModalBackdrop.classList.remove("hidden");
  }

  // --------------------------------------------------------------------------
  // INITIALIZATION & EVENT LISTENERS
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Region selector
    els.regionBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      els.regionDropdown.classList.toggle("hidden");
    });

    els.regionDropdown.querySelectorAll(".region-option").forEach((opt) => {
      opt.addEventListener("click", () => {
        els.regionDropdown.querySelectorAll(".region-option").forEach((o) => o.classList.remove("active"));
        opt.classList.add("active");
        els.regionBtn.querySelector(".flag-badge").textContent = opt.dataset.region;
        els.regionLabel.textContent = opt.dataset.label;
        els.regionDropdown.classList.add("hidden");
        showToast(`Switched region to ${opt.dataset.label}`);
      });
    });

    document.addEventListener("click", (e) => {
      if (!els.regionDropdown.contains(e.target) && !els.regionBtn.contains(e.target)) {
        els.regionDropdown.classList.add("hidden");
      }
      if (!els.autocompleteDropdown.contains(e.target) && e.target !== els.searchInput) {
        els.autocompleteDropdown.classList.add("hidden");
      }
    });

    // Brand Home reset
    els.brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      resetAllFilters();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Header Nav Categories
    document.querySelectorAll("[data-nav-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCategoryFilter(btn.dataset.navCat, true);
        els.mobileNav.classList.add("hidden");
      });
    });

    els.citiesNavBtn.addEventListener("click", () => {
      document.getElementById("cities").scrollIntoView({ behavior: "smooth" });
    });

    els.mobileMenuBtn.addEventListener("click", () => {
      els.mobileNav.classList.toggle("hidden");
    });

    // Utility toast links
    document.querySelectorAll("[data-toast]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        showToast(el.dataset.toast);
      });
    });

    // Search bar
    els.locationSelect.addEventListener("change", () => {
      state.location = els.locationSelect.value;
      renderDiscoverEvents();
    });

    els.dateSelect.addEventListener("change", () => {
      state.date = els.dateSelect.value;
      renderDiscoverEvents();
    });

    els.searchInput.addEventListener("input", () => {
      state.query = els.searchInput.value;
      renderAutocomplete();
      renderDiscoverEvents();
    });

    els.searchInput.addEventListener("focus", renderAutocomplete);

    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        els.autocompleteDropdown.classList.add("hidden");
        document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
      }
    });

    els.clearSearchBtn.addEventListener("click", () => {
      els.searchInput.value = "";
      state.query = "";
      els.clearSearchBtn.classList.add("hidden");
      els.autocompleteDropdown.classList.add("hidden");
      renderDiscoverEvents();
    });

    els.searchSubmitBtn.addEventListener("click", () => {
      state.query = els.searchInput.value;
      els.autocompleteDropdown.classList.add("hidden");
      renderDiscoverEvents();
      document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
    });

    // Trending query chips
    document.querySelectorAll(".trend-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.dataset.query;
        els.searchInput.value = q;
        state.query = q;
        els.clearSearchBtn.classList.remove("hidden");
        renderDiscoverEvents();
        document.getElementById("discover").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Hero Carousel controls
    els.heroPrev.addEventListener("click", () => {
      goToHeroSlide(state.heroIndex - 1);
      startHeroAutoplay();
    });
    els.heroNext.addEventListener("click", () => {
      goToHeroSlide(state.heroIndex + 1);
      startHeroAutoplay();
    });

    // Trending scroll buttons
    els.trendPrev.addEventListener("click", () => {
      els.trendingTrack.scrollBy({ left: -340, behavior: "smooth" });
    });
    els.trendNext.addEventListener("click", () => {
      els.trendingTrack.scrollBy({ left: 340, behavior: "smooth" });
    });

    // Discover filters & sort
    els.categoryTabs.querySelectorAll(".cat-tab").forEach((tab) => {
      tab.addEventListener("click", () => setCategoryFilter(tab.dataset.cat, false));
    });

    els.sortSelect.addEventListener("change", () => {
      state.sort = els.sortSelect.value;
      renderDiscoverEvents();
    });

    els.presaleOnlyToggle.addEventListener("change", () => {
      state.presaleOnly = els.presaleOnlyToggle.checked;
      renderDiscoverEvents();
    });

    els.clearAllFiltersBtn.addEventListener("click", resetAllFilters);
    els.resetEmptyBtn.addEventListener("click", resetAllFilters);

    // Event Modal & Seat Controls
    els.closeEventModal.addEventListener("click", closeEventModal);
    els.eventModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.eventModalBackdrop) closeEventModal();
    });
    els.emBackBtn.addEventListener("click", () => {
      clearInterval(state.checkoutInterval);
      showModalStep("seats");
    });
    els.emSaveBtn.addEventListener("click", () => {
      if (state.activeEvent) toggleSave(state.activeEvent.id);
    });
    els.clearSectionBtn.addEventListener("click", () => {
      state.selectedSection = null;
      renderSeatMapAndListings();
    });
    els.zoomInBtn.addEventListener("click", () => {
      state.mapZoom = Math.min(1.45, +(state.mapZoom + 0.15).toFixed(2));
      els.seatmapSvgWrap.style.transform = `scale(${state.mapZoom})`;
    });
    els.zoomOutBtn.addEventListener("click", () => {
      state.mapZoom = Math.max(0.8, +(state.mapZoom - 0.15).toFixed(2));
      els.seatmapSvgWrap.style.transform = `scale(${state.mapZoom})`;
    });
    els.zoomResetBtn.addEventListener("click", () => {
      state.mapZoom = 1;
      els.seatmapSvgWrap.style.transform = "scale(1)";
    });
    els.ticketQtySelect.addEventListener("change", () => {
      state.ticketQty = Number(els.ticketQtySelect.value);
    });
    els.maxPriceSlider.addEventListener("input", () => {
      state.maxPrice = Number(els.maxPriceSlider.value);
      els.maxPriceValue.textContent = state.maxPrice >= 650 ? "$650+" : `$${state.maxPrice}`;
      renderSeatMapAndListings();
    });
    els.seatTypePills.querySelectorAll(".type-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        els.seatTypePills.querySelectorAll(".type-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        state.seatType = pill.dataset.type;
        renderSeatMapAndListings();
      });
    });
    els.includeFeesToggle.addEventListener("change", () => {
      state.includeFees = els.includeFeesToggle.checked;
      renderSeatMapAndListings();
    });
    els.seatSortSelect.addEventListener("change", () => {
      state.seatSort = els.seatSortSelect.value;
      renderSeatMapAndListings();
    });
    els.checkoutForm.addEventListener("submit", completeDemoOrder);

    // Drawers
    els.openSavedBtn.addEventListener("click", () => openSideDrawer("saved"));
    els.openMyTicketsBtn.addEventListener("click", () => openSideDrawer("tickets"));
    els.closeDrawerBtn.addEventListener("click", closeSideDrawer);
    els.sideDrawerBackdrop.addEventListener("click", (e) => {
      if (e.target === els.sideDrawerBackdrop) closeSideDrawer();
    });

    // Auth Modal
    els.signInBtn.addEventListener("click", () => {
      if (state.user) {
        if (confirm(`Signed in as ${state.user.name} (${state.user.email}). Sign out?`)) {
          state.user = null;
          saveJSON(STORAGE_KEYS.user, null);
          updateHeaderBadges();
          showToast("Signed out.");
        }
        return;
      }
      els.authModalBackdrop.classList.remove("hidden");
    });
    els.closeAuthModal.addEventListener("click", () => els.authModalBackdrop.classList.add("hidden"));
    els.authModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.authModalBackdrop) els.authModalBackdrop.classList.add("hidden");
    });
    els.authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.user = { name: els.authName.value.trim(), email: els.authEmail.value.trim() };
      saveJSON(STORAGE_KEYS.user, state.user);
      updateHeaderBadges();
      els.authModalBackdrop.classList.add("hidden");
      showToast(`Welcome back, ${state.user.name}!`);
    });

    // Sell Tickets Modal
    els.sellTicketsLink.addEventListener("click", openSellModal);
    els.footerSellLink.addEventListener("click", openSellModal);
    els.closeSellModal.addEventListener("click", () => els.sellModalBackdrop.classList.add("hidden"));
    els.sellModalBackdrop.addEventListener("click", (e) => {
      if (e.target === els.sellModalBackdrop) els.sellModalBackdrop.classList.add("hidden");
    });
    els.sellForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const ev = TICKET_DATA.events.find((x) => x.id === els.sellEventSelect.value);
      if (ev) {
        const sec = $("sellSection").value.trim().toUpperCase() || "104";
        const row = $("sellRow").value.trim().toUpperCase() || "G";
        const price = Number($("sellPrice").value) || 150;
        ev.listings.unshift({
          id: "user-" + Date.now(),
          section: sec,
          row,
          seats: "1-2",
          price,
          type: "resale",
          perk: "Your Verified Fan Listing"
        });
        els.sellModalBackdrop.classList.add("hidden");
        renderDiscoverEvents();
        showToast(`Listed Sec ${sec} Row ${row} at $${price} on ${ev.title}!`);
        openEventModal(ev.id);
      }
    });

    // Keyboard Escape closes modals/drawers
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeEventModal();
        closeSideDrawer();
        els.authModalBackdrop.classList.add("hidden");
        els.sellModalBackdrop.classList.add("hidden");
      }
    });
  }

  function init() {
    updateHeaderBadges();
    renderHero();
    startHeroAutoplay();
    renderTrending();
    renderCategories();
    renderDiscoverEvents();
    renderPresales();
    startPresaleClock();
    renderCities();
    bindEvents();
  }

  init();
})();
