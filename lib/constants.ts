export type ThemeMode = "wine" | "blue";
export type SurfaceMode = "dark" | "light";

export interface ThemeTokens {
  id: ThemeMode;
  label: string;
  bgPrimary: string;
  accent: string;
  accentBright: string;
  accentSecondary: string;
  accentGlow: string;
  accentSoft: string;
  textPrimary: string;
}

export const THEMES: Record<ThemeMode, ThemeTokens> = {
  wine: {
    id: "wine",
    label: "Burgundy",
    bgPrimary: "#060204",
    accent: "#660033",
    accentBright: "#991F5C",
    accentSecondary: "#400020",
    accentGlow: "rgba(102, 0, 51, 0.72)",
    accentSoft: "rgba(102, 0, 51, 0.18)",
    textPrimary: "#F5F2EE",
  },
  blue: {
    id: "blue",
    label: "Electric Blue",
    bgPrimary: "#03060A",
    accent: "#0EA5FF",
    accentBright: "#38E4FF",
    accentSecondary: "#1D4ED8",
    accentGlow: "rgba(14, 165, 255, 0.55)",
    accentSoft: "rgba(14, 165, 255, 0.14)",
    textPrimary: "#F5F2EE",
  },
};

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "#home" },
  { id: "about", label: "About", href: "#about" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "experience", label: "Experience", href: "#experience" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export const PROFILE = {
  firstName: "Roshan",
  lastName: "Gupta",
  roleLine: "Data Scientist | Data Engineer | AI/ML Enthusiast",
  tagline: "Turning Data into Insights, Building Scalable Solutions.",
  email: "roshanguptakly@gmail.com",
  githubUrl: "https://github.com/Roshan-Gupta-kly",
  githubLabel: "github.com/Roshan-Gupta-kly",
  linkedinUrl: "https://www.linkedin.com/in/roshan-gupta-2817522a5/",
  linkedinLabel: "linkedin.com/in/roshan-gupta-2817522a5",
  location: "Kathmandu, Nepal",
  copyright: "© 2026 Roshan Gupta. All rights reserved.",
  footerMotto: "Data • Innovation • Impact",
};

export interface TimelineEntry {
  id: string;
  kind: "education" | "experience-slot";
  categoryLabel: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  isPlaceholder?: boolean;
}

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: "tu-btech",
    kind: "education",
    categoryLabel: "Education",
    title: "B.Tech in Electronics, Communication & Information Engineering",
    organization: "Tribhuvan University, Nepal",
    period: "Expected Graduation: 2027",
    description:
      "Core coursework spanning mathematics, statistics, signal & information systems, programming, databases, and machine learning foundations.",
  },
  {
    id: "slot-internship",
    kind: "experience-slot",
    categoryLabel: "Experience Slot",
    title: "Internships & Industry Experience",
    organization: "Open for Data Science & Data Engineering Roles",
    period: "Add Upcoming Role",
    description:
      "Editable timeline entry reserved for verified internships and applied data engineering or ML industry work.",
    isPlaceholder: true,
  },
  {
    id: "slot-research",
    kind: "experience-slot",
    categoryLabel: "Research Slot",
    title: "Research & Academic Projects",
    organization: "ML / AI & Applied Data Systems",
    period: "Editable Entry",
    description:
      "Modular slot ready for published papers, university research labs, or capstone findings in intelligent data systems.",
    isPlaceholder: true,
  },
  {
    id: "slot-opensource",
    kind: "experience-slot",
    categoryLabel: "Contributions Slot",
    title: "Open-Source & Technical Contributions",
    organization: "GitHub / Community",
    period: "Ongoing",
    description:
      "Modular slot ready to highlight notable open-source pull requests, data tooling, and community collaborations.",
    isPlaceholder: true,
  },
];

export const THEME_STORAGE_KEY = "roshan-portfolio-theme";
export const SURFACE_STORAGE_KEY = "roshan-portfolio-surface";
