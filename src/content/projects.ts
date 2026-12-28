// To add a project, copy a block in the list below and change it. Its `skills` must be spelled
// as in `families` in skills.ts; anything smaller goes in `also`. Exactly three are `featured`.
// Add `code`, `demo`, `writeup` or `images` once they exist, and the links appear by themselves,
// on the public page too. README.md in this folder explains every field.
export type Project = {
  slug: string;
  title: string;
  featured?: true;
  award?: string;
  summary: string;
  description: string;
  skills: string[];
  also: string[];
  code?: string;
  demo?: string;
  images?: string[];
  writeup?: string;
  // Wording for the public site where it differs. Anything left out uses the shared text.
  // `order` also picks the card's accent (odd or even), so a gap in the numbers is intended.
  surface?: { order: number; title?: string; tag?: string; description?: string; tech?: string[] };
};

export const projects: Project[] = [
  {
    slug: "language-model-in-the-browser",
    title: "A language model in the browser",
    featured: true,
    award: "1st place, senior project",
    summary: "A large language model that runs offline, entirely in your browser.",
    description:
      "A privacy-focused system that runs large language models entirely in the browser. Advanced quantization and WebAssembly optimization let it work offline without sacrificing model quality.",
    skills: ["Python", "WebAssembly", "Quantization", "LLMs"],
    also: ["ONNX"],
    surface: {
      order: 1,
      title: "LLM Optimization for In-Browser Usage",
      tag: "🏆 1st Place Senior Project",
      description:
        "Engineered a privacy-focused system for running large language models entirely in the browser. Applied advanced quantization techniques and WebAssembly optimization to achieve offline inference without sacrificing model quality.",
      tech: ["Python", "WebAssembly", "ONNX", "Quantization", "LLMs"],
    },
  },
  {
    slug: "social-network",
    title: "Social network",
    featured: true,
    summary: "Private profiles, follow requests, group events, live chat and notifications.",
    description: "A full social network with private profiles, follow requests, group events, live chat and notifications.",
    skills: ["Go", "Vue.js", "WebSockets", "Concurrency", "SQLite", "REST API", "Authentication", "Docker", "Unit testing"],
    also: ["HTML/CSS"],
    surface: {
      order: 5,
      title: "Social Network Platform",
      tag: "Full-Stack",
      description: "A full social network with private profiles, follow requests, group events, live chat, and notifications.",
      tech: ["Go", "Vue.js", "WebSockets", "Concurrency", "SQLite", "REST API", "Authentication", "Docker", "Unit Testing", "HTML/CSS"],
    },
  },
  {
    slug: "mini-framework",
    title: "Mini-framework",
    featured: true,
    summary: "A tiny JavaScript framework with its own virtual DOM, routing, state and events.",
    description: "A tiny JavaScript framework with its own virtual DOM, routing, state and events, plus a to-do app built on it.",
    skills: ["JavaScript", "Unit testing", "Node.js"],
    also: ["Framework design", "HTML/CSS"],
    surface: {
      order: 7,
      title: "Mini-Framework",
      tag: "Framework Design",
      description: "A tiny JavaScript framework with its own virtual DOM, routing, state, and events, plus a to-do app built on it.",
      tech: ["JavaScript", "Framework Design", "Unit Testing", "Node.js", "HTML/CSS"],
    },
  },
  {
    slug: "3d-engine",
    title: "A 3D engine, from scratch in C",
    summary: "Rendering, physics and memory management.",
    description:
      "A complete 3D engine written from scratch in C, with its own rendering, physics, memory management and entity systems. No external engine.",
    skills: ["C", "OpenGL", "Memory management", "Game development"],
    also: ["Linear algebra", "ECS"],
    surface: {
      order: 3,
      title: "Custom 3D Game Engine",
      tag: "Systems Programming",
      description:
        "Designed and built a complete 3D rendering engine from scratch in C. Implements custom rendering pipelines, physics simulation, memory management, and entity systems — no external engine dependencies.",
      tech: ["C", "OpenGL", "Memory Management", "Linear Algebra", "ECS"],
    },
  },
  {
    slug: "cyber-guards",
    title: "Cyber Guards",
    award: "Hackathon project",
    summary: "AI threat defense with a tamper-proof audit log.",
    description:
      "An AI-driven, self-healing cybersecurity platform that detects, classifies and responds to threats in real time by itself, and keeps a tamper-proof evidence chain on a blockchain.",
    skills: ["Python", "AI/ML", "Cybersecurity", "Docker"],
    also: ["Blockchain"],
    surface: {
      order: 2,
      title: "Cyber Guards — AI Defense System",
      tag: "Hackathon Project",
      description:
        "Built an AI-driven self-healing cybersecurity defense platform with immutable blockchain audit logs. The system autonomously detects, classifies, and responds to threats in real-time while maintaining a tamper-proof evidence chain.",
      tech: ["Python", "AI/ML", "Blockchain", "Cybersecurity", "Docker"],
    },
  },
  {
    slug: "pac-man",
    title: "Pac-Man, from scratch",
    summary: "Four ghosts that hunt differently, in random mazes.",
    description: "A playable Pac-Man with its own small game engine, four ghosts that each hunt differently, and randomly generated mazes.",
    skills: ["JavaScript", "Game development", "Game AI"],
    also: ["Algorithms", "HTML/CSS"],
    surface: {
      order: 9,
      title: "Pac-Man, From Scratch",
      tag: "Game Development",
      tech: ["JavaScript", "Game Development", "Game AI", "Algorithms", "HTML/CSS"],
    },
  },
  {
    slug: "graphql-profile-dashboard",
    title: "GraphQL profile dashboard",
    summary: "A retro terminal that charts live school progress.",
    description: "A retro terminal dashboard that signs in to a school platform and turns your live progress data into animated charts.",
    skills: ["GraphQL", "JavaScript", "Authentication"],
    also: ["Data visualization", "HTML/CSS"],
    surface: {
      order: 10,
      title: "GraphQL Profile Dashboard",
      tag: "Data Visualization",
      tech: ["GraphQL", "JavaScript", "Data Visualization (SVG)", "Authentication (JWT)", "HTML/CSS"],
    },
  },
  {
    slug: "real-time-forum",
    title: "Real-time forum",
    summary: "Live private messages, and who is online right now.",
    description: "A single-page forum with live private messaging, where you can see who is online and get new messages without refreshing.",
    skills: ["JavaScript", "Go", "WebSockets", "REST API", "SQLite", "Docker", "Authentication"],
    also: ["HTML/CSS"],
    surface: {
      order: 8,
      title: "Real-Time Forum",
      tag: "Full-Stack",
      description: "A single-page forum with live private messaging, where you can see who's online and get new messages without refreshing.",
    },
  },
  {
    slug: "forum",
    title: "Forum",
    summary: "Post, comment, like, and browse by category.",
    description: "A web forum where registered users post, comment, like and dislike, and anyone can read and browse by category.",
    skills: ["Go", "SQLite", "Docker", "Authentication"],
    also: ["HTML/CSS"],
    surface: {
      order: 6,
      title: "Forum Application",
      tag: "Full-Stack",
      description: "A web forum where registered users post, comment, like, and dislike, and anyone can read and browse by category.",
    },
  },
];

// The number the site gives everywhere. One more than are listed, on purpose: there is always
// one that is out of reach.
export const projectCount = projects.length + 1;
