import type { Localized } from "./translations";
import { siteConfig } from "@/site.config";

export const site = siteConfig;
export const avatarPlaceholder = "/images/avatar-placeholder.svg";

/**
 * Hero slides contain generic, non-factual copy. Replace images and copy with
 * official photographs and approved messaging before launch.
 */
export const heroSlides = [
  {
    id: "community",
    image: "/images/gallery/photo-1.jpeg",
    alt: {
      en: "Narmada Saving & Crediterative office, Bharatpur-15",
      ne: "भरतपुर-१५ स्थित नर्मदा सहकारी कार्यालय",
    },
    eyebrow: {
      en: "",
      ne: "",
    },
    title: {
      en: "A cooperative for everyday life",
      ne: "दैनिक जीवनको सहकारी",
    },
    text: {
      en: "Trusted savings and loan services, rooted in Bharatpur-15, Chitwan.",
      ne: "भरतपुर-१५, चितवनमा जरा गाडेको भरपर्दो बचत तथा ऋण सेवा।",
    },
    cta: { en: "Explore services", ne: "सेवाहरू हेर्नुहोस्" },
    href: "/services",
    ctaSecondary: { en: "Contact the office", ne: "कार्यालयमा सम्पर्क" },
    hrefSecondary: "/contact",
  },
  {
    id: "savings",
    image: "/images/gallery/photo-2.jpeg",
    alt: {
      en: "Narmada Saving & Crediterative office, Bharatpur-15",
      ne: "भरतपुर-१५ स्थित नर्मदा सहकारी कार्यालय",
    },
    eyebrow: { en: "Savings", ne: "बचत" },
    title: {
      en: "Small savings. Lasting habits.",
      ne: "सानो बचत। दिगो अभ्यास।",
    },
    text: {
      en: "Build a disciplined savings habit with a member-owned cooperative.",
      ne: "सदस्यको स्वामित्वमा रहेको सहकारीमार्फत अनुशासित बचत अभ्यास बनाउनुहोस्।",
    },
    cta: { en: "Saving schemes", ne: "बचत योजनाहरू" },
    href: "/services/saving-schemes",
  },
  {
    id: "credit",
    image: "/images/gallery/photo-3.jpeg",
    alt: {
      en: "Narmada Saving & Crediterative office, Bharatpur-15",
      ne: "भरतपुर-१५ स्थित नर्मदा सहकारी कार्यालय",
    },
    eyebrow: { en: "Responsible credit", ne: "जिम्मेवार ऋण" },
    title: {
      en: "Credit that supports your plans",
      ne: "तपाईंको योजनालाई सहयोग गर्ने ऋण",
    },
    text: {
      en: "Member-focused lending with clear terms and local support.",
      ne: "स्पष्ट सर्त र स्थानीय सहयोगसहित सदस्यकेन्द्रित ऋण।",
    },
    cta: { en: "Loan scheme", ne: "ऋण योजना" },
    href: "/services/loans",
  },
  {
    id: "chitwan",
    image: "/images/gallery/photo-1.jpeg",
    alt: {
      en: "Narmada Saving & Crediterative office, Bharatpur-15",
      ne: "भरतपुर-१५ स्थित नर्मदा सहकारी कार्यालय",
    },
    eyebrow: { en: "Rooted in Chitwan", ne: "चितवनमा जरा गाडेको" },
    title: {
      en: "Close to members, close to home",
      ne: "सदस्य नजिक, घर नजिक",
    },
    text: {
      en: "Visit the head office in Narmadeshor Tole, Bharatpur-15, Chitwan.",
      ne: "नर्मदेश्वर टोल, भरतपुर-१५, चितवनको केन्द्रीय कार्यालयमा आउनुहोस्।",
    },
    cta: { en: "Find the office", ne: "कार्यालय खोज्नुहोस्" },
    href: "/service-centers",
  },
] as const;

export type {
  Notice,
  NoticeAttachment,
  NoticeCategory,
} from "./content";

/**
 * Verified notices are stored in /data/notices.json so they can be edited
 * without touching any component. Empty by default so nothing is invented.
 */
