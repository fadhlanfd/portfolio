// All site content lives here. Edit this file to update the portfolio.

export const profile = {
  name: "Fadhlan Fadhlillah",
  role: "Fullstack & Backend Software Engineer",
  location: "Bandung, Indonesia",
  availability: "Open to backend and fullstack roles in Jakarta, Bandung, or remote.",
  summary:
    "I build and keep running the systems people don't notice until they fail: a national emergency call center, telco billing microservices, and real-time bank payments. 4+ years across Java Spring Boot, Node.js, React and Angular.",
  email: "fadhlan.fadlilah2000@gmail.com",
  cv: "/Fadhlan_Fadhlillah_CV.pdf",
  links: [
    { label: "LinkedIn", href: "https://bit.ly/40rdEjB" },
    { label: "GitHub", href: "https://github.com/fadhlanfd" },
    { label: "GitLab", href: "https://bit.ly/49r2Fur" },
  ],
};

export type Project = {
  slug: string;
  title: string;
  client: string;
  sector: string;
  period: string;
  summary: string;
  contributions: string[];
  stack: string[];
  highlight?: string;
  links?: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "polri-110",
    title: "POLRI 110 Call Center",
    client: "PT Infomedia Nusantara for POLRI",
    sector: "Public safety, VoIP",
    period: "2025 – 2026",
    summary:
      "Indonesia's national police emergency line. I worked on the PBX and backend that route every call to an available agent.",
    contributions: [
      "Built APIs for automated call routing and user and agent management on Asterisk PBX.",
      "Designed Grafana dashboards and APIs for traffic sources, performance and historical reports.",
      "Kept servers and databases available: RAID checks, disk replacements, log retrieval and service migration.",
    ],
    stack: ["Asterisk", "VoIP / SIP", "Linux", "Grafana", "Bash", "SQL"],
  },
  {
    slug: "xl-axiata",
    title: "Postpaid BSS microservices",
    client: "PT IDstar Cipta Teknologi for XL Axiata",
    sector: "Telecommunications",
    period: "2024 – 2025",
    summary:
      "Enterprise microservices behind XL Axiata's postpaid business support system.",
    contributions: [
      "Moved legacy Spring services to GraalVM Native Image for faster startup and a smaller memory footprint.",
      "Raised unit-test coverage across several services, tracked in SonarQube.",
      "Shipped postpaid BSS enhancements through SIT and UAT.",
    ],
    stack: ["Java", "Spring Boot", "GraalVM", "SonarQube", "Microservices"],
  },
  {
    slug: "bi-fast-bjb",
    title: "BI-FAST Portal, Bank BJB",
    client: "PT Mitra Integrasi Informatika for Bank BJB",
    sector: "Banking, payments",
    period: "2022 – 2023",
    summary:
      "Real-time payment portal on Bank Indonesia's BI-FAST rail. Our team won the MII Star Award for Best Team Project.",
    contributions: [
      "Built Emandate and Direct Debit so customer accounts can be debited automatically.",
      "Built Multipayment (UBP) gateway components: channels, adapters, interfaces and response-code mapping.",
    ],
    stack: ["Software AG webMethods", "Angular", "PrimeNG", "Java"],
    highlight: "MII Star Award",
  },
  {
    slug: "e-office",
    title: "E-Office document systems",
    client: "PT Qtasnim Digital Teknologi",
    sector: "Enterprise, government",
    period: "2023 – 2024",
    summary:
      "Document management and approval apps for YKKBI Bank Indonesia, PWM Muhammadiyah and BKI.",
    contributions: [
      "Built document workflows with dynamic signer selection and approval filtering.",
      "Built dynamic data tables and CRUD modules for reports and master menus.",
    ],
    stack: ["Angular", "Java", "SQL"],
  },
  {
    slug: "pmis",
    title: "Project Management Information System",
    client: "PT Mitra Integrasi Informatika",
    sector: "Internal tooling",
    period: "2022 – 2023",
    summary: "Internal portal for tracking projects across the company.",
    contributions: ["Built the portal end to end with React, Ant Design, Express.js and PostgreSQL."],
    stack: ["React", "Ant Design", "Express.js", "PostgreSQL"],
  },
  {
    slug: "ivr-demo",
    title: "Browser IVR and call analytics",
    client: "Personal project, this site",
    sector: "Telephony, fullstack",
    period: "2026",
    summary:
      "A phone call you can make from this page: SIP signalling, an IVR menu and voicemail, with every call stored as a record in Postgres and charted on a live dashboard.",
    contributions: [
      "Softphone with real DTMF tones (Web Audio), voice prompts (Web Speech) and a live SIP ladder trace.",
      "The same IVR written as an Asterisk dialplan, highlighted as the call moves between contexts.",
      "Next.js API routes write call detail records to Postgres; the dashboard reads aggregates every 20 seconds.",
      "A public API console on the page sends real requests to the backend, with an OpenAPI spec and cURL, JavaScript and Java snippets.",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Web Audio", "Web Speech", "SIP", "Asterisk"],
    links: [
      { label: "Try the call", href: "#demo" },
      { label: "Try the API", href: "#api" },
      { label: "Source code", href: "https://github.com/fadhlanfd/portfolio" },
    ],
  },
  {
    slug: "fluent-ai",
    title: "FluentAI Coach",
    client: "Personal project",
    sector: "EdTech, AI",
    period: "2026",
    summary:
      "English-speaking coach for Indonesian learners: CEFR lessons, spaced-repetition vocabulary and a voice conversation tutor powered by Claude.",
    contributions: [
      "Voice call loop with speech recognition, LLM reply and text-to-speech, with barge-in.",
      "Grammar feedback on every message, with tips in Bahasa Indonesia.",
      "Works offline with a built-in sandbox tutor; plug in an API key for live AI.",
    ],
    stack: ["React 19", "TypeScript", "Vite", "Tailwind", "Zustand", "Claude API"],
    links: [
      { label: "Open live app", href: "https://fluent-ai-coach.vercel.app/" },
      { label: "Source code", href: "https://github.com/fadhlanfd/fluent-ai-coach" },
    ],
  },
];

