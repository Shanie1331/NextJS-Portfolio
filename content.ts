import labData from "./lab.json";

// All copy on the site lives here. Edit this file to change what the page says.

export const site = {
  url: "https://portfolio.shashank-malviya.diverso.in",
  name: "Shashank Malviya",
  role: "Principal / Lead Mobile Engineer",
  title: "Shashank Malviya — Principal / Lead Mobile Engineer (React Native & Expo)",
  description:
    "Mobile-first engineering lead with 10+ years shipping React Native and Expo apps, and the React, Next.js and Node.js systems behind them. Architecture to App Store.",
  location: "Bengaluru, India · works remote",
  email: "shashankm.malviya@gmail.com",
  phone: "+91 82698 76420",
  phoneHref: "tel:+918269876420",
  // Rendered from resume/resume.html by resume/build.sh.
  resume: "/assets/Shashank_Malviya_Principal_Mobile_Engineer.pdf",
  links: {
    linkedin: "https://www.linkedin.com/in/shashank-malviya-developer/",
    github: "https://github.com/Shanie1331",
    stackoverflow: "https://stackoverflow.com/users/8406046/shashank-malviya",
  },
};

export const hero = {
  eyebrow: "Principal / Lead Mobile Engineer",
  headlineA: "I take mobile products from",
  headlineAccent: "architecture to the App Store",
  headlineB: "— and keep them there.",
  sub: "Ten years of React Native and Expo, plus the React, Next.js and Node.js systems behind the apps. I design the architecture, write the hard parts, run the release pipeline and lead the team that ships it.",
};

// Product names only, as plain text. All appear in the experience below.
export const shippedFor = ["UEFA", "FIFA", "Yahoo", "Yara International", "Orange Health"];

export const stats = [
  { value: "10+", label: "years shipping mobile and web" },
  { value: "100+", label: "engineers led across projects" },
  { value: "~50%", label: "app bundle size removed in one re-architecture" },
  { value: "99.9%", label: "crash-free sessions across the apps I have led" },
];

export type CaseStudy = {
  id: string;
  tag: string;
  period: string;
  title: string;
  context: string;
  problem: string;
  decisions: string[];
  results: string[];
  stack: string[];
  layers: string[][]; // architecture sketch, left → right
};

export const caseStudies: CaseStudy[] = [
  {
    id: "marketplace",
    tag: "Marketplace · Payments",
    period: "2025 — 2026 · client under NDA",
    title: "A two-sided booking and payments marketplace, built end to end",
    context:
      "A services marketplace where providers take bookings and get paid, and customers book, pay and tip from their phones.",
    problem:
      "One engineer, a full product to stand up: two mobile apps, the API, an admin console, a public website and the infrastructure — with real money moving through it from day one.",
    decisions: [
      "Modelled money as a ledger: holds, releases and disputes are entries, never edits, so every balance can be explained after the fact.",
      "Put Stripe Connect behind one payment service with idempotent refunds and a bank-transfer fallback for payouts, plus in-person Tap to Pay.",
      "Wrote an availability engine (weekly templates, date overrides, emergency blocks) that never cancels a booking on its own — it reports conflicts instead.",
      "Versioned the API with money in minor units so older app builds keep working while new ones move on.",
      "Shipped with Expo and EAS: store builds for the binary, over-the-air updates for everything else.",
    ],
    results: [
      "Two Expo apps, API, admin dashboard and Next.js site in production",
      "Zero-downtime rolling deploys on AWS with a managed PostgreSQL cut-over",
      "Typecheck, lint and test gates on every push; critical money paths covered by dedicated suites",
    ],
    stack: ["Expo", "React Native", "TypeScript", "Node.js", "PostgreSQL", "Redis", "Stripe Connect", "Next.js", "AWS", "GitHub Actions"],
    layers: [
      ["Provider app", "Customer app", "Admin · Web"],
      ["REST API · Node / TS", "Jobs · Webhooks"],
      ["PostgreSQL", "Redis", "Stripe Connect", "S3 → CDN"],
    ],
  },
  {
    id: "orange-health",
    tag: "Healthcare · Tech Lead",
    period: "2022 — 2023 · Orange Health Labs",
    title: "Re-architecting a patient app while the team kept shipping",
    context:
      "At-home diagnostics: patients book lab tests from the app or the web and a technician arrives at the door.",
    problem:
      "The React Native app had grown heavy and slow to change, the web app duplicated its UI, and releases were tied to feature launches.",
    decisions: [
      "Profiled first, then re-architected the app: code-splitting, dependency clean-up and a store migration, done in slices alongside feature work.",
      "Built one design-system library and used it in both the app and the Next.js web app.",
      "Moved the web app to micro-frontends so teams could ship independently.",
      "Added feature toggles so a release is a routine event and a launch is a switch.",
      "Set up CI/CD and took over App Store and Play Store publishing.",
    ],
    results: [
      "App bundle cut by roughly half",
      "One design system across mobile and web",
      "A team of 8–10 engineers, QA and design on test-driven development and a steady sprint rhythm",
    ],
    stack: ["React Native", "React", "Next.js", "TypeScript", "Redux Toolkit", "Jest", "React Testing Library", "CI/CD"],
    layers: [
      ["Patient app · RN", "Patient web · Next.js"],
      ["Design system", "Feature toggles"],
      ["CI/CD pipeline", "App Store · Play Store"],
    ],
  },
  {
    id: "yara",
    tag: "AgTech · Multi-country",
    period: "2020 — 2022 · Yara International",
    title: "One codebase serving many countries",
    context:
      "Yara Connect is a loyalty app for agricultural retailers: scan products, earn points, redeem rewards.",
    problem:
      "Each new market meant another fork of the app and back end. Launching a country was slow and fixes had to be repeated per fork.",
    decisions: [
      "Re-architected the React Native app and Node back end so country differences are configuration, not code.",
      "Built a shared component library with Storybook so screens are assembled, not rewritten.",
      "Built the loyalty service and wired in Zendesk for support and RudderStack for analytics.",
      "Architected the front ends for two sister products: a retailer platform and a micro-frontend campaign dashboard.",
    ],
    results: [
      "Multiple countries served from a single app and back end",
      "Shared component library reused across products",
      "Regular architecture and results reviews with senior executives",
    ],
    stack: ["React Native", "Node.js", "React", "Next.js", "TypeScript", "Redux-Saga", "Storybook", "Jest"],
    layers: [
      ["Yara Connect · RN", "Retailer web", "Campaign dashboard"],
      ["Component library", "Country config"],
      ["Node services", "Loyalty", "Zendesk · RudderStack"],
    ],
  },
];