export { notices } from "./content";

export type NewsItem = {
  id: string;
  slug: string;
  title: Localized;
  excerpt: Localized;
  date: string;
  category: "community" | "training" | "event" | "member";
  image: string;
  imageAlt: Localized;
};

/** Add verified news items and activity stories here. */
export const news: NewsItem[] = [];

/** Add verified events here. */
export const events: {
  id: string;
  title: Localized;
  date: string;
  time: Localized;
  venue: Localized;
  description: Localized;
}[] = [];

export { chairman } from "./content";

export type TeamMember = {
  name: Localized;
  position: Localized;
  image: string;
  placeholder?: boolean;
};

export const board: TeamMember[] = [];

export const accountCommittee: TeamMember[] = [];

export const otherCommittees: {
  id: string;
  key: "loan" | "education" | "publication" | "youth" | "operation";
  members: TeamMember[];
}[] = [];

export const management: TeamMember[] = [];

export const serviceCenterHeads: TeamMember[] = [];

/** No verified counters have been supplied. Keep this empty. */
export const counters: {
  id: string;
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  key: string;
}[] = [];

export type Scheme = {
  slug: string;
  icon: "wallet" | "hand-coins" | "send" | "shield";
  title: Localized;
  summary: Localized;
  intro: Localized;
  image: string;
  imageAlt: Localized;
  features: Localized[];
  eligibility: Localized[];
  documents: Localized[];
  accent: "brand" | "grow" | "gold";
};

