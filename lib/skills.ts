export type SkillIconName =
  | "code"
  | "database"
  | "binary"
  | "table"
  | "chart"
  | "brain"
  | "layers"
  | "flame"
  | "link"
  | "sparkles"
  | "search"
  | "server"
  | "workflow"
  | "zap"
  | "radio"
  | "boxes"
  | "compass"
  | "share"
  | "gitBranch"
  | "github"
  | "container"
  | "terminal"
  | "barChart"
  | "globe";

export interface SkillItem {
  name: string;
  icon: SkillIconName;
}

export interface SkillCategory {
  id: string;
  title: string;
  items: SkillItem[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "programming-analysis",
    title: "Programming & Data Analysis",
    items: [
      { name: "Python", icon: "code" },
      { name: "SQL", icon: "database" },
      { name: "NumPy", icon: "binary" },
      { name: "Pandas", icon: "table" },
      { name: "Matplotlib", icon: "chart" },
    ],
  },
  {
    id: "ml-ai",
    title: "Machine Learning & AI",
    items: [
      { name: "Scikit-learn", icon: "brain" },
      { name: "TensorFlow", icon: "layers" },
      { name: "PyTorch", icon: "flame" },
      { name: "LangChain", icon: "link" },
      { name: "LLMs", icon: "sparkles" },
      { name: "RAG", icon: "search" },
    ],
  },
  {
    id: "data-engineering",
    title: "Data Engineering",
    items: [
      { name: "PostgreSQL", icon: "database" },
      { name: "MongoDB", icon: "server" },
      { name: "Apache Airflow", icon: "workflow" },
      { name: "Apache Spark", icon: "zap" },
      { name: "Apache Kafka", icon: "radio" },
      { name: "dbt", icon: "boxes" },
      { name: "Qdrant", icon: "compass" },
      { name: "Neo4j", icon: "share" },
    ],
  },
  {
    id: "dev-tools",
    title: "Development & Tools",
    items: [
      { name: "Git", icon: "gitBranch" },
      { name: "GitHub", icon: "github" },
      { name: "Docker", icon: "container" },
      { name: "Linux", icon: "terminal" },
      { name: "Power BI", icon: "barChart" },
      { name: "Next.js", icon: "globe" },
    ],
  },
];