export const otherWork = [
  {
    name: "OTC derivatives & FX trading app",
    kind: "Fintech · 2024",
    text: "Cross-platform trading app on Expo with a React web client. RxJS handles live price and order streams so the UI stays responsive under constant updates.",
    stack: ["Expo", "React Native", "RxJS", "Redux Toolkit"],
  },
  {
    name: "Connected-home HVAC control",
    kind: "IoT · Consulting",
    text: "One Nx monorepo for iOS, Android and web. Homeowners control and monitor their system over Bluetooth and Wi-Fi.",
    stack: ["Expo", "React Native Web", "RTK Query", "Nx"],
  },
  {
    name: "UEFA Champions League & Europa League",
    kind: "Sports · 2018 — 2020",
    text: "Six UEFA products for live-match audiences — three React Native apps and three React web apps, including fantasy football.",
    stack: ["React Native", "React"],
    href: "https://play.google.com/store/apps/details?id=com.uefa.ucl",
  },
  {
    name: "Fantasy platforms: FIFA, Yahoo, Dinamalar",
    kind: "Sports · 2018 — 2020",
    text: "Fantasy games for the FIFA Women's World Cup and cricket fantasy for Yahoo and Dinamalar, built for match-day traffic.",
    stack: ["React", "Redux", "Webpack"],
  },
  {
    name: "Patient web app",
    kind: "Healthcare · 2022 — 2023",
    text: "Micro-frontend Next.js app sharing a design system with the mobile app. SEO and Web Vitals work alongside feature delivery.",
    stack: ["Next.js", "TypeScript", "Micro-frontends"],
    href: "https://www.orangehealth.in/",
  },
  {
    name: "Music collaboration platform",
    kind: "Web · Consulting",
    text: "Front-end architecture and delivery for a Next.js product with semantic, accessible markup throughout.",
    stack: ["Next.js", "React", "TypeScript"],
  },
];

export const principles = [
  {
    title: "Architecture before velocity",
    text: "I profile and map the system before changing it, then re-architect in slices that ship alongside features. No big-bang rewrites.",
  },
  {
    title: "The release pipeline is a product",
    text: "Builds, store submissions and over-the-air updates are automated and boring. Feature toggles keep releasing and launching separate.",
  },
  {
    title: "Money and data get proofs, not hopes",
    text: "Ledgers instead of mutable balances, idempotent operations, versioned contracts and tests that are written to fail when the rule breaks.",
  },
  {
    title: "Teams that explain their work",
    text: "Design reviews, written decisions and code review as teaching. I show how each feature moved a number, not just that it shipped.",
  },
];

export const experience = [
  {
    period: "2023 — Now",
    role: "Lead / Principal Engineer, Mobile & Full-stack",
    org: "Independent consultant · Remote",
    text: "Architect and hands-on lead for client products across marketplace payments, trading, IoT and e-commerce.",
  },
  {
    period: "2022 — 2023",
    role: "Tech Lead",
    org: "Orange Health Labs · Bengaluru",
    text: "Led the consumer product team of 8–10. Re-architected the patient app and unified mobile and web on one design system.",
  },
  {
    period: "2020 — 2022",
    role: "Senior Software Engineer",
    org: "Yara International · Bengaluru",
    text: "Re-architected app and back end to serve multiple countries. Led the team while contributing hands-on.",
  },
  {
    period: "2018 — 2020",
    role: "React Native / React Developer",
    org: "Sportz Interactive · Mumbai",
    text: "UEFA and FIFA products and fantasy platforms for live sport.",
  },
  {
    period: "2016 — 2018",
    role: "UI / Front-end Developer",
    org: "Mindtree · Crunk",
    text: "Responsive, mobile-first interfaces; first React and React Native work.",
  },
];