export const schemes: Scheme[] = [
  {
    slug: "saving-schemes",
    icon: "wallet",
    title: { en: "Saving Schemes", ne: "बचत योजनाहरू" },
    summary: {
      en: "Saving services for members, with terms shared directly by the cooperative.",
      ne: "सदस्यहरूका लागि बचत सेवा, सर्तहरू सहकारीले सिधै जानकारी गराउँछ।",
    },
    intro: {
      en: "Savings are a core cooperative service. Product terms, rates and eligibility are confirmed directly by the office.",
      ne: "बचत सहकारी सेवाको मुख्य आधार हो। उत्पादनका सर्त, दर र योग्यता कार्यालयबाट पुष्टि गरिन्छ।",
    },
    image: "/images/services/saving-schemes.png",
    imageAlt: {
      en: "Coins in a glass jar symbolising savings",
      ne: "बचतको प्रतीक, सिसाको भाँडोमा सिक्का",
    },
    features: [
      {
        en: "Member savings account with passbook and counter service",
        ne: "पासबुक र काउन्टर सेवासहित सदस्य बचत खाता",
      },
      {
        en: "Recurring and fixed saving options, subject to cooperative policy",
        ne: "सहकारी नीतिअनुसार पुनरावर्ती र मुद्दती बचत विकल्प",
      },
      {
        en: "Goal-based saving for education, health and family needs",
        ne: "शिक्षा, स्वास्थ्य र पारिवारिक आवश्यकताका लागि लक्ष्यमुखी बचत",
      },
      {
        en: "Financial awareness and member education activities",
        ne: "वित्तीय सचेतना र सदस्य शिक्षा गतिविधिहरू",
      },
      {
        en: "Current rates and terms available from the cooperative office",
        ne: "हालको दर र सर्त सहकारी कार्यालयबाट उपलब्ध",
      },
    ],
    eligibility: [
      {
        en: "Members of the cooperative with a valid membership number",
        ne: "मान्य सदस्यता नम्बर भएका सहकारीका सदस्यहरू",
      },
      {
        en: "New members can apply for membership at the office",
        ne: "नयाँ सदस्यहरूले कार्यालयमा सदस्यताका लागि आवेदन दिन सक्छन्",
      },
      {
        en: "Account requirements for minors are confirmed by the office",
        ne: "अल्पवयस्कका लागि खाता आवश्यकता कार्यालयले पुष्टि गर्छ",
      },
    ],
    documents: [
      {
        en: "Citizenship certificate or valid ID",
        ne: "नागरिकता प्रमाणपत्र वा मान्य परिचयपत्र",
      },
      { en: "Passport-size photograph", ne: "पासपोर्ट साइजको फोटो" },
      {
        en: "Membership application and nominee details",
        ne: "सदस्यता आवेदन र मनोनीत विवरण",
      },
      {
        en: "Any additional documents requested by the office",
        ne: "कार्यालयले माग गरेका थप कागजातहरू",
      },
    ],
    accent: "brand",
  },
  {
    slug: "loans",
    icon: "hand-coins",
    title: { en: "Loan Scheme", ne: "ऋण योजना" },
    summary: {
      en: "Responsible credit for members, subject to cooperative policy and approval.",
      ne: "सहकारी नीति र स्वीकृतिको अधीनमा सदस्यहरूका लागि जिम्मेवार ऋण।",
    },
    intro: {
      en: "Loan services are assessed against cooperative policy and a member's capacity to repay. Rates, fees and eligibility are confirmed directly by the cooperative.",
      ne: "ऋण उत्पादन सहकारी नीति र सदस्यको भुक्तानी क्षमताका आधारमा मूल्याङ्कन गरिन्छ। ब्याज दर, शुल्क, धितो आवश्यकता र योग्यता सहकारीले सिधै पुष्टि गर्छ। हालको विवरणका लागि सहकारी कार्यालयमा सम्पर्क गर्नुहोस्।",
    },
    image: "/images/services/loan-scheme.png",
    imageAlt: {
      en: "A member completing a secure digital payment",
      ne: "सुरक्षित डिजिटल भुक्तानी गर्दै सदस्य",
    },
    features: [
      {
        en: "Personal and family loan options, subject to approval",
        ne: "स्वीकृतिको अधीनमा व्यक्तिगत तथा पारिवारिक ऋण विकल्प",
      },
      {
        en: "Agriculture and enterprise loan options where eligible",
        ne: "योग्यता अनुसार कृषि तथा उद्यम ऋण विकल्प",
      },
      {
        en: "Education and emergency loan enquiries",
        ne: "शिक्षा तथा आपत्कालीन ऋण जिज्ञासा",
      },
      {
        en: "Clear repayment terms confirmed before disbursement",
        ne: "वितरणअघि पुष्टि गरिने स्पष्ट भुक्तानी सर्त",
      },
      {
        en: "Responsible borrowing guidance for members",
        ne: "सदस्यहरूका लागि जिम्मेवार ऋण मार्गदर्शन",
      },
    ],
    eligibility: [
      {
        en: "Active membership with a satisfactory savings history",
        ne: "सन्तोषजनक बचत इतिहास भएको सक्रिय सदस्यता",
      },
      {
        en: "A clear purpose and a realistic repayment plan",
        ne: "स्पष्ट उद्देश्य र यथार्थपरक भुक्तानी योजना",
      },
      {
        en: "Collateral or guarantee as required by cooperative policy",
        ne: "सहकारी नीतिअनुसार आवश्यक धितो वा जमानत",
      },
      {
        en: "No overdue cooperative obligations",
        ne: "सहकारीसँग बक्यौता दायित्व नभएको",
      },
    ],
    documents: [
      { en: "Loan application form", ne: "ऋण आवेदन फारम" },
      {
        en: "Citizenship certificate and membership card",
        ne: "नागरिकता प्रमाणपत्र र सदस्यता कार्ड",
      },
      {
        en: "Income, business or project details",
        ne: "आय, व्यवसाय वा परियोजनाको विवरण",
      },
      {
        en: "Collateral or guarantor documents where applicable",
        ne: "लागू हुने ठाउँमा धितो वा जमानत कागजात",
      },
    ],
    accent: "grow",
  },
  {
    slug: "term-deposit",
    icon: "wallet",
    title: { en: "Term Deposit", ne: "मुद्दती निक्षेप" },
    summary: {
      en: "Fixed-term member deposits with terms confirmed by the cooperative.",
      ne: "सहकारीले पुष्टि गरेका सर्तसहित सदस्यको मुद्दती निक्षेप।",
    },
    intro: {
      en: "A term deposit keeps a member's savings with the cooperative for an agreed period. The applicable interest rate, minimum amount and maturity rules are published on the rates page only when supplied by the cooperative.",
      ne: "मुद्दती निक्षेपले सदस्यको बचत सहकारीमा सहमत अवधिभर राख्छ। लागू ब्याज दर, न्यूनतम रकम र परिपक्वता नियम सहकारीले उपलब्ध गराएपछि मात्र दर पृष्ठमा प्रकाशित गरिन्छ।",
    },
    image: "/images/services/term-deposit.png",
    imageAlt: {
      en: "A person reviewing a savings plan",
      ne: "बचत योजना हेर्दै एक व्यक्ति",
    },
    features: [
      {
        en: "Fixed term selected by the member",
        ne: "सदस्यले छान्ने निश्चित अवधि",
      },
      {
        en: "Interest rate published on the rates page when confirmed",
        ne: "पुष्टि भएपछि दर पृष्ठमा ब्याज दर प्रकाशित",
      },
      {
        en: "Maturity and renewal handled at the cooperative office",
        ne: "परिपक्वता र नवीकरण सहकारी कार्यालयमा",
      },
    ],
    eligibility: [
      {
        en: "Active members of the cooperative",
        ne: "सहकारीका सक्रिय सदस्यहरू",
      },
    ],
    documents: [
      { en: "Membership card or number", ne: "सदस्यता कार्ड वा नम्बर" },
      {
        en: "Valid identification as requested by the office",
        ne: "कार्यालयले माग गरेको मान्य परिचयपत्र",
      },
    ],
    accent: "grow",
  },
  {
    slug: "online-service",
    icon: "send",
    title: { en: "Online Service", ne: "अनलाइन सेवा" },
    summary: {
      en: "Online account services and e-banking, once activated.",
      ne: "सक्रिय भएपछि अनलाइन खाता सेवा र इ-बैङ्किङ।",
    },
    intro: {
      en: "Online service gives members a direct route to cooperative information and, when activated, e-banking. The e-banking login button is shown only when the cooperative has configured its official portal URL.",
      ne: "अनलाइन सेवाले सदस्यलाई सहकारीको जानकारी र सक्रिय भएपछि इ-बैङ्किङको सिधा पहुँच दिन्छ। सहकारीले आधिकारिक पोर्टल यूआरएल कन्फिगर गरेपछि मात्र इ-बैङ्किङ लगइन बटन देखिन्छ।",
    },
    image: "/images/services/online-service.png",
    imageAlt: {
      en: "A computer screen showing financial information",
      ne: "वित्तीय जानकारी देखाइरहेको कम्प्युटर स्क्रिन",
    },
    features: [
      {
        en: "Official e-banking link shown only when configured",
        ne: "आधिकारिक इ-बैङ्किङ लिङ्क कन्फिगर भएपछि मात्र देखिन्छ",
      },
      {
        en: "Online enquiries routed to the cooperative office",
        ne: "अनलाइन जिज्ञासा सहकारी कार्यालयमा पठाइन्छ",
      },
      {
        en: "Webmail access for authorised staff when configured",
        ne: "कन्फिगर भएपछि अधिकृत कर्मचारीका लागि वेबमेल पहुँच",
      },
    ],
    eligibility: [
      {
        en: "Members and authorised staff as applicable",
        ne: "लागू हुने सदस्य र अधिकृत कर्मचारीहरू",
      },
    ],
    documents: [
      {
        en: "Credentials issued by the cooperative",
        ne: "सहकारीले जारी गरेका प्रमाणहरू",
      },
    ],
    accent: "gold",
  },
];

