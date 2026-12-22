"use client";

import { useEffect, useState } from "react";

export interface MousePosition {
  x: number;
  y: number;
  normalizedX: number; // -1 to 1
  normalizedY: number; // -1 to 1
}

export function useMousePosition(): MousePosition {
  const [position, setPosition] = useState<MousePosition>({
    x: 0,
    y: 0,
    normalizedX: 0,
    normalizedY: 0,
  });

  useEffect(() => {
    let rafId = 0;
    let latestX = 0;
    let latestY = 0;

    const handleMove = (event: PointerEvent) => {
      latestX = event.clientX;
      latestY = event.clientY;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        setPosition({
          x: latestX,
          y: latestY,
          normalizedX: (latestX / w) * 2 - 1,
          normalizedY: -((latestY / h) * 2 - 1),
        });
        rafId = 0;
      });
    };

    const handleLeave = () => {
      setPosition((prev) => ({ ...prev, normalizedX: 0, normalizedY: 0 }));
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return position;
}
