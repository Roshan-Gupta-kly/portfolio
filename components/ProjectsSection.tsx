"use client";

import { motion } from "framer-motion";
import { ArrowRight, Github } from "lucide-react";
import { PROJECTS, type ProjectItem } from "@/lib/projects";
import { CircuitBackdrop, HudCorners, SectionHeader, SectionWaveArc } from "@/components/SciFiPrimitives";

function ProjectVisualHeader({ type }: { type: ProjectItem["visualType"] }) {
  if (type === "airline") {
    const bars = [
      { x: 64, h: 36 },
      { x: 100, h: 52 },
      { x: 136, h: 42 },
      { x: 172, h: 68 },
      { x: 208, h: 88 },
      { x: 244, h: 74 },
    ];
    return (
      <div className="relative flex h-48 w-full items-center justify-center overflow-hidden border-b border-[var(--accent)]/20 bg-[#040a14]/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45 theme-transition"
          style={{
            background:
              "radial-gradient(ellipse 75% 65% at 50% 88%, var(--accent-glow) 0%, transparent 72%)",
          }}
        />
        <svg viewBox="0 0 340 175" className="relative z-10 h-full w-full" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="proj-bar-front" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--accent-bright)" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          {/* Glowing isometric floor grid */}
          <polygon
            points="44,142 170,104 296,142 170,168"
            fill="var(--accent)"
            fillOpacity="0.08"
            stroke="var(--accent-bright)"
            strokeOpacity="0.34"
            strokeWidth="1"
          />
          <ellipse
            cx="170"
            cy="144"
            rx="126"
            ry="20"
            stroke="var(--accent-bright)"
            strokeOpacity="0.2"
            strokeWidth="0.8"
          />
          {/* Ascending holographic bars */}
          {bars.map((bar, idx) => {
            const topY = 138 - bar.h;
            return (
              <g key={idx}>
                <rect
                  x={bar.x}
                  y={topY}
                  width="22"
                  height={bar.h}
                  rx="3"
                  fill="url(#proj-bar-front)"
                  stroke="var(--accent-bright)"
                  strokeOpacity="0.6"
                  strokeWidth="0.8"
                />
                <ellipse
                  cx={bar.x + 11}
                  cy={topY}
                  rx="11"
                  ry="3"
                  fill="#F5F2EE"
                  fillOpacity="0.72"
                />
              </g>
            );
          })}
          {/* Sweeping flight trajectory arc */}
          <path
            d="M 54 114 Q 145 34 276 42"
            stroke="var(--accent-bright)"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            opacity="0.82"
          />
          <circle cx="276" cy="42" r="3.5" fill="#F5F2EE" />
          <circle cx="276" cy="42" r="7" stroke="var(--accent-bright)" strokeOpacity="0.5" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  if (type === "rag") {
    return (
      <div className="relative flex h-48 w-full items-center justify-center overflow-hidden border-b border-[var(--accent)]/20 bg-[#040a14]/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-48 theme-transition"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, var(--accent-glow) 0%, transparent 64%)",
          }}
        />
        <svg viewBox="0 0 340 175" className="relative z-10 h-full w-full" fill="none" aria-hidden="true">
          {/* Holographic base radar rings */}
          <ellipse cx="170" cy="144" rx="108" ry="18" stroke="var(--accent-bright)" strokeOpacity="0.34" strokeWidth="1" />
          <ellipse cx="170" cy="144" rx="70" ry="11" stroke="var(--accent)" strokeOpacity="0.3" strokeWidth="0.9" strokeDasharray="4 4" />

          {/* Glowing neural brain / graph outline */}
          <path
            d="M 134 94 C 118 92, 110 76, 120 62 C 118 46, 136 32, 154 38 C 162 28, 178 28, 186 38 C 204 32, 222 46, 220 62 C 230 76, 222 92, 206 94 C 204 110, 186 118, 170 112 C 154 118, 136 110, 134 94 Z"
            fill="var(--accent)"
            fillOpacity="0.16"
            stroke="var(--accent-bright)"
            strokeWidth="1.5"
          />
          {/* Central division */}
          <path
            d="M 170 34 C 166 56, 174 86, 170 112"
            stroke="var(--accent-bright)"
            strokeOpacity="0.6"
            strokeWidth="1"
          />
          {/* Internal graph edges */}
          <line x1="142" y1="54" x2="170" y2="70" stroke="#F5F2EE" strokeOpacity="0.5" strokeWidth="1" />
          <line x1="198" y1="54" x2="170" y2="70" stroke="#F5F2EE" strokeOpacity="0.5" strokeWidth="1" />
          <line x1="144" y1="90" x2="170" y2="70" stroke="var(--accent-bright)" strokeOpacity="0.7" strokeWidth="1" />
          <line x1="196" y1="90" x2="170" y2="70" stroke="var(--accent-bright)" strokeOpacity="0.7" strokeWidth="1" />
          <line x1="142" y1="54" x2="198" y2="54" stroke="var(--accent-bright)" strokeOpacity="0.35" strokeWidth="0.9" />
          <line x1="144" y1="90" x2="196" y2="90" stroke="var(--accent-bright)" strokeOpacity="0.35" strokeWidth="0.9" />

          {/* External retrieval links */}
          <line x1="74" y1="58" x2="122" y2="66" stroke="var(--accent-bright)" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="1" />
          <line x1="266" y1="58" x2="218" y2="66" stroke="var(--accent-bright)" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="1" />

          {/* Nodes */}
          {[
            [170, 70, 4],
            [142, 54, 2.8],
            [198, 54, 2.8],
            [144, 90, 2.8],
            [196, 90, 2.8],
            [74, 58, 3],
            [266, 58, 3],
          ].map(([cx, cy, r], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r}
              fill={idx === 0 ? "#F5F2EE" : "var(--accent-bright)"}
            />
          ))}
        </svg>
      </div>
    );
  }

  // Data-driven application: stacked holographic server / database cylinders
  return (
    <div className="relative flex h-48 w-full items-center justify-center overflow-hidden border-b border-[var(--accent)]/20 bg-[#040a14]/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-44 theme-transition"
        style={{
          background:
            "radial-gradient(ellipse 72% 62% at 50% 58%, var(--accent-glow) 0%, transparent 70%)",
        }}
      />
      <svg viewBox="0 0 340 175" className="relative z-10 h-full w-full" fill="none" aria-hidden="true">
        {/* Floor glow ring */}
        <ellipse cx="170" cy="146" rx="106" ry="18" stroke="var(--accent-bright)" strokeOpacity="0.34" strokeWidth="1" />
        {[0, 1, 2].map((tier) => {
          const y = 52 + tier * 29;
          return (
            <g key={tier}>
              <ellipse
                cx="170"
                cy={y}
                rx="48"
                ry="14"
                fill="var(--accent)"
                fillOpacity="0.22"
                stroke="var(--accent-bright)"
                strokeOpacity="0.85"
                strokeWidth="1.2"
              />
              <path
                d={`M 122 ${y} V ${y + 18} A 48 14 0 0 0 218 ${y + 18} V ${y}`}
                fill="var(--accent)"
                fillOpacity="0.12"
                stroke="var(--accent-bright)"
                strokeOpacity="0.58"
                strokeWidth="1"
              />
              <circle cx="144" cy={y + 16} r="2" fill="var(--accent-bright)" />
              <circle cx="152" cy={y + 17.5} r="2" fill="#F5F2EE" fillOpacity="0.7" />
              <line x1="164" y1={y + 19} x2="196" y2={y + 17} stroke="var(--accent-bright)" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          );
        })}
        {/* Side telemetry connectors */}
        <path d="M 76 92 H 116" stroke="var(--accent-bright)" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="1" />
        <path d="M 224 92 H 264" stroke="var(--accent-bright)" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="1" />
        <circle cx="76" cy="92" r="3" fill="var(--accent-bright)" />
        <circle cx="264" cy="92" r="3" fill="#F5F2EE" />
      </svg>
    </div>
  );
}

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative w-full scroll-mt-24 overflow-hidden bg-[var(--bg-primary)] pt-8 pb-16 theme-transition"
    >
      <CircuitBackdrop />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionHeader primary="Featured" accent="Projects" />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROJECTS.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="hud-glass-panel group relative flex flex-col overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                <HudCorners className="opacity-55" />

                <ProjectVisualHeader type={project.visualType} />

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold leading-snug text-[#F5F2EE] sm:text-xl">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#F5F2EE]/68">
                    {project.description}
                  </p>

                  {/* Tech tags */}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[var(--accent)]/24 bg-[var(--accent-soft)]/55 px-2.5 py-0.5 text-[11px] font-medium text-[#F5F2EE]/84 theme-transition group-hover:border-[var(--accent-bright)]/48"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-6 flex items-center justify-between border-t border-[var(--accent)]/16 pt-4">
                    <a
                      href={project.demoHref}
                      className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.06em] theme-transition"
                      style={{ color: "var(--accent-bright)" }}
                      aria-label={`View ${project.title} project`}
                    >
                      <span>View Project</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--accent-bright)]/55 theme-transition group-hover:bg-[var(--accent-bright)] group-hover:text-[#03060a]">
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </a>

                    <a
                      href={project.githubHref}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-[#F5F2EE]/65 theme-transition hover:border-[var(--accent-bright)]/55 hover:text-[#F5F2EE]"
                      aria-label={`${project.title} GitHub repository`}
                    >
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>GitHub</span>
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="mt-14">
        <SectionWaveArc />
      </div>
    </section>
  );
}
