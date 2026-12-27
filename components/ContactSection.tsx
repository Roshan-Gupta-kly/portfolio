"use client";

import { motion } from "framer-motion";
import { Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import { PROFILE } from "@/lib/constants";
import { CircuitBackdrop, HudCorners, SectionHeader } from "@/components/SciFiPrimitives";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative w-full scroll-mt-24 overflow-hidden bg-transparent pt-8 pb-20 theme-transition"
    >
      <CircuitBackdrop />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <SectionHeader
            primary="Let's Build Something"
            accent="Amazing."
            subtitle="Have an interesting data project, research idea, or collaboration opportunity? Reach out through any of the channels below."
          />

          {/* Clean Social Media & Direct Links Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <a
              href={`mailto:${PROFILE.email}`}
              className="hud-glass-panel group relative flex items-center gap-4 overflow-hidden rounded-2xl p-5 hover:-translate-y-0.5"
            >
              <HudCorners className="opacity-45" />
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/65 theme-transition group-hover:border-[var(--accent-bright)]"
                style={{ boxShadow: "0 0 18px -6px var(--accent-glow)" }}
              >
                <Mail
                  className="h-5 w-5 theme-transition"
                  style={{ color: "var(--accent-bright)" }}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#F5F2EE]/50 uppercase">
                  Email
                </span>
                <span className="block truncate text-sm font-medium text-[#F5F2EE]">
                  {PROFILE.email}
                </span>
              </div>
            </a>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-glass-panel group relative flex items-center gap-4 overflow-hidden rounded-2xl p-5 hover:-translate-y-0.5"
            >
              <HudCorners className="opacity-45" />
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/65 theme-transition group-hover:border-[var(--accent-bright)]"
                style={{ boxShadow: "0 0 18px -6px var(--accent-glow)" }}
              >
                <Github
                  className="h-5 w-5 theme-transition"
                  style={{ color: "var(--accent-bright)" }}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#F5F2EE]/50 uppercase">
                  GitHub
                </span>
                <span className="block truncate text-sm font-medium text-[#F5F2EE]">
                  {PROFILE.githubLabel}
                </span>
              </div>
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hud-glass-panel group relative flex items-center gap-4 overflow-hidden rounded-2xl p-5 hover:-translate-y-0.5"
            >
              <HudCorners className="opacity-45" />
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/65 theme-transition group-hover:border-[var(--accent-bright)]"
                style={{ boxShadow: "0 0 18px -6px var(--accent-glow)" }}
              >
                <Linkedin
                  className="h-5 w-5 theme-transition"
                  style={{ color: "var(--accent-bright)" }}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#F5F2EE]/50 uppercase">
                  LinkedIn
                </span>
                <span className="block truncate text-sm font-medium text-[#F5F2EE]">
                  {PROFILE.linkedinLabel}
                </span>
              </div>
            </a>

            <div className="hud-glass-panel relative flex items-center gap-4 overflow-hidden rounded-2xl p-5">
              <HudCorners className="opacity-45" />
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/65 theme-transition"
                style={{ boxShadow: "0 0 18px -6px var(--accent-glow)" }}
              >
                <MapPin
                  className="h-5 w-5 theme-transition"
                  style={{ color: "var(--accent-bright)" }}
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-semibold tracking-[0.18em] text-[#F5F2EE]/50 uppercase">
                  Location
                </span>
                <span className="block text-sm font-medium text-[#F5F2EE]">
                  {PROFILE.location}
                </span>
              </div>
            </div>
          </div>

          {/* Open to work glass banner */}
          <div className="hud-glass-panel relative mt-6 flex flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl p-6 text-center sm:flex-row sm:gap-3">
            <HudCorners className="opacity-55" />
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent-bright)]/45 bg-[var(--accent-soft)] theme-transition"
              style={{ boxShadow: "0 0 14px -4px var(--accent-glow)" }}
            >
              <Send
                className="h-3.5 w-3.5 theme-transition"
                style={{ color: "var(--accent-bright)" }}
                aria-hidden="true"
              />
            </span>
            <p className="text-sm font-medium tracking-wide text-[#F5F2EE]/90">
              Open to Work, Research &amp; Collaboration Opportunities
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