export const values = [
  { key: "trust", icon: "shield" },
  { key: "inclusion", icon: "users" },
  { key: "selfReliance", icon: "sprout" },
  { key: "community", icon: "heart-handshake" },
] as const;

/** The verified head office. */
export const serviceCenters = [
  {
    id: "head-office",
    name: {
      en: "Narmada Saving & Credit Head Office",
      ne: "नर्मदा सहकारी केन्द्रीय कार्यालय",
    },
    type: "head-office" as const,
    address: {
      en: siteConfig.address.en,
      ne: siteConfig.address.ne,
    },
    phone: siteConfig.contact.phone,
    hours: siteConfig.contact.officeHours,
    map: siteConfig.map.link,
    image: "/images/gallery/photo-1.jpeg",
  },
];

export type GalleryImage = {
  id: string;
  src: string;
  alt: Localized;
  category: "events" | "community" | "training" | "office";
  span?: "normal" | "wide" | "tall";
  /** Design placeholders set this; real uploaded photographs omit it. */
  sample?: boolean;
};

export const gallery: GalleryImage[] = [
  {
    id: "gallery-1",
    src: "/images/gallery/gallery-1.jpeg",
    alt: {
      en: "Narmada Saving & Credit Co-operative office photograph",
      ne: "नर्मदा बचत तथा ऋण सहकारी संस्था लि. को कार्यालयको तस्बिर",
    },
    category: "office",
    span: "wide",
  },
  {
    id: "gallery-2",
    src: "/images/gallery/gallery-2.jpeg",
    alt: {
      en: "Narmada Saving & Credit Co-operative office photograph",
      ne: "नर्मदा बचत तथा ऋण सहकारी संस्था लि. को कार्यालयको तस्बिर",
    },
    category: "office",
    span: "normal",
  },
  {
    id: "gallery-3",
    src: "/images/gallery/gallery-3.jpeg",
    alt: {
      en: "Narmada Saving & Credit Co-operative office photograph",
      ne: "नर्मदा बचत तथा ऋण सहकारी संस्था लि. को कार्यालयको तस्बिर",
    },
    category: "office",
    span: "tall",
  },
  {
    id: "gallery-4",
    src: "/images/gallery/gallery-4.jpeg",
    alt: {
      en: "Narmada Saving & Credit Co-operative office photograph",
      ne: "नर्मदा बचत तथा ऋण सहकारी संस्था लि. को कार्यालयको तस्बिर",
    },
    category: "office",
    span: "normal",
  },
];

