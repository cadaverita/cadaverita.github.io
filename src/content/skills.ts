// To add a main skill that a project uses, put it at the end of its family in `families`: it
// gets a rune on the ring. The ring holds 28 at most, or the runes become too small to tap on a
// phone. Any other skill goes in `extraSkills` or `otherSkills`, which have no limit. README.md
// in this folder says more.
export type Family = { name: string; skills: string[] };

// Ring order. A new skill goes at the end of its family so existing runes keep their shape.
export const families: Family[] = [
  { name: "Languages", skills: ["C", "Go", "JavaScript", "Python"] },
  { name: "Web", skills: ["GraphQL", "Node.js", "REST API", "SQLite", "Vue.js", "WebAssembly", "WebSockets"] },
  { name: "Systems and security", skills: ["Docker", "Concurrency", "Cryptography", "Cybersecurity", "Authentication", "Memory management", "Unit testing"] },
  { name: "AI and games", skills: ["Game AI", "Game development", "OpenGL", "Puzzle design", "Quantization", "AI/ML", "LLMs"] },
];

// Skills with no rune, in the same order as the families above.
export const extraSkills: string[][] = [
  ["C++", "Java", "TypeScript", "Rust", "SQL", "Bash", "Lua", "R", "Julia", "Scala", "PHP", "HTML/CSS"],
  ["React", "Next.js", "Express", "Django", "Laravel", "Rails", "Flutter"],
  ["Network security", "Blockchain", "Linux", "Parallel computing", "CUDA", "Neovim"],
  ["PyTorch", "TensorFlow", "LLM optimization", "NLP", "Computer vision", "ONNX", "NumPy", "pandas", "ECS"],
];

export const otherSkills: Family[] = [
  { name: "Data and cloud", skills: ["MySQL", "PostgreSQL", "MongoDB", "Firebase", "AWS", "Nginx", "Git", "CI/CD"] },
  { name: "Also", skills: ["Algorithms", "Data visualization", "Framework design", "Linear algebra"] },
];
