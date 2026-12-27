"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { BarChart3, BrainCircuit, Database } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

const ABOUT_PILLARS = [
  { label: "Data Science & Analytics", Icon: BarChart3 },
  { label: "Data Engineering & Big Data", Icon: Database },
  { label: "Machine Learning & AI", Icon: BrainCircuit },
];

interface DataNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

function NeuralPipelineCanvas({
  accent,
  isLight,
}: {
  accent: string;
  isLight: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    const onMqChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
    };
    mq.addEventListener("change", onMqChange);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const nodeCount = 26;
    const nodes: DataNode[] = Array.from({ length: nodeCount }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.04 + (i % 5) * 0.015)) / 60,
      vy: ((i % 3 === 0 ? 1 : -1) * (0.03 + (i % 4) * 0.012)) / 60,
      r: 2 + (i % 3),
    }));

    let rafId = 0;
    let pointer = { x: -1, y: -1 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer = {
        x: (e.clientX - rect.left) / Math.max(1, rect.width),
        y: (e.clientY - rect.top) / Math.max(1, rect.height),
      };
    };
    const onPointerLeave = () => {
      pointer = { x: -1, y: -1 };
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      ctx.clearRect(0, 0, w, h);

      // Update positions
      if (!reduced) {
        nodes.forEach((n) => {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0.05 || n.x > 0.95) n.vx *= -1;
          if (n.y < 0.08 || n.y > 0.92) n.vy *= -1;
        });
      }

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.x * w;
        const ay = a.y * h;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const bx = b.x * w;
          const by = b.y * h;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 115) {
            const alpha = (1 - dist / 115) * 0.48;
            ctx.strokeStyle = accent;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
        if (pointer.x >= 0) {
          const px = pointer.x * w;
          const py = pointer.y * h;
          const pDist = Math.hypot(ax - px, ay - py);
          if (pDist < 130) {
            ctx.strokeStyle = isLight ? "#0b1220" : "#F5F2F2";
            ctx.globalAlpha = (1 - pDist / 130) * 0.5;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach((n, idx) => {
        const nx = n.x * w;
        const ny = n.y * h;
        ctx.globalAlpha = idx % 3 === 0 ? 0.95 : 0.7;
        ctx.fillStyle = idx % 3 === 0 ? accent : isLight ? "#0b1220" : "#F5F2F2";
        ctx.beginPath();
        ctx.arc(nx, ny, n.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      mq.removeEventListener("change", onMqChange);
    };
  }, [accent, isLight]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive data node and neural pipeline visualization"
      className="h-full w-full"
    />
  );
}

export function AboutSection() {
  const { tokens, surface, mounted } = useTheme();
  const isLight = mounted && surface === "light";

  return (
    <section
      id="about"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-24 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
      >
        {/* Heading */}
        <div className="mb-10 flex items-center gap-4">
          <span
            aria-hidden="true"
            className="h-[2px] w-10 bg-[var(--accent)] theme-transition"
            style={{ boxShadow: "0 0 12px var(--accent-glow)" }}
          />
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-[0.06em] uppercase sm:text-4xl">
            <span className="text-[#F5F2F2]">About </span>
            <span className="text-[var(--accent)] theme-transition">Me</span>
          </h2>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left column */}
          <div className="space-y-5 lg:col-span-7">
            <p className="text-base leading-relaxed text-[#F5F2F2]/85 sm:text-lg">
              I&apos;m a passionate Data Science and Data Engineering enthusiast with a
              strong foundation in mathematics, programming, statistics, and modern data
              technologies.
            </p>
            <p className="text-base leading-relaxed text-[#F5F2F2]/75 sm:text-lg">
              I enjoy working with data — from building reliable data pipelines to
              exploring datasets, developing machine learning models, and creating
              intelligent solutions that transform raw information into meaningful
              insights.
            </p>

            {/* 3 Icon-Topped Pillars */}
            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-[#1a1a1a] pt-8 sm:grid-cols-3 sm:gap-0">
              {ABOUT_PILLARS.map(({ label, Icon }, idx) => (
                <div
                  key={label}
                  className={`flex flex-col items-start gap-3 sm:items-center sm:px-5 sm:text-center ${
                    idx > 0 ? "sm:border-l sm:border-[var(--accent)]/50" : ""
                  } theme-transition`}
                >
                  <Icon
                    className="h-7 w-7 stroke-[1.6] text-[var(--accent)] theme-transition"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-[#F5F2F2]/90">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: Chamfered Neural Pipeline Card */}
          <div className="lg:col-span-5">
            <div
              className="chamfer-card relative h-[280px] w-full overflow-hidden border border-[var(--accent)]/60 bg-[#050505] p-[1px] theme-transition sm:h-[320px]"
              style={{
                boxShadow:
                  "0 0 38px -12px var(--accent-glow), inset 0 0 40px -20px var(--accent-glow)",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30 theme-transition"
                style={{
                  background:
                    "radial-gradient(circle at 80% 85%, var(--accent-glow) 0%, transparent 60%)",
                }}
              />
              <NeuralPipelineCanvas accent={tokens.accent} isLight={isLight} />
              <div className="pointer-events-none absolute bottom-6 left-6 right-6">
                <p className="font-[family-name:var(--font-space-grotesk)] text-xl font-semibold tracking-tight text-[#F5F2F2] sm:text-2xl">
                  Data Today.
                  <br />
                  Smarter{" "}
                  <span className="text-[var(--accent)] theme-transition">
                    Tomorrow.
                  </span>
                </p>
                <span
                  aria-hidden="true"
                  className="mt-3 block h-[2px] w-10 bg-[var(--accent)] theme-transition"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