/** No verified vacancies have been supplied. Empty by default. */
export const careers: {
  id: string;
  title: Localized;
  location: Localized;
  type: Localized;
  deadline: string | null;
  summary: Localized;
  responsibilities: Localized[];
  requirements: Localized[];
}[] = [];

export const csrPrograms: {
  id: string;
  icon: string;
  title: Localized;
  text: Localized;
  image: string;
}[] = [];

export const faqs = [
  {
    q: { en: "How do I become a member?", ne: "म कसरी सदस्य बन्न सक्छु?" },
    a: {
      en: "Please contact the cooperative office for the current membership requirements and application process.",
      ne: "हालको सदस्यता आवश्यकता र आवेदन प्रक्रियाका लागि सहकारी कार्यालयमा सम्पर्क गर्नुहोस्। आधिकारिक सदस्यता फारम र योग्यता विवरण पुष्टि भएपछि यहाँ प्रकाशित गरिनेछ।",
    },
  },
  {
    q: { en: "What documents are needed to open a savings account?", ne: "बचत खाता खोल्न के कागजात चाहिन्छ?" },
    a: {
      en: "Document requirements are confirmed by the cooperative. Typically, a valid ID and photograph are requested. Please contact the office before visiting so the team can give you the current checklist.",
      ne: "कागजात आवश्यकता सहकारीले पुष्टि गर्छ। सामान्यतया मान्य परिचयपत्र र फोटो माग गरिन्छ। आउनुअघि कार्यालयमा सम्पर्क गर्नुहोस्, टोलीले हालको सूची दिनेछ।",
    },
  },
  {
    q: { en: "Am I eligible for a loan?", ne: "म ऋणका लागि योग्य छु?" },
    a: {
      en: "Loan eligibility depends on cooperative policy, membership status, repayment capacity and any collateral or guarantee required. Please contact the office for a confidential discussion of your situation.",
      ne: "ऋण योग्यता सहकारी नीति, सदस्यता स्थिति, भुक्तानी क्षमता र आवश्यक धितो वा जमानतमा निर्भर हुन्छ। आफ्नो अवस्थाबारे गोप्य छलफलका लागि कार्यालयमा सम्पर्क गर्नुहोस्।",
    },
  },
  {
    q: { en: "What are your current interest rates?", ne: "हालको ब्याज दर कति छ?" },
    a: {
      en: "Interest rates have not been published on this website. Please contact the cooperative office for the current approved rates and charges.",
      ne: "यस वेबसाइटमा ब्याज दर प्रकाशित गरिएको छैन। हालको स्वीकृत दर र शुल्कका लागि सहकारी कार्यालयमा सम्पर्क गर्नुहोस्।",
    },
  },
  {
    q: { en: "Do you offer digital banking?", ne: "के तपाईं डिजिटल बैंकिङ सेवा दिनुहुन्छ?" },
    a: {
      en: "Official digital banking details have not been supplied for this website. Please contact the office to confirm whether an app or internet banking service is available.",
      ne: "यस वेबसाइटका लागि आधिकारिक डिजिटल बैंकिङ विवरण उपलब्ध गराइएको छैन। एप वा इन्टरनेट बैंकिङ सेवा उपलब्ध छ कि छैन पुष्टि गर्न कार्यालयमा सम्पर्क गर्नुहोस्।",
    },
  },
  {
    q: { en: "How do I file a grievance?", ne: "गुनासो कसरी दर्ता गर्ने?" },
    a: {
      en: "Use the Member Survey & Grievance form on this website or contact the office. Grievances are handled confidentially.",
      ne: "यस वेबसाइटको सदस्य सर्वेक्षण तथा गुनासो फारम प्रयोग गर्नुहोस् वा कार्यालयमा सम्पर्क गर्नुहोस्। गुनासो गोप्य रूपमा हेरिन्छ।",
    },
  },
  {
    q: { en: "Where is the cooperative located?", ne: "सहकारी कहाँ अवस्थित छ?" },
    a: {
      en: `The head office is at ${siteConfig.address.en}. Please call before visiting for appointments or specialised services.`,
      ne: `केन्द्रीय कार्यालय ${siteConfig.address.ne} मा छ। भेटघाट वा विशेष सेवाका लागि आउनुअघि फोन गर्नुहोस्।`,
    },
  },
];

