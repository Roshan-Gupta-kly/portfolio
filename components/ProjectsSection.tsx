"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { PROJECTS, type ProjectItem } from "@/lib/projects";

function ProjectVisualHeader({ type }: { type: ProjectItem["visualType"] }) {
  if (type === "airline") {
    const bars = [28, 44, 34, 62, 52, 76, 68, 86, 60, 72, 92, 78];
    return (
      <div className="relative flex h-44 w-full items-end justify-between overflow-hidden border-b border-[#1a1a1a] bg-[#050505] px-6 pt-8 pb-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 theme-transition"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 100%, var(--accent-glow) 0%, transparent 72%)",
          }}
        />
        {bars.map((height, idx) => (
          <div
            key={idx}
            className="relative z-10 w-[5.5%] rounded-t-sm theme-transition"
            style={{
              height: `${height}%`,
              backgroundColor: idx % 3 === 0 ? "#F5F2F2" : "var(--accent)",
              opacity: idx % 3 === 0 ? 0.85 : 0.72,
              boxShadow: idx % 3 === 0 ? "none" : "0 0 10px var(--accent-glow)",
            }}
          />
        ))}
        {/* Subtle flight path line */}
        <svg
          aria-hidden="true"
          viewBox="0 0 300 90"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          fill="none"
        >
          <path
            d="M 10 72 Q 110 18 290 22"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.85"
          />
          <circle cx="290" cy="22" r="3" fill="#F5F2F2" />
        </svg>
      </div>
    );
  }

  if (type === "rag") {
    return (
      <div className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-[#1a1a1a] bg-[#050505]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 theme-transition"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, var(--accent-glow) 0%, transparent 65%)",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 320 150"
          className="relative z-10 h-full w-full"
          fill="none"
        >
          {/* Graph links */}
          <line x1="65" y1="45" x2="160" y2="75" stroke="var(--accent)" strokeWidth="1.2" opacity="0.7" />
          <line x1="65" y1="108" x2="160" y2="75" stroke="var(--accent)" strokeWidth="1.2" opacity="0.7" />
          <line x1="255" y1="42" x2="160" y2="75" stroke="var(--accent)" strokeWidth="1.2" opacity="0.7" />
          <line x1="255" y1="112" x2="160" y2="75" stroke="var(--accent)" strokeWidth="1.2" opacity="0.7" />
          <line x1="160" y1="28" x2="160" y2="75" stroke="#F5F2F2" strokeWidth="1" opacity="0.55" />
          <line x1="65" y1="45" x2="160" y2="28" stroke="#F5F2F2" strokeWidth="0.9" opacity="0.35" />
          <line x1="255" y1="42" x2="160" y2="28" stroke="#F5F2F2" strokeWidth="0.9" opacity="0.35" />

          {/* Central vector store cube */}
          <rect
            x="138"
            y="53"
            width="44"
            height="44"
            rx="8"
            fill="#050505"
            stroke="var(--accent)"
            strokeWidth="1.8"
          />
          <rect x="148" y="65" width="24" height="4" rx="2" fill="#F5F2F2" opacity="0.85" />
          <rect x="148" y="74" width="18" height="4" rx="2" fill="var(--accent)" />
          <rect x="148" y="83" width="24" height="4" rx="2" fill="#F5F2F2" opacity="0.65" />

          {/* Surrounding nodes */}
          {[
            [65, 45],
            [65, 108],
            [255, 42],
            [255, 112],
            [160, 28],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="7" fill="#050505" stroke="#F5F2F2" strokeWidth="1.2" />
              <circle cx={cx} cy={cy} r="2.5" fill="var(--accent)" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Data-driven application UI wireframe visual
  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-[#1a1a1a] bg-[#050505] p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 theme-transition"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, var(--accent-glow) 0%, transparent 70%)",
        }}
      />
      <div className="relative z-10 w-full max-w-[260px] rounded-lg border border-[#1a1a1a] bg-[#050505]/90 p-3 shadow-lg">
        <div className="mb-3 flex items-center justify-between border-b border-[#1a1a1a] pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] theme-transition" />
            <span className="h-2 w-2 rounded-full bg-[#F5F2F2]/30" />
            <span className="h-2 w-2 rounded-full bg-[#F5F2F2]/20" />
          </div>
          <span className="h-1.5 w-14 rounded-full bg-[#F5F2F2]/25" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2 space-y-2">
            <div className="h-2 w-4/5 rounded-full bg-[#F5F2F2]/65" />
            <div className="h-2 w-3/5 rounded-full bg-[var(--accent)]/80 theme-transition" />
            <div className="h-2 w-full rounded-full bg-[#F5F2F2]/20" />
            <div className="h-2 w-4/6 rounded-full bg-[#F5F2F2]/20" />
          </div>
          <div className="flex flex-col items-center justify-center rounded-md border border-[var(--accent)]/50 bg-[var(--accent-soft)] p-2 theme-transition">
            <span className="h-6 w-6 rounded-full border-2 border-[var(--accent)] theme-transition" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-24 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6 }}
      >
        {/* Heading */}
        <div className="mb-12 flex items-center gap-4">
          <span
            aria-hidden="true"
            className="h-[2px] w-10 bg-[var(--accent)] theme-transition"
            style={{ boxShadow: "0 0 12px var(--accent-glow)" }}
          />
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-[0.06em] uppercase sm:text-4xl">
            <span className="text-[#F5F2F2]">Featured </span>
            <span className="text-[var(--accent)] theme-transition">Projects</span>
          </h2>
        </div>

        {/* 3 Large Project Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#1a1a1a] bg-[#050505] theme-transition hover:border-[var(--accent)]"
              style={{
                boxShadow: "0 0 0 0 transparent",
              }}
            >
              <ProjectVisualHeader type={project.visualType} />

              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#F5F2F2] sm:text-xl">
                  {project.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#F5F2F2]/70">
                  {project.description}
                </p>

                {/* Pill tech tags */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#1a1a1a] bg-[#050505] px-2.5 py-1 text-[11px] font-medium text-[#F5F2F2]/80 theme-transition group-hover:border-[var(--accent)]/40"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Placeholder action links */}
                <div className="mt-6 flex items-center justify-between border-t border-[#1a1a1a] pt-4">
                  <a
                    href={project.githubHref}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F2F2]/70 theme-transition hover:text-[var(--accent)]"
                    aria-label={`${project.title} GitHub placeholder link`}
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                  <a
                    href={project.demoHref}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent)]/70 text-[#F5F2F2] theme-transition hover:bg-[var(--accent)]"
                    aria-label={`${project.title} live demo placeholder link`}
                  >
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
