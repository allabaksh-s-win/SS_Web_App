export type Service = {
  slug: string;
  title: string;
  short: string;
  intro: string;
  includes: string[];
  outcomes: string[];
};

export const services: Service[] = [
  {
    slug: "agentic-ai-automation",
    title: "Agentic AI & Automation",
    short: "AI agents that do real work in your business — with human approval where it matters.",
    intro:
      "We design and build agentic AI systems that connect to your tools, data and workflows: lead handling, document processing, support assistance, reporting and internal operations. Every agent is built with guardrails, audit logs and human approval for actions that send messages, change records or spend money.",
    includes: [
      "AI agent design for sales, support and operations workflows",
      "Integration with your CRM, WhatsApp, email and internal systems",
      "Human-in-the-loop approval, audit logging and cost controls",
      "Automation of repetitive back-office and reporting tasks",
    ],
    outcomes: [
      "Faster response to leads and customers",
      "Less manual work for your team",
      "Consistent, traceable processes instead of ad-hoc effort",
    ],
  },
  {
    slug: "saas-development",
    title: "SaaS Product Development",
    short: "From idea to a multi-tenant SaaS product your customers can subscribe to.",
    intro:
      "We build SaaS platforms end to end: product design, multi-tenancy, authentication, billing-ready architecture, admin panels and customer portals. Our own products, including education platforms used with Arabic content, shape how we build for reliability and growth.",
    includes: [
      "MVP scoping, product architecture and UI/UX",
      "Multi-tenant web platform with roles and permissions",
      "Admin, reporting and customer portal development",
      "Cloud deployment, monitoring and ongoing product support",
    ],
    outcomes: [
      "A product you can sell, not just a demo",
      "Architecture that grows from first users to scale",
      "One accountable team from design to launch",
    ],
  },
  {
    slug: "web-apps",
    title: "Web App Development",
    short: "Fast, secure, beautiful web applications for customers and internal teams.",
    intro:
      "Custom web applications built with modern full-stack technology: customer portals, dashboards, booking systems, assessment platforms and internal tools. We focus on speed, accessibility and search visibility where it matters.",
    includes: [
      "Customer-facing websites and web applications",
      "Dashboards, portals and internal business tools",
      "API development and third-party integrations",
      "Performance, SEO and accessibility built in",
    ],
    outcomes: [
      "A web presence that wins enquiries, not just visits",
      "Tools your team actually enjoys using",
      "Lower maintenance through clean, documented code",
    ],
  },
  {
    slug: "mobile-apps",
    title: "Mobile Apps (Android & iOS)",
    short: "Mobile apps for Android and the App Store, connected to your platform.",
    intro:
      "We build mobile apps that work as part of your wider product: customer apps, field-team apps and companion apps for SaaS platforms, with shared backends, push notifications and store-ready releases.",
    includes: [
      "Android and iOS app development",
      "Shared backend and APIs with your web platform",
      "Push notifications, offline-friendly flows and analytics",
      "App Store and Google Play release support",
    ],
    outcomes: [
      "Your service in your customers' pockets",
      "One product across web and mobile, not two silos",
      "Releases managed without store headaches",
    ],
  },
  {
    slug: "cloud-architecture",
    title: "Cloud Architecture (AWS)",
    short: "Cloud architects who design for cost, security and scale from day one.",
    intro:
      "Our cloud architects design and review AWS architectures: hosting, authentication, databases, serverless backends, CI/CD and cost optimisation. We check costs before creating billable resources and set up billing alerts so there are no surprises.",
    includes: [
      "AWS architecture design and independent reviews",
      "Amplify, serverless and container-based deployments",
      "CI/CD pipelines from GitHub with staging and production",
      "Cost optimisation, security hardening and backups",
    ],
    outcomes: [
      "Cloud bills you can predict",
      "Systems that stay up as you grow",
      "Security and recovery planned, not hoped for",
    ],
  },
  {
    slug: "crm-whatsapp",
    title: "CRM & WhatsApp Systems",
    short: "Every enquiry captured, tracked and followed up — including on WhatsApp.",
    intro:
      "We build CRM and WhatsApp systems around how you actually sell: website and WhatsApp enquiries flow into one pipeline, with follow-up reminders, templates and reporting. WhatsApp Business integration follows official platform rules, consent and opt-out requirements.",
    includes: [
      "Lead capture from website, WhatsApp and referrals into one CRM",
      "Sales pipeline, follow-ups, proposals and reporting",
      "WhatsApp click-to-chat and Business API integration",
      "Notifications and reminders with customer consent",
    ],
    outcomes: [
      "No lead lost in an inbox or chat thread",
      "Faster, more consistent follow-up",
      "Clear view of pipeline and conversion",
    ],
  },
  {
    slug: "dedicated-team",
    title: "Dedicated Development Team",
    short: "Full-stack developers and cloud architects, working as your team.",
    intro:
      "Extend your team with our full-stack developers and cloud architects. We work in your tools, join your stand-ups, and take ownership of features or whole products — with transparent reporting and flexible time-zone overlap for clients worldwide.",
    includes: [
      "Full-stack developers and cloud architects",
      "Sprint-based delivery with demos and reporting",
      "Code review, testing and documentation standards",
      "Flexible scale-up and scale-down as projects change",
    ],
    outcomes: [
      "Senior capacity without hiring overhead",
      "Faster delivery on your roadmap",
      "A team that communicates clearly and often",
    ],
  },
];

export type Product = {
  name: string;
  tagline: string;
  description: string;
  sector: string;
  // TODO: add real product URL and screenshot when provided.
  url: string | null;
};

export const products: Product[] = [
  {
    name: "Taqaddum Assessments",
    tagline: "Arabic assessment platform",
    description:
      "An assessment platform built for Arabic-language education, supporting structured evaluation of student progress.",
    sector: "Education / EdTech",
    url: null,
  },
  {
    name: "SkoolSy Platform",
    tagline: "School platform, including ObjectiveSy",
    description:
      "A platform for schools, including ObjectiveSy: capturing classroom evidence against curriculum objectives and sharing progress with parents.",
    sector: "Education / EdTech",
    url: null,
  },
  {
    name: "AES App",
    tagline: "Education app",
    description: "A mobile/web app built for the education sector as part of our client product work.",
    sector: "Education",
    url: null,
  },
  {
    name: "Book Any Boat",
    tagline: "Boat booking platform",
    description: "A booking platform for boats, bringing listings, availability and reservations together online.",
    sector: "Travel / Marketplace",
    url: null,
  },
];

export const engagementModels = [
  {
    title: "Fixed-scope project",
    text: "A defined product or feature with agreed scope, timeline and price — ideal for websites, MVPs and clear builds.",
  },
  {
    title: "Dedicated team",
    text: "Full-stack developers and cloud architects embedded with your team, month to month, for ongoing product work.",
  },
  {
    title: "AI audit sprint",
    text: "A short, focused review of where agentic AI and automation can save time or win customers, with a practical roadmap.",
  },
  {
    title: "Cloud architecture review",
    text: "An independent review of your AWS setup for cost, security and reliability, with prioritised fixes.",
  },
];

export const processSteps = [
  { title: "Discover", text: "We understand your business, users and goals, and agree what success looks like." },
  { title: "Design", text: "Architecture, UX and a clear plan with costs checked before anything billable is created." },
  { title: "Build", text: "Sprint-based development with regular demos, so you see progress every week." },
  { title: "Launch & support", text: "Deployment, monitoring, training and ongoing improvements after go-live." },
];