/** No verified reports supplied. Empty by default. */
export const reports: {
  id: string;
  title: Localized;
  type: "annualReport" | "audit" | "strategic";
  year: string;
  size: string;
  file: string;
}[] = [];

/** No verified bulletins supplied. Empty by default. */
export const bulletins: {
  id: string;
  title: Localized;
  season: Localized;
  date: string;
  file: string;
}[] = [];

export const forexCurrencies = [
  { code: "USD", name: { en: "US Dollar", ne: "अमेरिकी डलर" }, unit: 1 },
  { code: "EUR", name: { en: "Euro", ne: "युरो" }, unit: 1 },
  { code: "GBP", name: { en: "Pound Sterling", ne: "पाउन्ड स्टर्लिङ" }, unit: 1 },
  { code: "AUD", name: { en: "Australian Dollar", ne: "अस्ट्रेलियन डलर" }, unit: 1 },
  { code: "CAD", name: { en: "Canadian Dollar", ne: "क्यानेडियन डलर" }, unit: 1 },
  { code: "JPY", name: { en: "Japanese Yen", ne: "जापानी येन" }, unit: 10 },
  { code: "INR", name: { en: "Indian Rupee", ne: "भारतीय रुपैयाँ" }, unit: 100 },
  { code: "AED", name: { en: "UAE Dirham", ne: "यूएई दिरहम" }, unit: 1 },
  { code: "QAR", name: { en: "Qatari Riyal", ne: "कतारी रियाल" }, unit: 1 },
  { code: "SAR", name: { en: "Saudi Riyal", ne: "साउदी रियाल" }, unit: 1 },
] as const;

