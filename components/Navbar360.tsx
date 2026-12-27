"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";

// Compact circular HUD: half sits above the viewport, leaving generous clearance above the robot rings.
const WHEEL_SIZE = 340;
const WHEEL_RADIUS = WHEEL_SIZE / 2; // 170px
const LABEL_RADIUS = 128;
const TICK_OUTER_RADIUS = 162;
const ACTIVE_ARC_RADIUS = 148;

// Left-to-right weighted angles along the bottom semicircle (180° left -> 90° center -> 0° right)
const REST_ANGLES = [160, 136, 112, 85, 51, 22];

function round2(n: number): string {
  return (Math.round(n * 100) / 100).toFixed(2);
}

function polar(cx: number, cy: number, radius: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Number(round2(cx + Math.cos(rad) * radius)),
    y: Number(round2(cy + Math.sin(rad) * radius)),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number
) {
  const start = polar(cx, cy, radius, endDeg);
  const end = polar(cx, cy, radius, startDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function getArcRotation(deg: number): number {
  const a = ((deg % 360) + 360) % 360;
  const base = a - 90;
  return a > 180 ? base + 180 : base;
}

export function Navbar360() {
  const wheelRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastDragAngleRef = useRef<number | null>(null);
  const baseRotationRef = useRef<number>(0);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeId, setActiveId] = useState<string>("home");
  const [isPointerInside, setIsPointerInside] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [currentRotDeg, setCurrentRotDeg] = useState(0);

  const rawRotation = useMotionValue(0);
  const springRotation = useSpring(rawRotation, {
    stiffness: 150,
    damping: 22,
    mass: 0.7,
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const unsubscribe = springRotation.on("change", (latest) => {
      setCurrentRotDeg(latest);
    });
    return () => unsubscribe();
  }, [springRotation]);

  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const viewportHeight = window.innerHeight;

      // Top of page -> Home
      if (scrollY < 80) {
        setActiveId(NAV_ITEMS[0].id);
        return;
      }

      // Near bottom of page -> Contact (handles shorter final sections reliably)
      if (scrollY + viewportHeight >= docHeight - 60) {
        setActiveId(NAV_ITEMS[NAV_ITEMS.length - 1].id);
        return;
      }

      // Focal reading line (~38% down from top of viewport)
      const anchorY = viewportHeight * 0.38;
      let current = NAV_ITEMS[0].id;

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          current = item.id;
        }
      }

      setActiveId(current);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  const getPointerAngle = useCallback((clientX: number, clientY: number) => {
    if (!wheelRef.current) return 0;
    const rect = wheelRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.button !== 0) return;
      isDraggingRef.current = true;
      dragMovedRef.current = false;
      lastDragAngleRef.current = getPointerAngle(event.clientX, event.clientY);
      setIsDragging(true);
    },
    [getPointerAngle, reducedMotion]
  );

  useEffect(() => {
    const handleWindowMove = (event: PointerEvent) => {
      if (!isDraggingRef.current || reducedMotion) return;
      const angle = getPointerAngle(event.clientX, event.clientY);
      if (lastDragAngleRef.current === null) {
        lastDragAngleRef.current = angle;
        return;
      }
      let delta = angle - lastDragAngleRef.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      lastDragAngleRef.current = angle;

      if (Math.abs(delta) > 0.35) {
        dragMovedRef.current = true;
      }
      const next = Math.max(-180, Math.min(180, baseRotationRef.current + delta));
      baseRotationRef.current = next;
      rawRotation.set(next);
    };

    const handleWindowUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      lastDragAngleRef.current = null;
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handleWindowMove);
    window.addEventListener("pointerup", handleWindowUp);
    window.addEventListener("pointercancel", handleWindowUp);
    return () => {
      window.removeEventListener("pointermove", handleWindowMove);
      window.removeEventListener("pointerup", handleWindowUp);
      window.removeEventListener("pointercancel", handleWindowUp);
    };
  }, [getPointerAngle, rawRotation, reducedMotion]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (isDraggingRef.current || !wheelRef.current || reducedMotion) return;
      const rect = wheelRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const normX = Math.max(-1, Math.min(1, (event.clientX - cx) / WHEEL_RADIUS));
      rawRotation.set(baseRotationRef.current - normX * 8);
    },
    [rawRotation, reducedMotion]
  );

  const handlePointerEnter = useCallback(() => {
    setIsPointerInside(true);
  }, []);

  const handlePointerLeave = useCallback(() => {
    setIsPointerInside(false);
    setHoveredIdx(null);
    if (!isDraggingRef.current) {
      rawRotation.set(baseRotationRef.current);
    }
  }, [rawRotation]);

  const scrollToSection = useCallback(
    (id: string) => {
      if (dragMovedRef.current) {
        dragMovedRef.current = false;
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveId(id);
        setMobileOpen(false);
        const idx = NAV_ITEMS.findIndex((item) => item.id === id);
        if (idx >= 0) {
          const offsetToCenter = 90 - REST_ANGLES[idx];
          const subtleTarget = offsetToCenter * 0.14;
          baseRotationRef.current = subtleTarget;
          rawRotation.set(subtleTarget);
        }
      }
    },
    [rawRotation]
  );

  const activeIdx = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeId)
  );

  const ticks = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => {
      const deg = i * 6;
      const isMajor = deg % 30 === 0;
      const isMid = deg % 18 === 0 && !isMajor;
      const innerR = isMajor
        ? TICK_OUTER_RADIUS - 9
        : isMid
          ? TICK_OUTER_RADIUS - 6
          : TICK_OUTER_RADIUS - 3;
      const p1 = polar(WHEEL_RADIUS, WHEEL_RADIUS, innerR, deg);
      const p2 = polar(WHEEL_RADIUS, WHEEL_RADIUS, TICK_OUTER_RADIUS, deg);
      return { deg, isMajor, isMid, p1, p2 };
    });
  }, []);

  const activeArcPath = useMemo(() => {
    const center = REST_ANGLES[activeIdx];
    const span = NAV_ITEMS[activeIdx].label.length > 7 ? 13 : 9;
    return describeArc(WHEEL_RADIUS, WHEEL_RADIUS, ACTIVE_ARC_RADIUS, center - span, center + span);
  }, [activeIdx]);

  return (
    <>
      {/* Compact Desktop & Tablet Circular Top-Edge HUD Wheel (~50% hidden above viewport) */}
      <nav
        aria-label="Primary circular navigation"
        className="pointer-events-none fixed top-0 left-1/2 z-40 hidden -translate-x-1/2 md:block"
      >
        <div
          ref={wheelRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          className={`pointer-events-auto relative rounded-full select-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{
            width: `${WHEEL_SIZE}px`,
            height: `${WHEEL_SIZE}px`,
            marginTop: `${-WHEEL_RADIUS + 2}px`,
            touchAction: "none",
          }}
        >
          {/* Ambient radial glow beneath the dial */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full theme-transition"
            style={{
              background: isPointerInside
                ? "radial-gradient(circle at 50% 50%, var(--accent-soft) 0%, transparent 72%)"
                : "radial-gradient(circle at 50% 50%, var(--accent-soft) 0%, transparent 64%)",
              boxShadow: isPointerInside
                ? "0 0 56px -14px var(--accent-glow), inset 0 0 34px -16px var(--accent-glow)"
                : "0 0 34px -16px var(--accent-glow)",
            }}
          />

          {/* Fixed outer precision reticle ring */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle
              cx={WHEEL_RADIUS}
              cy={WHEEL_RADIUS}
              r={WHEEL_RADIUS - 2}
              fill="none"
              stroke="var(--accent)"
              strokeOpacity="0.34"
              strokeWidth="1"
            />
            <polygon
              points={`${WHEEL_RADIUS - 3.5},${WHEEL_SIZE - 1} ${WHEEL_RADIUS + 3.5},${WHEEL_SIZE - 1} ${WHEEL_RADIUS},${WHEEL_SIZE - 7}`}
              fill="var(--accent-bright)"
              style={{ filter: "drop-shadow(0 0 5px var(--accent-glow))" }}
            />
            <path
              d={describeArc(WHEEL_RADIUS, WHEEL_RADIUS, WHEEL_RADIUS - 2, 18, 46)}
              fill="none"
              stroke="var(--accent-bright)"
              strokeOpacity="0.72"
              strokeWidth="1.4"
            />
            <path
              d={describeArc(WHEEL_RADIUS, WHEEL_RADIUS, WHEEL_RADIUS - 2, 134, 162)}
              fill="none"
              stroke="var(--accent-bright)"
              strokeOpacity="0.72"
              strokeWidth="1.4"
            />
          </svg>

          {/* Rotating HUD dial assembly */}
          <motion.div
            className="relative h-full w-full rounded-full border border-[var(--accent)]/40 bg-[#03060a]/80 backdrop-blur-xl theme-transition"
            style={{
              rotate: reducedMotion ? 0 : springRotation,
              boxShadow: "inset 0 0 40px -20px var(--accent-glow)",
            }}
          >
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <circle
                cx={WHEEL_RADIUS}
                cy={WHEEL_RADIUS}
                r={ACTIVE_ARC_RADIUS}
                fill="none"
                stroke="var(--accent)"
                strokeOpacity="0.24"
                strokeWidth="1"
              />
              <circle
                cx={WHEEL_RADIUS}
                cy={WHEEL_RADIUS}
                r={104}
                fill="none"
                stroke="var(--accent)"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="3 6"
              />
              <circle
                cx={WHEEL_RADIUS}
                cy={WHEEL_RADIUS}
                r={86}
                fill="none"
                stroke="#F5F2EE"
                strokeOpacity="0.08"
                strokeWidth="1"
              />
              <circle
                cx={WHEEL_RADIUS}
                cy={WHEEL_RADIUS}
                r={60}
                fill="none"
                stroke="var(--accent)"
                strokeOpacity="0.16"
                strokeWidth="1"
              />

              <path
                d={activeArcPath}
                fill="none"
                stroke="var(--accent-bright)"
                strokeWidth="2.2"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 6px var(--accent-bright))" }}
              />

              {ticks.map(({ deg, isMajor, isMid, p1, p2 }) => (
                <line
                  key={deg}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isMajor ? "var(--accent-bright)" : isMid ? "var(--accent)" : "#F5F2EE"}
                  strokeOpacity={isMajor ? 0.85 : isMid ? 0.45 : 0.2}
                  strokeWidth={isMajor ? 1.4 : 0.9}
                />
              ))}

              {REST_ANGLES.map((baseDeg, i) => {
                const isActive = activeId === NAV_ITEMS[i].id;
                const isHover = hoveredIdx === i;
                const p = polar(WHEEL_RADIUS, WHEEL_RADIUS, ACTIVE_ARC_RADIUS, baseDeg);
                return (
                  <g key={NAV_ITEMS[i].id}>
                    {isActive && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={4.5}
                        fill="var(--accent)"
                        fillOpacity="0.34"
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive || isHover ? 2.2 : 1.5}
                      fill={isActive || isHover ? "var(--accent-bright)" : "#F5F2EE"}
                      fillOpacity={isActive || isHover ? 1 : 0.38}
                    />
                  </g>
                );
              })}
            </svg>

            {NAV_ITEMS.map((item, idx) => {
              const baseDeg = REST_ANGLES[idx];
              const p = polar(WHEEL_RADIUS, WHEEL_RADIUS, LABEL_RADIUS, baseDeg);
              const isClosest = hoveredIdx === idx;
              const isActive = activeId === item.id;

              const worldDeg = ((baseDeg + currentRotDeg) % 360 + 360) % 360;
              const isUpsideDown = worldDeg > 180 && worldDeg < 360;
              const labelRotate = getArcRotation(baseDeg) + (isUpsideDown ? 180 : 0);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  onPointerEnter={() => setHoveredIdx(idx)}
                  onPointerLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className={`absolute flex flex-col items-center justify-center rounded-full px-1 py-0.5 text-[8.25px] font-semibold tracking-[0.09em] uppercase whitespace-nowrap theme-transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)] ${
                    isActive
                      ? "text-[#F5F2EE]"
                      : isClosest
                        ? "text-[#F5F2EE]"
                        : "text-[#F5F2EE]/62 hover:text-[#F5F2EE]"
                  }`}
                  style={{
                    left: `${round2(p.x)}px`,
                    top: `${round2(p.y)}px`,
                    transform: `translate(-50%, -50%) rotate(${round2(labelRotate)}deg)`,
                    textShadow: isActive
                      ? "0 0 12px var(--accent-bright), 0 0 24px var(--accent-glow)"
                      : isClosest
                        ? "0 0 8px var(--accent-glow)"
                        : "none",
                  }}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span>{item.label}</span>
                  <span
                    className="mt-0.5 h-[1.5px] w-2.5 rounded-full theme-transition"
                    style={{
                      backgroundColor: isActive
                        ? "var(--accent-bright)"
                        : isClosest
                          ? "var(--accent)"
                          : "transparent",
                      boxShadow: isActive ? "0 0 8px var(--accent-bright)" : "none",
                    }}
                  />
                </button>
              );
            })}
          </motion.div>
        </div>
      </nav>

      {/* Subtle brand monogram at top-left */}
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection("home");
        }}
        className="fixed top-4 left-4 z-50 hidden items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[#03060a]/75 px-3.5 py-2 backdrop-blur-xl theme-transition hover:border-[var(--accent)]/60 md:flex sm:top-5 sm:left-6"
        aria-label="Roshan Gupta Home"
      >
        <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold tracking-[0.14em] text-[#F5F2EE]">
          R<span style={{ color: "var(--accent-bright)" }} className="theme-transition">G</span>
        </span>
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-[var(--accent-bright)] theme-transition"
          style={{ boxShadow: "0 0 8px var(--accent-bright)" }}
        />
      </a>

      {/* Mobile Compact Circular Navigation Menu */}
      <div className="fixed top-4 left-4 z-50 md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent)]/65 bg-[#03060a]/90 text-[#F5F2EE] backdrop-blur-xl theme-transition cursor-pointer"
          style={{ boxShadow: "0 0 22px -4px var(--accent-glow)" }}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-3 w-56 rounded-2xl border border-[var(--accent)]/25 bg-[#03060a]/95 p-3 backdrop-blur-2xl"
              style={{ boxShadow: "0 0 36px -8px var(--accent-glow)" }}
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium tracking-[0.16em] uppercase theme-transition cursor-pointer ${
                        isActive
                          ? "border border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[#F5F2EE]"
                          : "border border-transparent text-[#F5F2EE]/70 hover:text-[#F5F2EE]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[var(--accent-bright)]"
                          style={{ boxShadow: "0 0 8px var(--accent-bright)" }}
                        />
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