export const stack = [
  {
    group: "Mobile",
    items: ["React Native", "Expo", "EAS Build / Update", "Expo Router", "TypeScript", "iOS & Android releases", "OTA updates", "Deep linking", "Push", "Tap to Pay"],
  },
  {
    group: "Web",
    items: ["React", "Next.js", "SSR / ISR", "Micro-frontends", "Design systems", "Storybook", "Web Vitals", "SEO"],
  },
  {
    group: "Back end & data",
    items: ["Node.js", "Express", "REST / OpenAPI", "GraphQL", "PostgreSQL", "MySQL", "MongoDB", "Redis"],
  },
  {
    group: "Delivery & quality",
    items: ["Jest", "React Testing Library", "TDD", "GitHub Actions", "CircleCI", "Fastlane", "Docker", "AWS", "Sentry", "Mixpanel"],
  },
];

export const quickView = {
  line: "Principal / Lead Mobile Engineer. React Native and Expo first; React, Next.js and Node.js behind them.",
  facts: [
    ["Experience", "10+ years, mobile and web"],
    ["Leadership", "100+ engineers led to date, in teams of 8–10"],
    ["Based in", "Bengaluru, India · remote-friendly"],
    ["Core stack", "React Native · Expo · TypeScript · Next.js · Node.js · SQL"],
  ],
  highlights: [
    "Built a payments marketplace end to end: two Expo apps, API, admin, website and AWS infrastructure.",
    "Re-architected a healthcare app and cut its bundle size by roughly half while leading the team.",
    "Turned per-country forks into one app and back end serving multiple markets.",
  ],
};

// Lab measurements of the live site. Written by `node scripts/measure.mjs`; null hides the card.
export const lab: null | { note: string; scores: { label: string; value: number }[]; metrics: string[][] } = labData;

// What the page does to stay fast. Shown next to the live monitor.
export const underTheHood: string[][] = [
  ["3D on its own thread", "The Three.js scene runs in a Web Worker on an OffscreenCanvas. It is one draw call, and every point is moved by the vertex shader, so the CPU does no per-frame work."],
  ["Video with no runtime JavaScript", "The app demo in the phone was rendered ahead of time with Remotion. It is fetched only when the phone scrolls into view."],
  ["Nothing heavy before first paint", "The page is static HTML. Three.js is not in the main bundle and loads when the browser is idle."],
  ["Compositor-only motion", "Animations change only transform and opacity, so they never trigger layout and keep running when JavaScript is busy."],
  ["It adapts to the device", "Fewer points and a lower pixel ratio on phones and low-core machines. Rendering pauses off screen and in background tabs, and reduced-motion settings turn it off."],
];

// The mobile delivery lifecycle shown in the hero: eight stages on one track, then the two release lanes
// and what happens once a release is live.
type Stage = { phase: string; name: string; detail: string; tools?: string; tags?: string[] };
export const pipeline: { title: string; note: string; stages: Stage[]; lanes: Stage[] } = {
  title: "Mobile delivery lifecycle",
  note: "one codebase · two platforms · two release lanes",
  stages: [
    { phase: "Plan", name: "Scope & architecture", detail: "Spec, API contract and the risky parts settled before code." },
    { phase: "Develop", name: "One codebase", detail: "TypeScript, React Native and Expo, shared across platforms.", tags: ["iOS", "Android"] },
    { phase: "Review", name: "Pull request", detail: "Small changes, read by a peer before they merge." },
    { phase: "Merge", name: "Trunk commit", detail: "Lands on main behind a feature flag, easy to revert." },
    { phase: "Integrate", name: "CI gates", detail: "Typecheck, lint and test suites on every push.", tools: "GitHub Actions · Jest" },
    { phase: "Build", name: "Signed binaries", detail: "iOS and Android builds cut by the pipeline, never by hand.", tools: "EAS Build · Fastlane" },
    { phase: "Verify", name: "Device QA", detail: "Automated suites pass, then QA on real devices." },
    { phase: "Preview", name: "Release candidate", detail: "Internal build to stakeholders for sign-off.", tools: "TestFlight · Play internal" },
  ],
  lanes: [
    {
      phase: "Release · over the air",
      name: "OTA update",
      detail: "For JavaScript and asset changes. No store review, live in minutes, rolled back just as fast.",
      tools: "EAS Update",
    },
    {
      phase: "Release · native",
      name: "Store release",
      detail: "For native code and SDK changes. Signed builds submitted to both stores and rolled out in phases.",
      tools: "EAS Submit",
      tags: ["App Store", "Google Play"],
    },
    {
      phase: "Operate",
      name: "Production watch",
      detail: "Crash-free rate, errors and usage tracked per release. What production shows feeds the next plan.",
      tools: "Sentry · Mixpanel",
    },
  ],
};