export const importantLinks = [
  {
    name: "NEFSCUN 32nd AGM Representative List (2023)",
    url: "https://www.nefscun.org.np/wp-content/uploads/2023/12/32-AGM-Rep-List.pdf",
    group: "Affiliation",
  },
  { name: "Nepal Rastra Bank", url: "https://www.nrb.org.np", group: "Regulators" },
  {
    name: "Department of Cooperatives",
    url: "https://www.deoc.gov.np",
    group: "Regulators",
  },
  {
    name: "Ministry of Land Management, Cooperatives and Poverty Alleviation",
    url: "https://molcpa.gov.np",
    group: "Government",
  },
  {
    name: "Nepal Cooperative Bank",
    url: "https://www.ncb.com.np",
    group: "Cooperative network",
  },
  {
    name: "Department of Land Management and Archives",
    url: "https://www.dolma.gov.np",
    group: "Government",
  },
];

export const downloads: {
  id: string;
  title: Localized;
  category: Localized;
  file: string;
  size: string;
}[] = [];

export const annualCalendar: { month: Localized; items: Localized[] }[] = [];

export const quickToolLinks = [
  { key: "emi", href: "/tools/emi-calculator", icon: "calculator" },
  { key: "forex", href: "/tools/forex", icon: "arrow-left-right" },
  { key: "date", href: "/tools/date-converter", icon: "calendar-days" },
  { key: "links", href: "/important-links", icon: "link" },
  { key: "downloads", href: "/downloads", icon: "download" },
  { key: "notice", href: "/news/notices", icon: "megaphone" },
  { key: "calendar", href: "/annual-calendar", icon: "calendar" },
] as const;

export const galleryCategories = ["all", "events", "community", "training", "office"] as const;
export const noticeCategories = ["all", "interestRate", "agm", "financial", "election", "vacancy", "meeting", "general"] as const;
export const newsCategories = ["all", "community", "training", "event", "member"] as const;

export type SavingAccount = {
  id: string;
  icon: "wallet" | "hand-coins" | "send" | "shield";
  title: Localized;
  rate: string;
  summary: Localized;
  points: Localized[];
};