export const experience = [
  {
    company: "PT Infomedia Nusantara",
    role: "IT PBX & Backend Engineer",
    project: "POLRI 110 Call Center",
    period: "Jul 2025 – Nov 2026",
    place: "Jakarta",
  },
  {
    company: "PT IDstar Cipta Teknologi",
    role: "Java Spring Boot Developer",
    project: "XL Axiata",
    period: "Jul 2024 – Jul 2025",
    place: "Jakarta",
  },
  {
    company: "PT Qtasnim Digital Teknologi",
    role: "Fullstack Web Developer",
    project: "E-Office",
    period: "Nov 2023 – Jun 2024",
    place: "Bandung",
  },
  {
    company: "PT Mitra Integrasi Informatika",
    role: "Technical Consultant, Front-End & Fullstack",
    project: "BI-FAST Bank BJB, PMIS",
    period: "Oct 2022 – Oct 2023",
    place: "Jakarta",
  },
  {
    company: "PT Telkom Indonesia (Japati)",
    role: "Backend Developer Intern",
    project: "Email Blast, IMAP research",
    period: "Jun 2020 – Jul 2020",
    place: "Bandung",
  },
];

export const skills = [
  { group: "Languages", items: ["Java", "JavaScript", "TypeScript", "SQL", "PHP"] },
  {
    group: "Backend",
    items: ["Spring Boot", "Node.js", "Express.js", "GraalVM Native Image", "Software AG webMethods"],
  },
  {
    group: "Frontend",
    items: ["React", "Next.js", "Angular", "Tailwind CSS", "Ant Design", "PrimeNG", "Bootstrap"],
  },
  {
    group: "Data",
    items: ["PostgreSQL", "MySQL", "Oracle", "SQL Server", "Redis", "TiDB"],
  },
  {
    group: "Infrastructure",
    items: ["Asterisk PBX", "VoIP / SIP", "Linux", "Nginx", "Bash", "Grafana", "SonarQube", "Git / GitLab"],
  },
];

export const education = {
  degree: "Bachelor of Science in Information Technology",
  school: "Telkom University",
  period: "2017 – 2022",
};

export const certifications = [
  "Front End Developer, Digital Talent Scholarship",
  "Certified Web Development, Progate",
  "Complete Web Development Bootcamp, Udemy",
  "Frontend Web Developer, Backbase",
];
