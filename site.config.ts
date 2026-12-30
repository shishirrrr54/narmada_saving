/**
 * Central site configuration.
 *
 * Verified public details for Narmada Saving & Credit Co-operative Ltd.
 */
export const siteConfig = {
  name: {
    en: "Narmada Saving & Credit Co-operative Ltd.",
    ne: "नर्मदा बचत तथा ऋण सहकारी संस्था लिमिटेड",
  },
  shortName: {
    en: "Narmada Saving & Credit",
    ne: "नर्मदा सहकारी",
  },
  tagline: {
    en: "Trusted savings and loan services, rooted in Bharatpur-15, Chitwan.",
    ne: "भरतपुर-१५, चितवनमा जरा गाडेको भरपर्दो बचत तथा ऋण सेवा।",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.narmadasaving.com.np",

  province: { en: "Bagmati Province", ne: "बागमती प्रदेश" },
  district: { en: "Chitwan", ne: "चितवन" },
  address: {
    en: "Narmadeshor Tole, Bharatpur Metropolitan City-15, Chitwan, Nepal",
    ne: "नर्मदेश्वर टोल, भरतपुर महानगरपालिका-१५, चितवन, नेपाल",
  },
  localLevel: "Bharatpur Metropolitan City",
  ward: "15",
  tole: "Narmadeshor Tole",
  established: "2069 B.S.",
  establishedNe: "२०६९ साल",
  registrationNo: "1041/2069/070",
  registrationDate: "2069",
  cooperativeCode: "2069-03797",
  panNo: "601355888",

  contact: {
    person: "Bharat Adhikari",
    phone: "+977-9747462626",
    phoneHref: "tel:+9779747462626",
    email: "narmadasaving1@gmail.com",
    emailHref: "mailto:narmadasaving1@gmail.com",
    officeHours: {
      en: "Sunday–Friday, 10:00 AM–4:00 PM",
      ne: "आइतबार–शुक्रबार, बिहान १०:००–अपराह्न ४:००",
    },
  },

  hotline: {
    primary: "+977-9747462626",
    primaryHref: "tel:+9779747462626",
    secondary: "",
    secondaryHref: "",
  },

  corporateOffice: {
    en: "Corporate Office: Narmadeshor Tole, Bharatpur-15, Chitwan",
    ne: "कर्पोरेट कार्यालय: नर्मदेश्वर टोल, भरतपुर-१५, चितवन",
  },

  /** Manager details shown on the home page and leadership-message page. */
  chairman: {
    name: { en: "Bharat Adhikari", ne: "भरत अधिकारी" },
    role: { en: "Cooperative Manager", ne: "सहकारी व्यवस्थापक" },
    image: "/team/chair.jpeg",
  },

  /** Digital services. Buttons render only when a real URL is set. */
  digital: {
    mobileBanking: "",
    eBanking: "",
    webmail: "",
    appStore: "",
    googlePlay: "",
  },

  social: {
    facebook: "",
    instagram: "",
    tiktok: "",
    whatsapp: "",
  },

  map: {
    // Exact Google Maps place from https://maps.app.goo.gl/gyCBNK7q3SGzmpmRA
    // ("Narmada Bachat Tatha Rin Sahakari Sastha Ltd.", 27.6585867, 84.3701677).
    // Close-up view (~240 m span) pinned to the place CID so the iframe always
    // shows this specific listing and its business card.
    embed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d239.50596056145636!2d84.370105!3d27.658502!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3994fba6adf0fb23%3A0xc8d51d3936c4bb04!2sNarmada+Bachat+Tatha+Rin+Sahakari+Sastha+Ltd.!5e0!3m2!1sen!2snp!4v1798618000000!5m2!1sen!2snp",
    link: "https://maps.app.goo.gl/gyCBNK7q3SGzmpmRA",
  },

  logo: {
    src: "/images/narmada-logo.png",
    placeholder: "",
    alt: "Narmada Saving & Credit Co-operative Ltd. logo",
  },

  /**
   * Feature switches. Sections that depend on data we do not yet have are turned
   * off by default. Turn them on after filling in the related config/data.
   */
  features: {
    mobileBanking: false,
    noticeModal: true,
    counters: false,
    forexRates: true,
    socialLinks: false,
    whatsappFloat: false,
    chairmanMessage: true,
    teamProfiles: true,
    gallery: true,
    newsTicker: true,
    appointmentForm: false,
  },

  links: {
    nefscun: "https://www.nefscun.org.np",
    nrb: "https://www.nrb.org.np",
    deoc: "https://www.deoc.gov.np",
    molcpa: "https://molcpa.gov.np",
    fiu: "https://fiu.gov.np",
    ncf: "https://ncf.org.np",
  },
} as const;

/** True when a configuration value is empty or a visible [PLACEHOLDER]. */
export function isPlaceholder(value?: string | null) {
  if (!value) return true;
  return /^\[.*\]$/.test(value.trim());
}

/** True when a configuration value is safe to render as real content/link. */
export function hasRealValue(value?: string | null) {
  return !isPlaceholder(value);
}

export const org = siteConfig;
