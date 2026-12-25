/**
 * Shared site behaviour: prices from config, booking list, sticky CTA.
 */
(function () {
  "use strict";

  var cfg = window.MM_CONFIG || {};
  var pricing = cfg.pricing || {};
  var sessions = cfg.sessions || [];
  var experiences = cfg.experiences || [];
  var email = (cfg.contact && cfg.contact.email) || "ruy@madridminds.com";

  function formatEuro(n) {
    if (typeof n !== "number") return "";
    return "€" + n;
  }

  function inviteUnlocked() {
    var key = pricing.inviteStorageKey || "mm-invite";
    try {
      return sessionStorage.getItem(key) === "1";
    } catch (e) {
      return false;
    }
  }

  function unlockInvite() {
    var key = pricing.inviteStorageKey || "mm-invite";
    try {
      sessionStorage.setItem(key, "1");
    } catch (e) {}
  }

  /** Soft personal-invite unlock via ?invite= or ?code= matching pricing.inviteCode */
  function applyInviteFromQuery() {
    var code = pricing.inviteCode;
    if (!code) return;
    try {
      var params = new URLSearchParams(window.location.search);
      var given = params.get("invite") || params.get("code");
      if (given && given.toLowerCase() === String(code).toLowerCase()) {
        unlockInvite();
      }
    } catch (e) {}
  }

  function experiencePrice() {
    if (inviteUnlocked() && typeof pricing.invitePerPerson === "number") {
      return pricing.invitePerPerson;
    }
    return typeof pricing.experiencePerPerson === "number"
      ? pricing.experiencePerPerson
      : pricing.experienceForTwo;
  }

  function bundlePrice() {
    if (typeof pricing.bundlePerPerson !== "number") return null;
    return pricing.bundlePerPerson;
  }

  function fillPrices() {
    applyInviteFromQuery();
    var invited = inviteUnlocked();
    document.querySelectorAll("[data-mm-price]").forEach(function (el) {
      var key = el.getAttribute("data-mm-price");
      if (key === "experience") el.textContent = formatEuro(experiencePrice());
      if (key === "bundle") {
        var b = bundlePrice();
        el.textContent = b == null ? "" : formatEuro(b);
      }
    });
    document.querySelectorAll("[data-mm-invite-note]").forEach(function (el) {
      el.hidden = !invited;
    });
  }

  function t(key, fallback) {
    var dict = window.MM_I18N && window.MM_I18N.dict;
    if (!dict || !key) return fallback;
    var cur = dict;
    var parts = key.split(".");
    for (var i = 0; i < parts.length; i++) {
      cur = cur[parts[i]];
      if (cur == null) return fallback;
    }
    return cur;
  }

  function pageHref(path) {
    if (window.MM_I18N && typeof window.MM_I18N.href === "function") {
      return window.MM_I18N.href(path);
    }
    return path;
  }

  function fillDuration() {
    var published = cfg.duration && cfg.duration.published && cfg.duration.label;
    if (!published) {
      document.querySelectorAll("[data-mm-duration]").forEach(function (el) {
        var item = el.closest(".practical-item, .pill, li");
        if (item) item.remove();
        else el.remove();
      });
      return;
    }
    var label = t("common.duration", cfg.duration.label);
    document.querySelectorAll("[data-mm-duration]").forEach(function (el) {
      el.textContent = label;
    });
  }

  function fillEnglish() {
    var note = t("common.englishLevel", cfg.englishLevelNote || "Comfortable following English");
    document.querySelectorAll("[data-mm-english]").forEach(function (el) {
      el.textContent = note;
    });
  }

  function experienceById(id) {
    for (var i = 0; i < experiences.length; i++) {
      if (experiences[i].id === id) return experiences[i];
    }
    return null;
  }

  function isBookableSession(session) {
    return !session || session.bookable !== false;
  }

  function bookableSessions() {
    return sessions.filter(isBookableSession);
  }

  function mailLink(subject) {
    return (
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(subject || "Book Discover Chess")
    );
  }

  function emptyCard(exp, featured) {
    var isFirst = exp.id === "the-first-move";
    var status = isFirst
      ? t("book.datesSoon", "New dates coming soon")
      : t("book.nextDatesSoon", "New dates coming soon");
    var copy = isFirst
      ? t(
          "book.firstMoveWait",
          "A beginner evening for people who have never played. Register your interest and we’ll send the next date as soon as it’s set."
        )
      : t(
          "book.lessOftenWait",
          "New dates coming soon. Leave your email and we’ll tell you when the next evening is set."
        );
    var aboutHref = pageHref(exp.href || "/experiences.html");
    var actions = isFirst
      ? '<a class="btn btn-primary" href="' +
        mailLink(t("book.bookSubject", "Book Discover Chess")) +
        '">' +
        t("common.bookFirstMove", "Book Discover Chess") +
        "</a>" +
        '<a class="btn btn-ghost" href="#waitlist">' +
        t("common.getNotified", "Get notified of the next dates") +
        "</a>"
      : '<a class="btn btn-primary" href="#waitlist">' +
        t("common.getNotified", "Get notified of the next dates") +
        "</a>" +
        '<a class="btn btn-ghost" href="' +
        aboutHref +
        '">' +
        t("common.aboutThisEvening", "About this evening") +
        "</a>";
    var nameKey =
      isFirst ? "firstMove" : exp.id === "think-ahead" ? "thinkAhead" : "gamePlan";
    var name = t("experiences." + nameKey + "Name", exp.name || "Experience");
    var labelKey =
      isFirst ? "begin" : exp.id === "think-ahead" ? "think" : "plan";
    var label = t("experiences." + labelKey, exp.label || "");
    var eyebrow = exp.number && label ? exp.number + " · " + label : status;
    return (
      '<article class="event-card' +
      (featured ? " event-card--featured" : " event-card--soon") +
      '">' +
      '<p class="event-card-label">' +
      eyebrow +
      "</p>" +
      "<h2>" +
      name +
      "</h2>" +
      '<p class="event-card-status">' +
      status +
      "</p>" +
      "<p>" +
      copy +
      "</p>" +
      '<ul class="event-meta-list">' +
      '<li><span data-mm-price="experience"></span> ' +
      t("common.perPerson", "per person") +
      "</li>" +
      "</ul>" +
      '<div class="event-card-actions">' +
      actions +
      "</div>" +
      "</article>"
    );
  }

  function sessionCard(session, featured) {
    var bookable = isBookableSession(session);
    var exp = experienceById(session.experienceId) || {};
    var label = t(
      "events.sessions." + session.id + ".title",
      session.title || exp.name || "Experience"
    );
    var tagline = t(
      "events.sessions." + session.id + ".tagline",
      session.tagline || exp.tagline || ""
    );
    var dateLabel = t(
      "events.sessions." + session.id + ".dateLabel",
      session.dateLabel || ""
    );
    var meta = "";
    if (session.timeLabel) {
      meta += "<li>" + escapeHtml(session.timeLabel) + "</li>";
    }
    if (session.city) meta += "<li>" + escapeHtml(session.city) + "</li>";
    if (session.seatsLabel) {
      meta += "<li>" + escapeHtml(session.seatsLabel) + "</li>";
    }
    if (bookable) {
      meta +=
        '<li><span data-mm-price="experience"></span> ' +
        t("common.perPerson", "per person") +
        "</li>";
    }
    var actions = "";
    if (bookable) {
      actions =
        '<div class="event-card-actions">' +
        '<a class="btn btn-primary" href="' +
        mailLink(session.mailtoSubject || "Book " + (exp.name || "MadridMinds")) +
        '">' +
        t("common.book", "Book") +
        "</a>" +
        "</div>";
    }
    return (
      '<article class="event-card' +
      (featured ? " event-card--featured" : "") +
      (bookable ? "" : " event-card--announce") +
      '">' +
      '<p class="event-card-label">' +
      escapeHtml(label) +
      "</p>" +
      "<h2>" +
      escapeHtml(dateLabel) +
      "</h2>" +
      (tagline ? "<p>" + escapeHtml(tagline) + "</p>" : "") +
      (meta ? '<ul class="event-meta-list">' + meta + "</ul>" : "") +
      actions +
      "</article>"
    );
  }

  function renderBooking() {
    var root = document.getElementById("booking-list");
    if (!root) return;
    var bookable = bookableSessions();
    var html = "";
    var idsWithDates = {};

    bookable.forEach(function (session, index) {
      if (session.experienceId) idsWithDates[session.experienceId] = true;
      html += sessionCard(session, index === 0);
    });

    var order = ["the-first-move", "think-ahead", "game-plan"];
    order.forEach(function (id) {
      if (idsWithDates[id]) return;
      var exp = experienceById(id);
      if (!exp) return;
      html += emptyCard(exp, !bookable.length && id === "the-first-move");
    });

    root.hidden = false;
    root.innerHTML = html;
    fillPrices();
  }

  function stickyCta() {
    var bar = document.querySelector("[data-sticky-cta]");
    if (!bar) return;
    var hero = document.querySelector(".page-hero, .hero");
    var signup = document.getElementById("notify");
    function update() {
      var threshold = hero ? hero.getBoundingClientRect().bottom : 280;
      var signupInView = false;
      if (signup) {
        var rect = signup.getBoundingClientRect();
        signupInView = rect.top < window.innerHeight && rect.bottom > 0;
      }
      bar.classList.toggle("is-visible", threshold < 0 && !signupInView);
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderProof() {
    var features = cfg.features || {};
    var quotes = features.testimonials || [];
    var logos = features.clientLogos || [];

    var quoteRoot = document.querySelector("[data-mm-testimonials]");
    var quoteSection = document.querySelector('[data-proof="testimonials"]');
    if (quoteRoot && quoteSection && quotes.length) {
      quoteSection.hidden = false;
      quoteSection.removeAttribute("aria-hidden");
      quoteRoot.innerHTML = quotes
        .map(function (item) {
          var quote = escapeHtml(item.quote);
          var by = escapeHtml(item.attribution);
          var role = escapeHtml(item.role);
          return (
            '<blockquote class="proof-quote"><p>' +
            quote +
            "</p><footer>" +
            by +
            (role ? "<span>" + role + "</span>" : "") +
            "</footer></blockquote>"
          );
        })
        .join("");
    }

    var logoRoot = document.querySelector("[data-mm-logos]");
    var logoSection = document.querySelector('[data-proof="logos"]');
    if (logoRoot && logoSection && logos.length) {
      logoSection.hidden = false;
      logoSection.removeAttribute("aria-hidden");
      logoRoot.innerHTML = logos
        .map(function (logo) {
          var src = escapeHtml(logo.src);
          var alt = escapeHtml(logo.alt || logo.name || "Client");
          return '<div class="proof-logo"><img src="' + src + '" alt="' + alt + '" /></div>';
        })
        .join("");
    }
  }

  function homeFinalCta() {
    var root = document.querySelector("[data-mm-home-final]");
    if (!root) return;
    var hasDates = bookableSessions().length > 0;
    var withDates = root.querySelector('[data-final-mode="has-dates"]');
    var noDates = root.querySelector('[data-final-mode="no-dates"]');
    if (withDates) withDates.hidden = !hasDates;
    if (noDates) noDates.hidden = hasDates;
  }

  function renderEventsPage() {
    var upcomingRoot = document.getElementById("events-upcoming");
    var pastRoot = document.getElementById("events-past");
    if (!upcomingRoot && !pastRoot) return;

    if (upcomingRoot) {
      if (!sessions.length) {
        upcomingRoot.innerHTML =
          '<p class="lede">' +
          escapeHtml(
            t(
              "events.noUpcoming",
              "No public dates announced yet. Leave your email on the Book page and we’ll tell you when the next evening is set."
            )
          ) +
          "</p>" +
          '<p class="section-cta"><a class="btn btn-primary" href="' +
          pageHref("/book.html") +
          '">' +
          escapeHtml(t("common.getNotified", "Get notified of the next dates")) +
          "</a></p>";
      } else {
        var html = "";
        sessions.forEach(function (session, index) {
          html += sessionCard(session, index === 0);
        });
        upcomingRoot.innerHTML = html;
        fillPrices();
      }
    }

    if (pastRoot) {
      var past = cfg.pastEvents || [];
      if (!past.length) {
        pastRoot.hidden = true;
        return;
      }
      pastRoot.innerHTML = past
        .map(function (event) {
          var feature = event.feature
            ? '<figure class="events-feature"><img src="' +
              escapeHtml(event.feature) +
              '" alt="" loading="lazy" /></figure>'
            : "";
          var support = (event.photos || [])
            .slice(0, 2)
            .map(function (src) {
              return (
                '<figure class="events-support-item"><img src="' +
                escapeHtml(src) +
                '" alt="" loading="lazy" /></figure>'
              );
            })
            .join("");
          return (
            '<article class="events-past-card">' +
            '<div class="events-past-copy">' +
            '<p class="kicker">' +
            escapeHtml(
              t("events.past." + event.id + ".dateLabel", event.dateLabel || "")
            ) +
            "</p>" +
            "<h3>" +
            escapeHtml(t("events.past." + event.id + ".title", event.title || "Evening")) +
            "</h3>" +
            (event.blurb
              ? "<p>" +
                escapeHtml(t("events.past." + event.id + ".blurb", event.blurb)) +
                "</p>"
              : "") +
            "</div>" +
            feature +
            (support
              ? '<div class="events-support">' + support + "</div>"
              : "") +
            "</article>"
          );
        })
        .join("");
    }
  }

  function homeActionCtas() {
    var hasDates = bookableSessions().length > 0;
    var bookLabel = t("common.bookFirstMove", "Book Discover Chess");
    var exploreLabel = t("home.exploreEvenings", "Explore evenings");
    var bookHref = pageHref("/book.html");
    var exploreHref = pageHref("/events.html");

    document.querySelectorAll("[data-mm-home-hero-cta]").forEach(function (cta) {
      cta.textContent = exploreLabel;
      cta.setAttribute("href", exploreHref);
    });

    document.querySelectorAll("[data-mm-home-book-cta]").forEach(function (cta) {
      if (hasDates) {
        cta.textContent = bookLabel;
        cta.setAttribute("href", bookHref);
      } else {
        cta.textContent = exploreLabel;
        cta.setAttribute("href", exploreHref);
      }
    });
  }

  var didSticky = false;
  function init() {
    fillPrices();
    fillDuration();
    fillEnglish();
    renderBooking();
    renderEventsPage();
    renderProof();
    homeFinalCta();
    homeActionCtas();
    if (!didSticky) {
      stickyCta();
      didSticky = true;
    }
  }

  document.addEventListener("mm:i18n-ready", init);
  if (!document.documentElement.getAttribute("data-i18n-page")) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
