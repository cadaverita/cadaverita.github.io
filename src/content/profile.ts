// The public site words the recognition lines differently from the compendium (profile.recognition).
// Edit the two lists together.
export const surfaceRecognition: string[] = [
  "Enrolled in a prestigious International Scholarship Program",
  "Dean's Award: 98% GPA",
  "1st Place Prize: Senior Project (LLM Optimization)",
];

export const profile: {
  lede: string;
  intro: string[];
  now: string;
  openTo: string;
  askMe: string;
  education: string[];
  recognition: string[];
  certifications: { issuer: string; name: string }[];
  contact: string;
  links: { label: string; href: string }[];
  surfaceSkills: { title: string; icon: string; skills: string[] }[];
} = {
  lede: "Bridging intelligent systems, low-level architecture, and seamless digital experiences.",
  intro: [
    "I’m a computer scientist driven by a deep fascination with how technologies think, interact, and evolve.",
    "My work spans the full spectrum; from optimizing large language models to run entirely in-browser, to engineering 3D game engines from scratch in C, to building AI-driven cybersecurity defenses. I’m equally comfortable in the depths of memory management and the heights of cloud architecture!",
  ],
  now: "Revitalizing and publishing all my previous projects, alongside my lifelong goal of building a project in every single-letter language",
  openTo: "Collaborating on anything open source",
  askMe: "Philosophy and ethics regarding AI",
  education: ["B.Sc Computer Science", "Full Stack Development Diploma"],
  recognition: ["1st place, senior project (LLM optimization)", "Dean’s Award, 98% GPA", "International Scholarship Program"],
  certifications: [
    { issuer: "NVIDIA", name: "Fundamentals of Accelerated Computing with Modern CUDA C++" },
    { issuer: "Coursera", name: "Parallel Computing with MPI" },
    { issuer: "Coursera", name: "Fine Tune BERT for Text Classification with TensorFlow" },
    { issuer: "Coursera", name: "Sentiment Analysis with Deep Learning using BERT" },
    { issuer: "Coursera", name: "NLP: Twitter Sentiment Analysis" },
  ],
  contact: "Whether you have a project in mind, an opportunity to discuss, or simply want to connect: my inbox is always open.",
  links: [
    { label: "Email", href: "mailto:hoordarwish2004@gmail.com" },
    { label: "GitHub", href: "https://github.com/cadaverita" },
    { label: "LinkedIn", href: "https://linkedin.com/in/hoor-darwish" },
  ],
  surfaceSkills: [
    { title: "Languages", icon: "⟐", skills: ["Python", "C", "C++", "Rust", "Go", "Java", "JavaScript", "TypeScript", "Julia", "Lua"] },
    { title: "Web & Frameworks", icon: "◈", skills: ["React", "Vue.js", "Next.js", "Node.js", "GraphQL", "WebSockets", "Django", "Express"] },
    { title: "AI & Data", icon: "⬡", skills: ["PyTorch", "TensorFlow", "NLP", "Computer Vision", "LLM Optimization", "CUDA", "Parallel Computing"] },
    { title: "Systems & Security", icon: "⏣", skills: ["Cybersecurity", "Blockchain", "Docker", "Linux", "Memory Management", "Network Security"] },
    { title: "Data & Cloud", icon: "⎔", skills: ["SQL", "MongoDB", "PostgreSQL", "Firebase", "AWS", "Git", "CI/CD"] },
  ],
};

export function linkNamed(label: string) {
  const link = profile.links.find((l) => l.label === label);
  if (!link) throw new Error(`No "${label}" link in the profile`);
  return link;
}
