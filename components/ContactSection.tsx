"use client";

import { motion } from "framer-motion";
import { Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import { PROFILE } from "@/lib/constants";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative mx-auto w-full max-w-5xl scroll-mt-24 px-6 py-24 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6 }}
      >
        {/* Heading */}
        <div className="mb-4 flex items-center gap-4">
          <span
            aria-hidden="true"
            className="h-[2px] w-10 bg-[var(--accent)] theme-transition"
            style={{ boxShadow: "0 0 12px var(--accent-glow)" }}
          />
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-[0.06em] uppercase sm:text-4xl">
            <span className="text-[#F5F2EE]">Let&apos;s Build Something </span>
            <span className="text-[var(--accent-bright)] theme-transition">Amazing.</span>
          </h2>
        </div>

        <p className="mb-12 max-w-2xl text-sm text-[#F5F2EE]/72 sm:text-base">
          Have an interesting data project, research idea, or collaboration
          opportunity? Reach out through any of the channels below.
        </p>

        {/* Clean Social Media & Direct Links Grid (no form) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <a
            href={`mailto:${PROFILE.email}`}
            className="group flex items-center gap-4 rounded-xl border border-[var(--accent)]/20 bg-[var(--bg-primary)] p-5 theme-transition hover:border-[var(--accent-bright)]/70"
            style={{ boxShadow: "0 0 24px -16px var(--accent-glow)" }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 theme-transition group-hover:border-[var(--accent-bright)]">
              <Mail
                className="h-5 w-5 text-[var(--accent-bright)] theme-transition"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium tracking-[0.16em] text-[#F5F2EE]/50 uppercase">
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
            className="group flex items-center gap-4 rounded-xl border border-[var(--accent)]/20 bg-[var(--bg-primary)] p-5 theme-transition hover:border-[var(--accent-bright)]/70"
            style={{ boxShadow: "0 0 24px -16px var(--accent-glow)" }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 theme-transition group-hover:border-[var(--accent-bright)]">
              <Github
                className="h-5 w-5 text-[var(--accent-bright)] theme-transition"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium tracking-[0.16em] text-[#F5F2EE]/50 uppercase">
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
            className="group flex items-center gap-4 rounded-xl border border-[var(--accent)]/20 bg-[var(--bg-primary)] p-5 theme-transition hover:border-[var(--accent-bright)]/70"
            style={{ boxShadow: "0 0 24px -16px var(--accent-glow)" }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 theme-transition group-hover:border-[var(--accent-bright)]">
              <Linkedin
                className="h-5 w-5 text-[var(--accent-bright)] theme-transition"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium tracking-[0.16em] text-[#F5F2EE]/50 uppercase">
                LinkedIn
              </span>
              <span className="block truncate text-sm font-medium text-[#F5F2EE]">
                {PROFILE.linkedinLabel}
              </span>
            </div>
          </a>

          <div
            className="flex items-center gap-4 rounded-xl border border-[var(--accent)]/20 bg-[var(--bg-primary)] p-5 theme-transition"
            style={{ boxShadow: "0 0 24px -16px var(--accent-glow)" }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 theme-transition">
              <MapPin
                className="h-5 w-5 text-[var(--accent-bright)] theme-transition"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-medium tracking-[0.16em] text-[#F5F2EE]/50 uppercase">
                Location
              </span>
              <span className="block text-sm font-medium text-[#F5F2EE]">
                {PROFILE.location}
              </span>
            </div>
          </div>
        </div>

        <div className="chamfer-card-sm mt-8 border border-[var(--accent)]/45 bg-[var(--bg-primary)] p-6 text-center theme-transition">
          <Send
            className="mx-auto mb-3 h-5 w-5 text-[var(--accent-bright)] theme-transition"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[#F5F2EE]">
            Open to Work, Research &amp; Collaboration Opportunities
          </p>
        </div>
      </motion.div>
    </section>
  );
}
