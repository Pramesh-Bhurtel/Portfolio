// Sources: the resume, the certificates, the project repositories and the two community
// dossiers. Only add what one of those (or Pramesh) confirms.
export const social = [
  { label: "Instagram", href: "https://www.instagram.com/pramesh_bhurtel/" },
  { label: "Facebook", href: "https://www.facebook.com/pramesh.bhurtel.12" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/prameshbhurtel/" },
  { label: "GitHub", href: "https://github.com/Pramesh-Bhurtel" },
];

// Used for canonical, sitemap and social links. Override with NEXT_PUBLIC_SITE_URL.
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://prameshbhurtel.com.np";

export const person = {
  first: "Pramesh",
  name: "Pramesh Bhurtel",
  role: "Computer Science student, developer and community builder",
  line: "Blending innovation with strategy.",
  email: "contact@prameshbhurtel.com.np",
  phone: "+977 9846236703",
  place: "Kathmandu, Nepal",
  summary:
    "Pramesh Bhurtel is a Computer Science student and developer in Kathmandu, Nepal, working on web, Python and cybersecurity projects and sports communities.",
};

export const statement =
  "I’m a third-semester Computer Science student in Kathmandu. I build web apps and games, study networking and security, and run two sports fan communities, where I also handle the design, the campaigns and the website. Cybersecurity and data analytics are where I want to go next. I like work that needs both code and people.";

export const stats = [
  { value: 3, label: "Current semester" },
  { value: 2, label: "Fan communities founded" },
  { value: 5, label: "Certificates" },
  { value: 2025, label: "Completed +2" },
];

export const skillTabs = [
  { id: "code", tab: "Code", items: ["Web and software development"], tags: ["HTML & CSS", "JavaScript", "TypeScript", "React", "Python"] },
  { id: "secure", tab: "Secure", items: ["Networking and network security"], tags: ["Computer networks", "Linux", "PowerShell", "CCNA coursework"] },
  { id: "data", tab: "Data", items: ["Data analytics, still learning"], tags: ["Applied statistics", "Python", "SQL"] },
  { id: "tools", tab: "Tools", items: ["Tools and platforms"], tags: ["Git & GitHub", "Node.js", "Express", "PostgreSQL", "Vite", "Vercel", "Cloudflare"] },
  { id: "create", tab: "Create", items: ["Community and content strategy", "Sports marketing, branding and SEO", "Graphic design and video editing"], tags: ["Canva", "CapCut"] },
] as const;

export const skillRows = [
  "Python  JavaScript  React  TypeScript  ",
  "Networks  Linux  Security  Data  ",
  "Marketing  Design  Community  Branding  ",
];

export type Visual = "cricket" | "site" | "campaign" | "football" | "shield" | "viva" | "voice" | "slash" | "keys" | "frames";
export type Project = {
  title: string;
  kicker: string;
  text: string;
  part: string;
  tech?: string;
  status: string;
  visual: Visual;
  links: { label: string; href: string }[];
};
export const projects: Project[] = [
  {
    title: "Gorkhas Spirit",
    kicker: "Founder & administrator, since September 2024",
    text: "An independent cricket community run by and for Kathmandu Gorkhas fans. Not an official team page.",
    part: "Direction, content strategy, matchday and squad creatives, team coordination.",
    status: "Active",
    visual: "cricket",
    links: [{ label: "Instagram", href: "https://www.instagram.com/gorkhas.spirit" }, { label: "Facebook", href: "https://www.facebook.com/gorkhas.spirit" }, { label: "TikTok", href: "https://www.tiktok.com/@gorkhas.spirit" }],
  },
  {
    title: "Gorkhas Spirit website",
    kicker: "Web platform",
    text: "One home for fixtures, squad, news and fan discussion, with a dashboard for managing articles, matches, players and moderation.",
    part: "Product, design and development.",
    tech: "React, TypeScript, Express, PostgreSQL",
    status: "Live, in testing",
    visual: "site",
    links: [{ label: "Visit site", href: "https://gorkhas-spirit.vercel.app/" }],
  },
  {
    title: "Showcase Your Talent",
    kicker: "Gorkhas Spirit campaign",
    text: "A fan contest for design, video editing, writing, singing and photography, decided by reactions on Facebook, Instagram and TikTok.",
    part: "Campaign planning and promotion.",
    status: "Completed",
    visual: "campaign",
    links: [],
  },
  {
    title: "Rajdhani Ko Yoddhas",
    kicker: "Founder, launched 17 December 2026",
    text: "An independent fan page for supporters of Kathmandu RayZRs Football Club. Not an official club platform.",
    part: "Set up the page; developing its community and brand direction.",
    status: "Just launched",
    visual: "football",
    links: [{ label: "Instagram", href: "https://www.instagram.com/rajdhani.ko.yoddhas/" }, { label: "Facebook", href: "https://www.facebook.com/rajdhani.ko.yoddhas" }, { label: "TikTok", href: "https://www.tiktok.com/@rajdhani.ko.yoddhas" }],
  },
  {
    title: "NetGuard IDPS",
    kicker: "Team project, Build Nepal Hackathon 2026",
    text: "A network security tool that watches live traffic, explains each alert in plain English and can block the attacker.",
    part: "Attack Lab and attack map pages, login, database and backend services.",
    tech: "Python, Flask, Scapy, SQLite",
    status: "Prototype",
    visual: "shield",
    links: [{ label: "View code", href: "https://github.com/The-Bugger/Net-Guard" }],
  },
  {
    title: "Vivaguru",
    kicker: "1st Runner-up, Prompt War, ICT Meetup v8.0",
    text: "An AI oral examiner. Paste your notes and it questions you live, adapts to your answers and ends with an examiner’s report.",
    part: "Team project. I set up the project and its code base.",
    tech: "React, Express, Gemini API",
    status: "Event build",
    visual: "viva",
    links: [{ label: "View code", href: "https://github.com/Pramesh-Bhurtel/Vivaguru" }],
  },
  {
    title: "Friday",
    kicker: "Agentic AI assistant, inspired by Iron Man",
    text: "A voice assistant that runs entirely on a Windows PC. It opens apps, finds files and answers questions, and asks before anything risky.",
    part: "Solo project.",
    tech: "Python, Ollama, Whisper, Piper",
    status: "First version",
    visual: "voice",
    links: [{ label: "View code", href: "https://github.com/Pramesh-Bhurtel/friday" }],
  },
  {
    title: "Fire Ninja",
    kicker: "Browser game",
    text: "Slice fireballs, dodge bombs and build combos, with an optional hand-tracking mode. Rebuilt from my first JavaScript version.",
    part: "Solo project.",
    tech: "TypeScript, React, Phaser",
    status: "Beta 0.1",
    visual: "slash",
    links: [{ label: "Play", href: "https://fireninja.prameshbhurtel.com.np/" }, { label: "View code", href: "https://github.com/Pramesh-Bhurtel/FireNinja" }],
  },
  {
    title: "ViperHarmonics",
    kicker: "Digital harmonium",
    text: "Play a harmonium in the browser by keyboard, touch or MIDI, see the notation live and share a performance by link or QR code.",
    part: "Solo project.",
    tech: "JavaScript, Web Audio, Web MIDI",
    status: "Live",
    visual: "keys",
    links: [{ label: "Play", href: "https://viperharmonics.prameshbhurtel.com.np/" }, { label: "View code", href: "https://github.com/Pramesh-Bhurtel/ViperHarmonics" }],
  },
  {
    title: "Personal portfolio",
    kicker: "This website",
    text: "One place for my technical and community work, told through a character that moves as you scroll.",
    part: "Concept, video and creative direction.",
    tech: "Next.js, TypeScript, GSAP, WebGL",
    status: "Second version",
    visual: "frames",
    links: [{ label: "First version", href: "https://github.com/Pramesh-Bhurtel/Portfolio/tree/ae8c3429bf4bc67dce06b60c0db4ba1bd9ac8c5e" }],
  },
];

export const certificates = [
  { title: "Python Certification Course", by: "Programming Hub", when: "September 2022", visual: "python" },
  { title: "Mastering Linux and PowerShell Commands", by: "Xavier Computer & Coding Club", when: "Workshop, November 2023", visual: "shell" },
  { title: "TechSense: Exploring The Future of Technology", by: "Softwarica College of IT & E-Commerce", when: "32 hours, August 2025", visual: "sense" },
  { title: "Build Nepal Hackathon 2026", by: "MVIC, Kathmandu", when: "Participation, 1 to 2 August 2026", visual: "team" },
  { title: "1st Runner-up, Prompt War", by: "ICT Meetup v8.0, Prime IT Club, Prime College", when: "4 to 6 September 2026", visual: "medal" },
] as const;

// In order of time. Four share a screen, so the path grows by itself when one is added.
export const journey = [
  { when: "September 2022", title: "First Python certificate", where: "Programming Hub" },
  { when: "2023", title: "Secondary Education Examination", where: "Valley Public High School" },
  { when: "November 2023", title: "Linux and PowerShell workshop", where: "Xavier Computer & Coding Club" },
  { when: "September 2024", title: "Founded Gorkhas Spirit", where: "Cricket fan community" },
  { when: "2025", title: "+2 Management", where: "Xavier International College" },
  { when: "August 2025", title: "TechSense workshop", where: "Softwarica College, 32 hours" },
  { when: "Nov to Dec 2025", title: "Nepal Premier League S2", where: "Box Office Volunteer" },
  { when: "March 2026", title: "Fire Ninja and ViperHarmonics", where: "Published on GitHub" },
  { when: "August 2026", title: "Build Nepal Hackathon", where: "MVIC, with NetGuard IDPS" },
  { when: "September 2026", title: "1st Runner-up, Prompt War", where: "ICT Meetup v8.0, Vivaguru" },
  { when: "December 2026", title: "Started Rajdhani Ko Yoddhas", where: "Football fan page" },
  { when: "Now", title: "Computer Science, 3rd semester", where: "Lincoln International College" },
];
