export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  visualType: "airline" | "rag" | "app";
  githubHref: string;
  demoHref: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "airline-data-analytics",
    title: "Airline Data Analytics Platform",
    description:
      "An end-to-end data project combining data engineering, SQL analytics, and data visualization.",
    tags: ["Python", "SQL", "PostgreSQL", "Power BI"],
    visualType: "airline",
    githubHref: "#github-placeholder",
    demoHref: "#demo-placeholder",
  },
  {
    id: "rag-knowledge-system",
    title: "RAG-Powered Knowledge System",
    description:
      "An intelligent knowledge retrieval system using document processing, vector embeddings, graph-based relationships, and retrieval-augmented generation.",
    tags: ["Python", "Qdrant", "Neo4j", "LLMs", "RAG"],
    visualType: "rag",
    githubHref: "#github-placeholder",
    demoHref: "#demo-placeholder",
  },
  {
    id: "data-driven-application",
    title: "Data-Driven Application",
    description:
      "A modern application demonstrating backend development, database integration, and intelligent data handling.",
    tags: ["Next.js", "Node.js", "MongoDB", "React Native"],
    visualType: "app",
    githubHref: "#github-placeholder",
    demoHref: "#demo-placeholder",
  },
];
