/**
 * MadridMinds site configuration.
 * Edit prices, sessions, and contact here — pages read these values.
 * Leave sessions empty until dates are confirmed (do not invent them).
 */
window.MM_CONFIG = {
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    /** Spanish is optional via the EN/ES switch. English remains the default. */
    spanishPublic: true
  },

  contact: {
    email: "ruy@madridminds.com",
    instagram: "https://instagram.com/madridminds",
    instagramHandle: "@madridminds"
  },

  beehiivEmbed:
    "https://subscribe-forms.beehiiv.com/99a27d92-3bee-4026-9c32-33556a386d08",

  pricing: {
    currency: "EUR",
    /** Public sticker — one seat */
    experiencePerPerson: 75,
    /**
     * Personal invite rate. Share /en/book.html?invite=CODE (or ?code=).
     * Soft unlock only — not real security. Change inviteCode anytime.
     */
    invitePerPerson: 55,
    inviteCode: "welcome",
    inviteStorageKey: "mm-invite",
    /** Not sold publicly — ask via mailto if someone wants all three */
    bundlePerPerson: null,
    guestIncluded: false,
    guestAddOn: null,
    note: null,
    // Legacy aliases (public sticker)
    experienceForTwo: 75,
    bundleForTwo: null
  },

  /**
   * Soft-gated Members area (Learn / rules / pieces).
   * Change password here; email the link /en/members.html + this code after booking.
   * Not real security — courtesy gate only.
   */
  members: {
    password: "madridminds",
    storageKey: "mm-members"
  },

  // Consumer duration unpublished until a real length is set.
  // Teams may still say ~90–120 minutes as an approximate range.
  duration: {
    published: false,
    label: null
  },

  /**
   * Open product decisions.
   */
  openDecisions: {
    comeAlone: {
      allowed: true,
      publishedCopy: "Fine to come on your own."
    },
    bundle: {
      sameGuestRequired: null,
      transferable: null,
      expiry: null
    }
  },

  englishLevelNote: "Comfortable following English",

  /**
   * Future slots. Keep false / empty until real assets exist.
   * nameThePlayer: playful email-capture mini-game (not built)
   * womensEdition: a women's edition of Discover Chess
   * giftVouchers: gift an evening
   * testimonials: [{ quote, attribution, role }] — Teams page only; stay hidden while empty
   * clientLogos: [{ src, alt, name }] — Teams page only; stay hidden while empty
   */
  features: {
    nameThePlayer: false,
    womensEdition: false,
    giftVouchers: false,
    testimonials: [],
    clientLogos: []
  },

  /**
   * Upcoming evenings. Add objects when dates are confirmed:
   * {
   *   id: "tfm-2026-11-12",
   *   experienceId: "the-first-move",
   *   dateLabel: "Thursday 12 November",
   *   timeLabel: "19:00",
   *   city: "Madrid",
   *   seatsLabel: "Small group",
   *   mailtoSubject: "Book Discover Chess — 12 November"
   * }
   */
  sessions: [
    {
      id: "eo-2027-01",
      title: "Entrepreneurs' Organization (EO)",
      dateLabel: "January 2027",
      tagline: "A private MadridMinds evening for EO members.",
      city: "Madrid",
      bookable: false
    }
  ],

  /**
   * Past evenings shown on /en/events.html.
   * feature = large lead image; photos = up to two supports.
   * Prefer boards / venue / slides; avoid clear guest portraits.
   */
  pastEvents: [
    {
      id: "tfm-2026-11-17",
      title: "Discover Chess",
      dateLabel: "Tuesday 17 November 2026",
      blurb:
        "A beginner evening around the board — stories, play, and good company.",
      feature: "/photos/web/events-nov17-feature.jpg",
      photos: [
        "/photos/web/events-nov17-01.jpg",
        "/photos/web/events-nov17-02.jpg"
      ]
    },
    {
      id: "tfm-2026-11-10",
      title: "Discover Chess",
      dateLabel: "Tuesday 10 November 2026",
      blurb:
        "A beginner evening around the board — stories, play, and good company.",
      feature: "/photos/web/events-nov-feature.jpg",
      photos: [
        "/photos/web/events-nov-03.jpg",
        "/photos/web/events-nov-05.jpg"
      ]
    },
    {
      id: "evening-2025-05",
      title: "Chess evening",
      dateLabel: "May 2025",
      blurb: "An early MadridMinds evening in the same room.",
      feature: "/photos/web/events-may-feature.jpg",
      photos: [
        "/photos/web/events-may-06.jpg",
        "/photos/web/events-may-04.jpg"
      ]
    }
  ],

  experiences: [
    {
      id: "the-first-move",
      number: "01",
      label: "Discover",
      name: "Discover Chess",
      tagline: "Your first chess evening.",
      promise: "Stories, culture and learning to play.",
      href: "the-first-move.html",
      durationKey: "duration",
      cadence: "most-often",
      audience: "People new to chess",
      nextId: "think-ahead",
      nextCta: "Continue with Thinking Differently"
    },
    {
      id: "think-ahead",
      number: "02",
      label: "Think",
      name: "Thinking Differently",
      tagline: "Patterns, puzzles and different approaches.",
      promise: "Patterns, puzzles and different approaches.",
      href: "think-ahead.html",
      durationKey: "duration",
      cadence: "less-often",
      audience: "You know the basics",
      nextId: "game-plan",
      nextCta: "Continue with Strategic Thinking"
    },
    {
      id: "game-plan",
      number: "03",
      label: "Decide",
      name: "Strategic Thinking",
      tagline: "Plans, alternatives and decisions.",
      promise: "Plans, alternatives and decisions.",
      href: "game-plan.html",
      durationKey: "duration",
      cadence: "less-often",
      audience: "Curious about strategy and decisions",
      nextId: null,
      nextCta: null
    }
  ]
};
