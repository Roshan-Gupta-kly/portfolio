"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "@/hooks/useTheme";

/**
 * Interactive Floating AI Robot Companion.
 * - Hidden at the top of the page; fades & scales in smoothly after scrolling begins.
 * - Stays cleanly anchored in the lower-right corner (never zigzags over section text).
 * - Gently follows cursor activity with magnetic drift, expressive eye tracking, and 3D head tilt.
 * - Blinks naturally and blends smoothly into a curious idle scan when the cursor rests.
 */
export function FloatingCompanion() {
  const { tokens } = useTheme();
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  // Subtle magnetic cursor-follow offset wrapper
  const cursorDriftRef = useRef<HTMLDivElement>(null);
  // 3D head tilt wrapper
  const headTiltRef = useRef<HTMLDivElement>(null);
  const eyeLeftRef = useRef<SVGGElement>(null);
  const eyeRightRef = useRef<SVGGElement>(null);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Reveal smoothly after the visitor starts scrolling past the hero top
  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Occasional natural blinking personality
  useEffect(() => {
    if (reducedMotion) return;
    let timerId = 0;
    let blinkEndId = 0;

    const scheduleBlink = () => {
      const delay = 2800 + Math.random() * 3200;
      timerId = window.setTimeout(() => {
        setIsBlinking(true);
        blinkEndId = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 145);
      }, delay);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(timerId);
      window.clearTimeout(blinkEndId);
    };
  }, [reducedMotion]);

  // Smooth rAF cursor tracking (subtle positional follow + eyes + curious 3D head tilt)
  useEffect(() => {
    if (reducedMotion) return;

    const pointer = {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      lastMoved: 0,
      hasMoved: false,
    };

    const current = {
      driftX: 0,
      driftY: 0,
      eyeX: 0,
      eyeY: 0,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastMoved = performance.now();
      pointer.hasMoved = true;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;

    const animate = (now: number) => {
      const headEl = headTiltRef.current;
      const idleDuration = now - pointer.lastMoved;
      const isIdle = !pointer.hasMoved || idleDuration > 2400;

      let targetDriftX = 0;
      let targetDriftY = 0;
      let targetEyeX = 0;
      let targetEyeY = 0;
      let targetRotX = 0;
      let targetRotY = 0;
      let targetRotZ = 0;

      if (isIdle) {
        // Gentle curious idle scanning when visitor isn't moving the cursor
        const t = now * 0.001;
        targetDriftX = Math.sin(t * 0.5) * 4;
        targetDriftY = Math.cos(t * 0.65) * 3;
        targetEyeX = Math.sin(t * 0.85) * 3.0;
        targetEyeY = Math.sin(t * 0.55) * 1.4;
        targetRotY = Math.sin(t * 0.72) * 10;
        targetRotX = Math.cos(t * 0.48) * 4.5;
        targetRotZ = Math.sin(t * 0.6) * 3.2;
      } else if (headEl) {
        const rect = headEl.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = pointer.x - cx;
        const dy = pointer.y - cy;

        const normX = Math.max(-1, Math.min(1, dx / (window.innerWidth * 0.42)));
        const normY = Math.max(-1, Math.min(1, dy / (window.innerHeight * 0.42)));

        // Subtle magnetic drift toward cursor without intruding across page content
        targetDriftX = normX * 26;
        targetDriftY = normY * 22;

        // Direct eye tracking + observant head pitch/yaw/tilt
        targetEyeX = normX * 4.8;
        targetEyeY = normY * 3.4;
        targetRotY = normX * 22;
        targetRotX = -normY * 14;
        targetRotZ = normX * 6.5;
      }

      // Smooth exponential interpolation to prevent any jitter
      const ease = 0.075;
      current.driftX += (targetDriftX - current.driftX) * ease;
      current.driftY += (targetDriftY - current.driftY) * ease;
      current.eyeX += (targetEyeX - current.eyeX) * 0.095;
      current.eyeY += (targetEyeY - current.eyeY) * 0.095;
      current.rotX += (targetRotX - current.rotX) * 0.085;
      current.rotY += (targetRotY - current.rotY) * 0.085;
      current.rotZ += (targetRotZ - current.rotZ) * 0.085;

      if (cursorDriftRef.current) {
        cursorDriftRef.current.style.transform = `translate3d(${current.driftX.toFixed(
          2
        )}px, ${current.driftY.toFixed(2)}px, 0)`;
      }

      if (headTiltRef.current) {
        headTiltRef.current.style.transform = `perspective(520px) rotateX(${current.rotX.toFixed(
          2
        )}deg) rotateY(${current.rotY.toFixed(2)}deg) rotateZ(${current.rotZ.toFixed(2)}deg)`;
      }

      if (eyeLeftRef.current) {
        eyeLeftRef.current.setAttribute(
          "transform",
          `translate(${current.eyeX.toFixed(2)}, ${current.eyeY.toFixed(2)})`
        );
      }
      if (eyeRightRef.current) {
        eyeRightRef.current.setAttribute(
          "transform",
          `translate(${current.eyeX.toFixed(2)}, ${current.eyeY.toFixed(2)})`
        );
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [reducedMotion]);

  const eyeGlow = tokens.accentBright;
  const eyeCore = tokens.id === "wine" ? "#ffccd8" : "#e8f9ff";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-5 bottom-20 z-40 sm:right-8 sm:bottom-24 lg:right-10 lg:bottom-24"
    >
      {/* Subtle magnetic cursor-follow wrapper */}
      <div
        ref={cursorDriftRef}
        className="h-[64px] w-[64px] sm:h-[74px] sm:w-[74px] lg:h-[84px] lg:w-[84px] will-change-transform"
      >
        {/* Framer Motion owns fade-in/scale-up reveal + gentle idle float */}
        <motion.div
          initial={false}
          animate={{
            opacity: visible ? 1 : 0,
            scale: visible ? 1 : 0.42,
            y: reducedMotion || !visible ? 0 : [0, -7, 0],
          }}
          transition={{
            opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
            y: {
              duration: 3.6,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
          className="relative h-full w-full"
        >
          {/* Soft ambient theme halo beneath floating head */}
          <div
            className="pointer-events-none absolute -inset-3 rounded-full opacity-40 blur-xl theme-transition"
            style={{
              background:
                "radial-gradient(circle, var(--accent-glow) 0%, transparent 72%)",
            }}
          />

          {/* Cursor-tracking 3D tilt wrapper */}
          <div
            ref={headTiltRef}
            className="relative h-full w-full will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          >
            <svg
              viewBox="0 0 120 120"
              className="h-full w-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.62)]"
              fill="none"
            >
              <defs>
                {/* Brushed silver-pearl ceramic shell */}
                <linearGradient
                  id="comp-shell"
                  x1="20"
                  y1="12"
                  x2="100"
                  y2="108"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#f5f8fc" />
                  <stop offset="48%" stopColor="#d3dae6" />
                  <stop offset="100%" stopColor="#7a8698" />
                </linearGradient>

                {/* Dark mechanical visor cavity */}
                <linearGradient
                  id="comp-visor"
                  x1="30"
                  y1="36"
                  x2="90"
                  y2="82"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#090d14" />
                  <stop offset="55%" stopColor="#141b28" />
                  <stop offset="100%" stopColor="#05070c" />
                </linearGradient>

                {/* Gunmetal ear pods */}
                <linearGradient id="comp-metal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5a6577" />
                  <stop offset="100%" stopColor="#1c222d" />
                </linearGradient>

                {/* Eye glow filter */}
                <filter id="comp-eye-glow" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="2.8" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Visor clipping so pupils never spill outside the glass mask */}
                <clipPath id="comp-visor-clip">
                  <path d="M 26 52 Q 26 40 60 40 Q 94 40 94 52 L 90 69 Q 86 78 60 78 Q 34 78 30 69 Z" />
                </clipPath>
              </defs>

              {/* Subtle floating antenna fin */}
              <path
                d="M 60 18 L 60 9"
                stroke="#8e9bb0"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="7.5"
                r="2.6"
                fill={eyeGlow}
                filter="url(#comp-eye-glow)"
              />

              {/* Left & Right Ear Turbine Pods */}
              <rect
                x="8"
                y="47"
                width="12"
                height="24"
                rx="5"
                fill="url(#comp-metal)"
                stroke="#9aa7bc"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <line
                x1="12"
                y1="53"
                x2="12"
                y2="65"
                stroke={eyeGlow}
                strokeWidth="2"
                strokeLinecap="round"
                filter="url(#comp-eye-glow)"
              />

              <rect
                x="100"
                y="47"
                width="12"
                height="24"
                rx="5"
                fill="url(#comp-metal)"
                stroke="#9aa7bc"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <line
                x1="108"
                y1="53"
                x2="108"
                y2="65"
                stroke={eyeGlow}
                strokeWidth="2"
                strokeLinecap="round"
                filter="url(#comp-eye-glow)"
              />

              {/* Main Faceted Robotic Head Shell */}
              <path
                d="M 20 50 Q 20 20 60 18 Q 100 20 100 50 L 96 74 Q 90 96 60 102 Q 30 96 24 74 Z"
                fill="url(#comp-shell)"
                stroke="#ffffff"
                strokeOpacity="0.55"
                strokeWidth="1.2"
              />

              {/* Top cranial bevel ridge */}
              <path
                d="M 52 20 L 60 18 L 68 20 L 65 36 L 55 36 Z"
                fill="#b8c3d4"
                opacity="0.7"
              />

              {/* Dark Mechanical Visor Cavity */}
              <path
                d="M 26 52 Q 26 40 60 40 Q 94 40 94 52 L 90 69 Q 86 78 60 78 Q 34 78 30 69 Z"
                fill="url(#comp-visor)"
                stroke="#64748b"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />

              {/* Expressive Glowing LED Eyes (clipped inside visor, cursor-tracked!) */}
              <g clipPath="url(#comp-visor-clip)">
                <path
                  d="M 32 46 Q 60 43 88 46"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />

                {/* Left Eye */}
                <g ref={eyeLeftRef}>
                  <g transform="translate(45, 59)">
                    <g
                      style={{
                        transform: isBlinking ? "scaleY(0.12)" : "scaleY(1)",
                        transformOrigin: "0px 0px",
                        transition: "transform 95ms ease-in-out",
                      }}
                    >
                      <rect
                        x="-9.5"
                        y="-6.5"
                        width="19"
                        height="13"
                        rx="6.5"
                        fill={eyeGlow}
                        filter="url(#comp-eye-glow)"
                      />
                      <ellipse cx="0" cy="-0.8" rx="4.6" ry="3.2" fill={eyeCore} />
                    </g>
                  </g>
                </g>

                {/* Right Eye */}
                <g ref={eyeRightRef}>
                  <g transform="translate(75, 59)">
                    <g
                      style={{
                        transform: isBlinking ? "scaleY(0.12)" : "scaleY(1)",
                        transformOrigin: "0px 0px",
                        transition: "transform 95ms ease-in-out",
                      }}
                    >
                      <rect
                        x="-9.5"
                        y="-6.5"
                        width="19"
                        height="13"
                        rx="6.5"
                        fill={eyeGlow}
                        filter="url(#comp-eye-glow)"
                      />
                      <ellipse cx="0" cy="-0.8" rx="4.6" ry="3.2" fill={eyeCore} />
                    </g>
                  </g>
                </g>
              </g>

              {/* Sculpted chin seam & micro grille */}
              <path
                d="M 46 89 L 60 93 L 74 89"
                stroke="#334155"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <rect
                x="53"
                y="95"
                width="14"
                height="2.2"
                rx="1.1"
                fill={eyeGlow}
                opacity="0.85"
              />

              {/* Subtle specular glass glint across dome */}
              <path
                d="M 32 34 Q 44 24 60 23"
                stroke="rgba(255,255,255,0.68)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
