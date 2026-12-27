"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Briefcase, FlaskConical, GitPullRequest, GraduationCap } from "lucide-react";
import { TIMELINE_ENTRIES, type TimelineEntry } from "@/lib/constants";
import { CircuitBackdrop, HudCorners, SectionHeader, SectionWaveArc } from "@/components/SciFiPrimitives";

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
    offset: ["start 82%", "end 72%"],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="experience"
      className="relative w-full scroll-mt-24 overflow-hidden bg-[var(--bg-primary)] pt-8 pb-16 theme-transition"
    >
      <CircuitBackdrop />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8">
        <SectionHeader primary="Experience &" accent="Education" />

        {/* Vertical glowing timeline rail */}
        <div ref={containerRef} className="relative pl-10 sm:pl-14">
          {/* Static dim track */}
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-[13px] w-[1.5px] bg-[var(--accent)]/20 sm:left-[17px]"
          />
          {/* Animated scroll progress glow line */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleY: lineScaleY,
              transformOrigin: "top",
              background:
                "linear-gradient(180deg, var(--accent) 0%, var(--accent-bright) 100%)",
              boxShadow: "0 0 10px var(--accent-glow)",
            }}
            className="absolute top-6 bottom-6 left-[13px] w-[2px] sm:left-[17px] theme-transition"
          />

          <div className="space-y-5">
            {TIMELINE_ENTRIES.map((entry, idx) => {
              const Icon = getTimelineIcon(entry);
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative"
                >
                  {/* Glowing circular node marker */}
                  <span
                    aria-hidden="true"
                    className="absolute top-7 -left-[35px] flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-[var(--accent-bright)] bg-[var(--bg-primary)] sm:-left-[47px] theme-transition"
                    style={{
                      boxShadow: entry.isPlaceholder
                        ? "0 0 10px -2px var(--accent-glow)"
                        : "0 0 16px var(--accent-glow)",
                    }}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full theme-transition ${
                        entry.isPlaceholder
                          ? "bg-[var(--accent-bright)]/65"
                          : "bg-[var(--accent-bright)]"
                      }`}
                    />
                  </span>

                  {/* Horizontal glowing glass card */}
                  <div
                    className={`hud-glass-panel relative overflow-hidden rounded-2xl p-5 sm:p-6 ${
                      entry.isPlaceholder ? "border-dashed" : ""
                    }`}
                  >
                    <HudCorners className="opacity-45" />

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
                      {/* Left icon badge */}
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/70 theme-transition"
                        style={{
                          boxShadow: "0 0 18px -6px var(--accent-glow)",
                        }}
                      >
                        <Icon
                          className="h-5 w-5 stroke-[1.7] theme-transition"
                          style={{ color: "var(--accent-bright)" }}
                          aria-hidden="true"
                        />
                      </div>

                      {/* Main card text */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className="text-[11px] font-semibold tracking-[0.18em] uppercase theme-transition"
                            style={{ color: "var(--accent-bright)" }}
                          >
                            {entry.categoryLabel}
                          </span>
                          <span className="rounded-full border border-[var(--accent)]/25 bg-[var(--accent-soft)]/45 px-3 py-0.5 text-[11px] font-medium text-[#F5F2EE]/76 theme-transition">
                            {entry.period}
                          </span>
                        </div>

                        <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[#F5F2EE] sm:text-lg">
                          {entry.title}
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-[#F5F2EE]/78">
                          {entry.organization}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#F5F2EE]/62">
                          {entry.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-14">
        <SectionWaveArc flip />
      </div>
    </section>
  );
}
