"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface BurstOptions {
  count?: number;
  speed?: number;
  shockwave?: boolean;
  shockwaveScale?: number;
  color?: "bright" | "white";
}

export interface AssemblyEffectsHandle {
  triggerBurst: (pos: [number, number, number], options?: BurstOptions) => void;
  reset: () => void;
}

interface AssemblyEffectsProps {
  accentBright: string;
}

const MAX_SPARKS = 260;
const MAX_WAVES = 10;

interface SparkParticle {
  active: boolean;
  age: number;
  life: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
}

interface ShockwaveState {
  active: boolean;
  age: number;
  life: number;
  maxScale: number;
  px: number;
  py: number;
  pz: number;
}

/**
 * Imperative 3D spark burst + expanding energy shockwave ring pool.
 * Zero React re-renders during animation — driven directly from GSAP lock-in callbacks.
 */
export const AssemblyEffects = forwardRef<AssemblyEffectsHandle, AssemblyEffectsProps>(
  function AssemblyEffects({ accentBright }, ref) {
    const sparkPointsRef = useRef<THREE.Points>(null);
    const waveRefs = useRef<(THREE.Mesh | null)[]>([]);
    const nextSparkIdx = useRef(0);
    const nextWaveIdx = useRef(0);

    const sparks = useMemo<SparkParticle[]>(
      () =>
        Array.from({ length: MAX_SPARKS }, () => ({
          active: false,
          age: 0,
          life: 0.5,
          px: 0,
          py: -100,
          pz: 0,
          vx: 0,
          vy: 0,
          vz: 0,
        })),
      []
    );

    const waves = useMemo<ShockwaveState[]>(
      () =>
        Array.from({ length: MAX_WAVES }, () => ({
          active: false,
          age: 0,
          life: 0.55,
          maxScale: 1.4,
          px: 0,
          py: -100,
          pz: 0,
        })),
      []
    );

    const sparkGeometry = useMemo(() => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(MAX_SPARKS * 3);
      const colors = new Float32Array(MAX_SPARKS * 3);
      for (let i = 0; i < MAX_SPARKS; i++) {
        positions[i * 3 + 1] = -100;
        colors[i * 3] = 1;
        colors[i * 3 + 1] = 1;
        colors[i * 3 + 2] = 1;
      }
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      return geo;
    }, []);

    const sparkTexture = useMemo(() => {
      const size = 64;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.28, "rgba(255,255,255,0.9)");
      grad.addColorStop(0.65, "rgba(255,255,255,0.25)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      return tex;
    }, []);

    const sparkMaterial = useMemo(
      () =>
        new THREE.PointsMaterial({
          map: sparkTexture,
          size: 0.11,
          transparent: true,
          opacity: 0.98,
          vertexColors: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        }),
      [sparkTexture]
    );

    const waveGeometry = useMemo(() => new THREE.RingGeometry(0.18, 0.24, 40), []);

    const waveMaterials = useMemo(
      () =>
        Array.from(
          { length: MAX_WAVES },
          () =>
            new THREE.MeshBasicMaterial({
              color: accentBright,
              transparent: true,
              opacity: 0,
              side: THREE.DoubleSide,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              toneMapped: false,
            })
        ),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      []
    );

    useEffect(() => {
      waveMaterials.forEach((m) => m.color.set(accentBright));
    }, [accentBright, waveMaterials]);

    useEffect(() => {
      return () => {
        sparkGeometry.dispose();
        sparkTexture.dispose();
        sparkMaterial.dispose();
        waveGeometry.dispose();
        waveMaterials.forEach((m) => m.dispose());
      };
    }, [sparkGeometry, sparkTexture, sparkMaterial, waveGeometry, waveMaterials]);

    useImperativeHandle(
      ref,
      () => ({
        triggerBurst(pos, options = {}) {
          const count = options.count ?? 22;
          const baseSpeed = options.speed ?? 2.8;
          const accent = new THREE.Color(accentBright);
          const hotWhite = new THREE.Color("#fff7e8");
          const colorAttr = sparkGeometry.getAttribute("color") as THREE.BufferAttribute;
          const posAttr = sparkGeometry.getAttribute("position") as THREE.BufferAttribute;

          for (let i = 0; i < count; i++) {
            const idx = nextSparkIdx.current % MAX_SPARKS;
            nextSparkIdx.current += 1;

            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const speed = baseSpeed * (0.45 + Math.random() * 0.95);

            const sp = sparks[idx];
            sp.active = true;
            sp.age = 0;
            sp.life = 0.28 + Math.random() * 0.38;
            sp.px = pos[0] + (Math.random() - 0.5) * 0.08;
            sp.py = pos[1] + (Math.random() - 0.5) * 0.08;
            sp.pz = pos[2] + (Math.random() - 0.5) * 0.08;
            sp.vx = Math.sin(phi) * Math.cos(theta) * speed;
            sp.vy = Math.abs(Math.cos(phi)) * speed * 0.72 + 0.35;
            sp.vz = Math.sin(phi) * Math.sin(theta) * speed;

            posAttr.setXYZ(idx, sp.px, sp.py, sp.pz);
            const useWhite = options.color === "white" ? i % 4 !== 0 : i % 3 === 0;
            const c = useWhite ? hotWhite : accent;
            colorAttr.setXYZ(idx, c.r, c.g, c.b);
          }

          posAttr.needsUpdate = true;
          colorAttr.needsUpdate = true;

          if (options.shockwave !== false) {
            const wIdx = nextWaveIdx.current % MAX_WAVES;
            nextWaveIdx.current += 1;
            const w = waves[wIdx];
            w.active = true;
            w.age = 0;
            w.life = 0.48;
            w.maxScale = options.shockwaveScale ?? 2.4;
            w.px = pos[0];
            w.py = pos[1];
            w.pz = pos[2] + 0.14;
          }
        },
        reset() {
          const posAttr = sparkGeometry.getAttribute("position") as THREE.BufferAttribute;
          for (let i = 0; i < MAX_SPARKS; i++) {
            sparks[i].active = false;
            sparks[i].py = -100;
            posAttr.setXYZ(i, 0, -100, 0);
          }
          posAttr.needsUpdate = true;
          for (let i = 0; i < MAX_WAVES; i++) {
            waves[i].active = false;
            const mesh = waveRefs.current[i];
            if (mesh) mesh.visible = false;
            waveMaterials[i].opacity = 0;
          }
        },
      }),
      [accentBright, sparkGeometry, sparks, waves, waveMaterials]
    );

    useFrame((_, rawDelta) => {
      const delta = Math.min(rawDelta, 0.05);
      const posAttr = sparkGeometry.getAttribute("position") as THREE.BufferAttribute;
      const colorAttr = sparkGeometry.getAttribute("color") as THREE.BufferAttribute;
      let anySparkDirty = false;

      for (let i = 0; i < MAX_SPARKS; i++) {
        const sp = sparks[i];
        if (!sp.active) continue;
        anySparkDirty = true;
        sp.age += delta;
        if (sp.age >= sp.life) {
          sp.active = false;
          posAttr.setXYZ(i, 0, -100, 0);
          continue;
        }
        // Subtle gravity + air drag for realistic welding/locking sparks
        sp.vy -= 5.8 * delta;
        sp.vx *= 1 - 1.6 * delta;
        sp.vz *= 1 - 1.6 * delta;
        sp.px += sp.vx * delta;
        sp.py += sp.vy * delta;
        sp.pz += sp.vz * delta;
        posAttr.setXYZ(i, sp.px, sp.py, sp.pz);

        const fade = 1 - sp.age / sp.life;
        const r = colorAttr.getX(i);
        const g = colorAttr.getY(i);
        const b = colorAttr.getZ(i);
        colorAttr.setXYZ(i, r * (0.94 + fade * 0.06), g * (0.92 + fade * 0.08), b * (0.92 + fade * 0.08));
      }

      if (anySparkDirty) {
        posAttr.needsUpdate = true;
        colorAttr.needsUpdate = true;
      }

      for (let i = 0; i < MAX_WAVES; i++) {
        const w = waves[i];
        const mesh = waveRefs.current[i];
        if (!mesh) continue;
        if (!w.active) {
          mesh.visible = false;
          continue;
        }
        w.age += delta;
        if (w.age >= w.life) {
          w.active = false;
          mesh.visible = false;
          waveMaterials[i].opacity = 0;
          continue;
        }
        const p = w.age / w.life;
        const eased = 1 - Math.pow(1 - p, 3);
        const s = 0.3 + eased * w.maxScale;
        mesh.visible = true;
        mesh.position.set(w.px, w.py, w.pz);
        mesh.scale.set(s, s, 1);
        waveMaterials[i].opacity = (1 - p) * 0.72;
      }
    });

    return (
      <group>
        <points ref={sparkPointsRef} geometry={sparkGeometry} material={sparkMaterial} />
        {waves.map((_, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              waveRefs.current[idx] = el;
            }}
            geometry={waveGeometry}
            material={waveMaterials[idx]}
            visible={false}
          />
        ))}
      </group>
    );
  }
);
