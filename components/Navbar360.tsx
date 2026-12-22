"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";

const WHEEL_SIZE = 560;
const WHEEL_RADIUS = WHEEL_SIZE / 2;
const LABEL_RADIUS = 242;
const REST_ANGLES = [50, 65, 81, 98, 114, 130]; // Evenly spaced inside visible top-edge arc with zero clipping

function round2(n: number): string {
  return (Math.round(n * 100) / 100).toFixed(2);
}

export function Navbar360() {
  const wheelRef = useRef<HTMLDivElement>(null);
  const lastAngleRef = useRef<number | null>(null);
  const accumulatedRotationRef = useRef<number>(0);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeId, setActiveId] = useState<string>("home");
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const rawRotation = useMotionValue(0);
  const springRotation = useSpring(rawRotation, {
    stiffness: 110,
    damping: 20,
    mass: 0.8,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Track active section while scrolling
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: 0.05 }
    );

    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!wheelRef.current || reducedMotion) return;

      const rect = wheelRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;

      const cursorAngle = (Math.atan2(dy, dx) * 180) / Math.PI;

      // Initialize reference angle smoothly on entry
      if (lastAngleRef.current === null) {
        lastAngleRef.current = cursorAngle;
        return;
      }

      // Unwrap delta across ±180° boundary
      let delta = cursorAngle - lastAngleRef.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      lastAngleRef.current = cursorAngle;

      // Clamp total wheel swing gently so navigation stays controllable yet dynamic (up to ±180° = 360° range)
      const next = Math.max(-180, Math.min(180, accumulatedRotationRef.current + delta * 0.45));
      accumulatedRotationRef.current = next;
      rawRotation.set(next);

      // Highlight the nav item whose rotated angle is closest to the cursor angle
      let closestIndex = 0;
      let smallestDiff = Infinity;
      REST_ANGLES.forEach((baseDeg, i) => {
        const currentDeg = baseDeg + next;
        let diff = Math.abs((((cursorAngle - currentDeg) % 360) + 540) % 360 - 180);
        if (diff < smallestDiff) {
          smallestDiff = diff;
          closestIndex = i;
        }
      });
      setHoveredIdx(closestIndex);
    },
    [rawRotation, reducedMotion]
  );

  const handlePointerEnter = useCallback(() => {
    setIsPointerInside(true);
    lastAngleRef.current = null;
  }, []);

  const handlePointerLeave = useCallback(() => {
    setIsPointerInside(false);
    setHoveredIdx(null);
    lastAngleRef.current = null;
    accumulatedRotationRef.current = 0;
    rawRotation.set(0);
  }, [rawRotation]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
      setMobileOpen(false);
    }
  }, []);

  const tickMarks = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <>
      {/* Desktop 360° Top-Edge Hidden Circular Wheel */}
      <nav
        aria-label="Primary circular navigation"
        className="pointer-events-none fixed top-0 left-1/2 z-40 hidden -translate-x-1/2 md:block"
      >
        <div
          ref={wheelRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="pointer-events-auto relative rounded-full select-none"
          style={{
            width: `${WHEEL_SIZE}px`,
            height: `${WHEEL_SIZE}px`,
            marginTop: `${-WHEEL_SIZE + 125}px`,
          }}
        >
          {/* Subtle radial glow behind wheel */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full theme-transition"
            style={{
              background: isPointerInside
                ? "radial-gradient(circle at 50% 60%, var(--accent-soft) 0%, transparent 72%)"
                : "radial-gradient(circle at 50% 60%, rgba(179,19,58,0.06) 0%, transparent 65%)",
              boxShadow: isPointerInside
                ? "0 0 60px -10px var(--accent-glow), inset 0 0 36px -14px var(--accent-glow)"
                : "0 0 30px -12px var(--accent-glow)",
            }}
          />

          {/* Rotating wheel assembly */}
          <motion.div
            className="relative h-full w-full rounded-full border border-[var(--accent)]/60 bg-[#050505]/70 backdrop-blur-md theme-transition"
            style={{
              rotate: reducedMotion ? 0 : springRotation,
            }}
          >
            {/* Inner subtle ring */}
            <div className="pointer-events-none absolute inset-10 rounded-full border border-[#1a1a1a]" />
            <div className="pointer-events-none absolute inset-24 rounded-full border border-[var(--accent)]/15 theme-transition" />

            {/* Neon circumference tick markers */}
            {tickMarks.map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const isMajor = deg % 30 === 0;
              const x = round2(WHEEL_RADIUS + Math.cos(rad) * (WHEEL_RADIUS - 8));
              const y = round2(WHEEL_RADIUS + Math.sin(rad) * (WHEEL_RADIUS - 8));
              return (
                <span
                  key={deg}
                  aria-hidden="true"
                  className="pointer-events-none absolute block rounded-full theme-transition"
                  style={{
                    left: `${x}px`,
                    top: `${y}px`,
                    width: isMajor ? "10px" : "4px",
                    height: isMajor ? "2px" : "1.5px",
                    backgroundColor: isMajor ? "var(--accent)" : "rgba(245,242,242,0.28)",
                    transform: `translate(-50%, -50%) rotate(${deg}deg)`,
                    boxShadow: isMajor ? "0 0 8px var(--accent-glow)" : "none",
                  }}
                />
              );
            })}

            {/* 6 Circular Nav Items */}
            {NAV_ITEMS.map((item, idx) => {
              const baseDeg = REST_ANGLES[idx];
              const rad = (baseDeg * Math.PI) / 180;
              const x = round2(WHEEL_RADIUS + Math.cos(rad) * LABEL_RADIUS);
              const y = round2(WHEEL_RADIUS + Math.sin(rad) * LABEL_RADIUS);
              const isClosest = hoveredIdx === idx;
              const isActive = activeId === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-medium tracking-[0.11em] uppercase whitespace-nowrap theme-transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                    isClosest || isActive
                      ? "text-[#F5F2F2]"
                      : "text-[#F5F2F2]/65 hover:text-[#F5F2F2]"
                  }`}
                  style={{
                    left: `${x}px`,
                    top: `${y}px`,
                    transform: `translate(-50%, -50%) rotate(${baseDeg - 90}deg)`,
                    textShadow:
                      isClosest || isActive ? "0 0 12px var(--accent-glow)" : "none",
                  }}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span>{item.label}</span>
                  <span
                    className="h-1 w-1 rounded-full theme-transition"
                    style={{
                      backgroundColor:
                        isClosest || isActive ? "var(--accent)" : "transparent",
                      boxShadow:
                        isClosest || isActive ? "0 0 8px var(--accent)" : "none",
                    }}
                  />
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Subtle hint label directly at top-center edge */}
        <div className="pointer-events-none mt-1 flex justify-center">
          <span className="h-[2px] w-10 rounded-full bg-[var(--accent)]/70 theme-transition" />
        </div>
      </nav>

      {/* Mobile Compact Circular Navigation Menu */}
      <div className="fixed top-5 left-5 z-50 md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent)] bg-[#050505]/90 text-[#F5F2F2] backdrop-blur-md theme-transition cursor-pointer"
          style={{ boxShadow: "0 0 20px -4px var(--accent-glow)" }}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-3 w-52 rounded-2xl border border-[#1a1a1a] bg-[#050505]/95 p-3 backdrop-blur-xl"
              style={{ boxShadow: "0 0 32px -8px var(--accent-glow)" }}
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium tracking-[0.14em] uppercase theme-transition cursor-pointer ${
                        isActive
                          ? "bg-[var(--accent-soft)] text-[#F5F2F2] border border-[var(--accent)]/60"
                          : "border border-transparent text-[#F5F2F2]/70 hover:text-[#F5F2F2]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