/** Member saving account types and benefits. */
export const savingAccounts: SavingAccount[] = [
  {
    id: "regular",
    icon: "wallet",
    title: { en: "Regular Savings Account", ne: "नियमित बचत खाता" },
    rate: "4.00% p.a.",
    summary: {
      en: "A simple savings account for members to deposit money regularly and withdraw according to cooperative rules.",
      ne: "सहकारीको नियमअनुसार नियमित रकम जम्मा गर्न र निकासी गर्न सकिने साधारण बचत खाता।",
    },
    points: [
      { en: "Easy deposit and withdrawal.", ne: "सजिलो जम्मा र निकासी।" },
      { en: "Develop regular saving habits.", ne: "नियमित बचत गर्ने बानी विकास।" },
      { en: "Earn interest on savings.", ne: "बचतमा ब्याज आर्जन।" },
      { en: "Convenient account management.", ne: "सुविधाजनक खाता व्यवस्थापन।" },
    ],
  },
  {
    id: "daily",
    icon: "hand-coins",
    title: { en: "Daily Savings Account", ne: "दैनिक बचत खाता" },
    rate: "4.50% p.a.",
    summary: {
      en: "Designed for members who prefer to save small amounts daily and gradually build their savings.",
      ne: "दैनिक थोरै रकम बचत गर्दै क्रमशः बचत बढाउन चाहने सदस्यहरूका लागि तयार गरिएको।",
    },
    points: [
      { en: "Encourages daily saving.", ne: "दैनिक बचतमा प्रोत्साहन।" },
      {
        en: "Suitable for small earners and business owners.",
        ne: "साना आय भएका र व्यवसायीहरूका लागि उपयुक्त।",
      },
      { en: "Helps build financial discipline.", ne: "आर्थिक अनुशासन निर्माणमा सहयोग।" },
      { en: "Supports future financial needs.", ne: "भविष्यका आर्थिक आवश्यकतामा सहयोग।" },
    ],
  },
  {
    id: "monthly",
    icon: "send",
    title: { en: "Monthly Savings Account", ne: "मासिक बचत खाता" },
    rate: "4.50% p.a.",
    summary: {
      en: "A savings facility that encourages members to deposit a fixed amount every month for better financial planning.",
      ne: "राम्रो आर्थिक योजनाका लागि सदस्यहरूलाई हरेक महिना निश्चित रकम जम्मा गर्न प्रोत्साहित गर्ने बचत सुविधा।",
    },
    points: [
      { en: "Regular monthly deposits.", ne: "नियमित मासिक जम्मा।" },
      { en: "Builds long-term savings habits.", ne: "दीर्घकालीन बचत बानी निर्माण।" },
      { en: "Helps achieve financial goals.", ne: "आर्थिक लक्ष्य हासिल गर्न सहयोग।" },
      { en: "Earn interest on accumulated savings.", ne: "जम्मा भएको बचतमा ब्याज आर्जन।" },
    ],
  },
  {
    id: "children",
    icon: "shield",
    title: { en: "Children's Savings Account", ne: "बालबालिका बचत खाता" },
    rate: "4.50% p.a.",
    summary: {
      en: "A special savings facility designed to encourage children to develop good saving habits and prepare for a brighter future.",
      ne: "बालबालिकालाई राम्रो बचत बानी विकास गर्न र उज्ज्वल भविष्यको तयारी गर्न प्रोत्साहित गर्न तयार गरिएको विशेष बचत सुविधा।",
    },
    points: [
      { en: "Develops saving habits from an early age.", ne: "सानै उमेरदेखि बचत बानी विकास।" },
      { en: "Encourages financial awareness.", ne: "आर्थिक सचेतना प्रोत्साहन।" },
      {
        en: "Helps parents save for children's future.",
        ne: "बालबालिकाको भविष्यका लागि अभिभावकलाई बचत गर्न सहयोग।",
      },
      { en: "Builds financial discipline.", ne: "आर्थिक अनुशासन निर्माण।" },
    ],
  },
  {
    id: "senior",
    icon: "wallet",
    title: { en: "Senior Citizens Savings Account", ne: "जेष्ठ नागरिक बचत खाता" },
    rate: "5.00% p.a.",
    summary: {
      en: "A savings option designed to support senior members in maintaining financial security and managing their future needs.",
      ne: "जेष्ठ सदस्यहरूलाई आर्थिक सुरक्षा कायम राख्न र भविष्यका आवश्यकता व्यवस्थापन गर्न सहयोग गर्न तयार गरिएको बचत विकल्प।",
    },
    points: [
      { en: "Encourages secure savings.", ne: "सुरक्षित बचतमा प्रोत्साहन।" },
      { en: "Supports financial independence.", ne: "आर्थिक स्वतन्त्रतामा सहयोग।" },
      { en: "Suitable for retirement planning.", ne: "अवकाश योजनाका लागि उपयुक्त।" },
      { en: "Interest earnings according to account terms.", ne: "खाताका सर्तअनुसार ब्याज आर्जन।" },
    ],
  },
  {
    id: "special",
    icon: "hand-coins",
    title: { en: "Special Savings Account", ne: "विशेष बचत खाता" },
    rate: "4.50% p.a.",
    summary: {
      en: "A flexible savings option designed to meet different financial needs and encourage members to save for specific goals.",
      ne: "विभिन्न आर्थिक आवश्यकता पूरा गर्न र सदस्यहरूलाई विशेष लक्ष्यका लागि बचत गर्न प्रोत्साहित गर्न तयार गरिएको लचिलो बचत विकल्प।",
    },
    points: [
      { en: "Supports different savings goals.", ne: "विभिन्न बचत लक्ष्यमा सहयोग।" },
      { en: "Encourages financial planning.", ne: "आर्थिक योजनामा प्रोत्साहन।" },
      { en: "Suitable for different member needs.", ne: "विभिन्न सदस्य आवश्यकताका लागि उपयुक्त।" },
      { en: "Helps build financial security.", ne: "आर्थिक सुरक्षा निर्माणमा सहयोग।" },
    ],
  },
];

