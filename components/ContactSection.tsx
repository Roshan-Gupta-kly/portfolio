"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import { PROFILE } from "@/lib/constants";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export function ContactSection() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "info" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: "idle", text: "" });

    if (form.name.trim().length < 2) {
      setStatus({ type: "error", text: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (form.subject.trim().length < 2) {
      setStatus({ type: "error", text: "Please enter a subject." });
      return;
    }
    if (form.message.trim().length < 10) {
      setStatus({ type: "error", text: "Please enter a message (at least 10 characters)." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        message?: string;
        error?: string;
      };

      if (res.ok && data.ok) {
        setStatus({
          type: "success",
          text: data.message ?? "Message sent successfully.",
        });
        setForm(INITIAL_FORM);
      } else if (data.configured === false) {
        setStatus({
          type: "info",
          text:
            data.error ??
            "Email delivery is not configured yet. Please reach out directly at roshanguptakly@gmail.com.",
        });
      } else {
        setStatus({
          type: "error",
          text: data.error ?? "Unable to send your message right now.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error while submitting the form. Please email roshanguptakly@gmail.com directly.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-24 sm:px-8"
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
            <span className="text-[#F5F2F2]">Let&apos;s Build Something </span>
            <span className="text-[var(--accent)] theme-transition">Amazing.</span>
          </h2>
        </div>

        <p className="mb-12 max-w-2xl text-sm text-[#F5F2F2]/75 sm:text-base">
          Have an interesting data project, research idea, or collaboration
          opportunity? I&apos;d love to connect.
        </p>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Direct links + open card */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-3.5">
              <a
                href={`mailto:${PROFILE.email}`}
                className="flex items-center gap-4 rounded-xl border border-[#1a1a1a] bg-[#050505] p-4 theme-transition hover:border-[var(--accent)]"
              >
                <Mail className="h-5 w-5 shrink-0 text-[var(--accent)] theme-transition" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] tracking-widest text-[#F5F2F2]/50 uppercase">
                    Email
                  </span>
                  <span className="block truncate text-sm font-medium text-[#F5F2F2]">
                    {PROFILE.email}
                  </span>
                </div>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-xl border border-[#1a1a1a] bg-[#050505] p-4 theme-transition hover:border-[var(--accent)]"
              >
                <Github className="h-5 w-5 shrink-0 text-[var(--accent)] theme-transition" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] tracking-widest text-[#F5F2F2]/50 uppercase">
                    GitHub
                  </span>
                  <span className="block truncate text-sm font-medium text-[#F5F2F2]">
                    {PROFILE.githubLabel}
                  </span>
                </div>
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-xl border border-[#1a1a1a] bg-[#050505] p-4 theme-transition hover:border-[var(--accent)]"
              >
                <Linkedin className="h-5 w-5 shrink-0 text-[var(--accent)] theme-transition" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] tracking-widest text-[#F5F2F2]/50 uppercase">
                    LinkedIn
                  </span>
                  <span className="block truncate text-sm font-medium text-[#F5F2F2]">
                    {PROFILE.linkedinLabel}
                  </span>
                </div>
              </a>

              <div className="flex items-center gap-4 rounded-xl border border-[#1a1a1a] bg-[#050505] p-4">
                <MapPin className="h-5 w-5 shrink-0 text-[var(--accent)] theme-transition" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="block text-[11px] tracking-widest text-[#F5F2F2]/50 uppercase">
                    Location
                  </span>
                  <span className="block text-sm font-medium text-[#F5F2F2]">
                    {PROFILE.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="chamfer-card-sm border border-[var(--accent)]/50 bg-[#050505] p-6 text-center theme-transition">
              <Send
                className="mx-auto mb-3 h-6 w-6 text-[var(--accent)] theme-transition"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#F5F2F2]">
                Open to Internships, Research &amp; Data Collaborations
              </p>
            </div>
          </div>

          {/* Right: Validated Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 rounded-2xl border border-[#1a1a1a] bg-[#050505] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-xs font-medium tracking-wider text-[#F5F2F2]/75 uppercase"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[#1a1a1a] bg-[#050505] px-4 py-3 text-sm text-[#F5F2F2] placeholder-[#F5F2F2]/35 theme-transition focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-xs font-medium tracking-wider text-[#F5F2F2]/75 uppercase"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#1a1a1a] bg-[#050505] px-4 py-3 text-sm text-[#F5F2F2] placeholder-[#F5F2F2]/35 theme-transition focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-xs font-medium tracking-wider text-[#F5F2F2]/75 uppercase"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Project collaboration, research, or opportunity"
                  className="w-full rounded-xl border border-[#1a1a1a] bg-[#050505] px-4 py-3 text-sm text-[#F5F2F2] placeholder-[#F5F2F2]/35 theme-transition focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-xs font-medium tracking-wider text-[#F5F2F2]/75 uppercase"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell me about what you're building..."
                  className="w-full resize-none rounded-xl border border-[#1a1a1a] bg-[#050505] px-4 py-3 text-sm text-[#F5F2F2] placeholder-[#F5F2F2]/35 theme-transition focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {status.type !== "idle" && (
                <div
                  role="status"
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                    status.type === "success"
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[#F5F2F2]"
                      : "border-[var(--accent)]/60 bg-[#050505] text-[#F5F2F2]/90"
                  }`}
                >
                  {status.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-7 py-3 text-xs font-semibold tracking-[0.14em] text-[#F5F2F2] uppercase theme-transition hover:opacity-90 disabled:opacity-60 cursor-pointer"
                style={{ boxShadow: "0 0 24px -6px var(--accent-glow)" }}
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
