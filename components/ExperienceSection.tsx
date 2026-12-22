"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Briefcase, GraduationCap, FlaskConical, GitPullRequest } from "lucide-react";
import { TIMELINE_ENTRIES, type TimelineEntry } from "@/lib/constants";

function getTimelineIcon(entry: TimelineEntry) {
  if (entry.kind === "education") return GraduationCap;
  if (entry.id === "slot-research") return FlaskConical;
  if (entry.id === "slot-opensource") return GitPullRequest;
  return Briefcase;
}

export function ExperienceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 70%"],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="experience"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-24 sm:px-8"
    >
      {/* Heading */}
      <div className="mb-12 flex items-center gap-4">
        <span
          aria-hidden="true"
          className="h-[2px] w-10 bg-[var(--accent)] theme-transition"
          style={{ boxShadow: "0 0 12px var(--accent-glow)" }}
        />
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-[0.06em] uppercase sm:text-4xl">
          <span className="text-[#F5F2F2]">Experience &amp; </span>
          <span className="text-[var(--accent)] theme-transition">Education</span>
        </h2>
      </div>

      {/* Vertical Timeline */}
      <div ref={containerRef} className="relative pl-10 sm:pl-12">
        {/* Static track line */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-3.5 w-[2px] bg-[#1a1a1a]"
        />
        {/* Animated progress line */}
        <motion.div
          aria-hidden="true"
          style={{ scaleY: lineScaleY, transformOrigin: "top" }}
          className="absolute top-2 bottom-2 left-3.5 w-[2px] bg-[var(--accent)] theme-transition"
        />

        <div className="space-y-8">
          {TIMELINE_ENTRIES.map((entry, idx) => {
            const Icon = getTimelineIcon(entry);
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="relative"
              >
                {/* Glowing circular marker */}
                <span
                  aria-hidden="true"
                  className="absolute top-6 -left-[34px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[#050505] sm:-left-[42px] theme-transition"
                  style={{
                    boxShadow: entry.isPlaceholder
                      ? "none"
                      : "0 0 14px var(--accent-glow)",
                  }}
                >
                  <span
                    className={`h-2 w-2 rounded-full theme-transition ${
                      entry.isPlaceholder ? "bg-[var(--accent)]/50" : "bg-[var(--accent)]"
                    }`}
                  />
                </span>

                <div
                  className={`rounded-2xl border p-6 theme-transition ${
                    entry.isPlaceholder
                      ? "border-dashed border-[#1a1a1a] bg-[#050505]/70 hover:border-[var(--accent)]/60"
                      : "border-[var(--accent)]/50 bg-[#050505]"
                  }`}
                  style={
                    entry.isPlaceholder
                      ? undefined
                      : { boxShadow: "0 0 28px -14px var(--accent-glow)" }
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[var(--accent)] uppercase theme-transition">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{entry.categoryLabel}</span>
                    </div>
                    <span className="text-xs font-medium text-[#F5F2F2]/60">
                      {entry.period}
                    </span>
                  </div>

                  <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#F5F2F2] sm:text-xl">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#F5F2F2]/80">
                    {entry.organization}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F5F2F2]/65">
                    {entry.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
