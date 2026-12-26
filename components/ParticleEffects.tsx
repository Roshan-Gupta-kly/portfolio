"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleEffectsProps {
  accentColor: string;
  accentBright: string;
  reducedMotion: boolean;
}

const ORBIT_COUNT = 64;
const AMBIENT_COUNT = 75;
const SPARK_COUNT = 26;

export function ParticleEffects({
  accentColor,
  accentBright,
  reducedMotion,
}: ParticleEffectsProps) {
  const orbitRef = useRef<THREE.Points>(null);
  const ambientRef = useRef<THREE.Points>(null);
  const sparkRef = useRef<THREE.Points>(null);

  const orbitMeta = useMemo(() => {
    const angles = new Float32Array(ORBIT_COUNT);
    const speeds = new Float32Array(ORBIT_COUNT);
    const radialOffsets = new Float32Array(ORBIT_COUNT);
    const zOffsets = new Float32Array(ORBIT_COUNT);
    for (let i = 0; i < ORBIT_COUNT; i++) {
      angles[i] = (i / ORBIT_COUNT) * Math.PI * 2 + Math.random() * 0.12;
      speeds[i] = 0.12 + Math.random() * 0.34;
      radialOffsets[i] = (Math.random() - 0.5) * 0.32;
      zOffsets[i] = (Math.random() - 0.5) * 0.25;
    }
    return { angles, speeds, radialOffsets, zOffsets };
  }, []);

  const sparkMeta = useMemo(() => {
    const phases = new Float32Array(SPARK_COUNT);
    const angles = new Float32Array(SPARK_COUNT);
    const heights = new Float32Array(SPARK_COUNT);
    const radii = new Float32Array(SPARK_COUNT);
    for (let i = 0; i < SPARK_COUNT; i++) {
      phases[i] = Math.random() * Math.PI * 2;
      angles[i] = Math.random() * Math.PI * 2;
      heights[i] = 0.05 + Math.random() * 2.4;
      radii[i] = 1.15 + Math.random() * 0.95;
    }
    return { phases, angles, heights, radii };
  }, []);

  const orbitGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(ORBIT_COUNT * 3);
    for (let i = 0; i < ORBIT_COUNT; i++) {
      const r = 2.38 + orbitMeta.radialOffsets[i];
      positions[i * 3] = Math.cos(orbitMeta.angles[i]) * r;
      positions[i * 3 + 1] = 1.84 + Math.sin(orbitMeta.angles[i]) * r;
      positions[i * 3 + 2] = -0.85 + orbitMeta.zOffsets[i];
    }
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, [orbitMeta]);

  const ambientGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(AMBIENT_COUNT * 3);
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.5 + Math.random() * 3.2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 4.2;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.72 - 0.5;
    }
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  const sparkGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(SPARK_COUNT * 3);
    for (let i = 0; i < SPARK_COUNT; i++) {
      const a = sparkMeta.angles[i];
      const r = sparkMeta.radii[i];
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = sparkMeta.heights[i];
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, [sparkMeta]);

  const orbitMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: accentBright,
        size: 0.042,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const ambientMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: accentColor,
        size: 0.024,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const sparkMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: "#ffffff",
        size: 0.058,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    orbitMaterial.color.set(accentBright);
    ambientMaterial.color.set(accentColor);
  }, [accentColor, accentBright, orbitMaterial, ambientMaterial]);

  useEffect(() => {
    return () => {
      orbitGeometry.dispose();
      ambientGeometry.dispose();
      sparkGeometry.dispose();
      orbitMaterial.dispose();
      ambientMaterial.dispose();
      sparkMaterial.dispose();
    };
  }, [
    orbitGeometry,
    ambientGeometry,
    sparkGeometry,
    orbitMaterial,
    ambientMaterial,
    sparkMaterial,
  ]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;

    // Orbiting ring indicators
    const orbitAttr = orbitGeometry.getAttribute("position") as THREE.BufferAttribute;
    const orbitArr = orbitAttr.array as Float32Array;
    for (let i = 0; i < ORBIT_COUNT; i++) {
      orbitMeta.angles[i] += delta * orbitMeta.speeds[i];
      const a = orbitMeta.angles[i];
      const r = 2.38 + orbitMeta.radialOffsets[i] + Math.sin(t * 1.4 + i) * 0.025;
      orbitArr[i * 3] = Math.cos(a) * r;
      orbitArr[i * 3 + 1] = 1.84 + Math.sin(a) * r;
      orbitArr[i * 3 + 2] = -0.85 + orbitMeta.zOffsets[i];
    }
    orbitAttr.needsUpdate = true;

    // Rising lab particles
    const ambAttr = ambientGeometry.getAttribute("position") as THREE.BufferAttribute;
    const ambArr = ambAttr.array as Float32Array;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      ambArr[i * 3 + 1] += delta * (0.09 + (i % 6) * 0.028);
      if (ambArr[i * 3 + 1] > 4.4) {
        ambArr[i * 3 + 1] = 0.04;
      }
    }
    ambAttr.needsUpdate = true;

    // Occasional spark drifts & pulse opacity
    const spkAttr = sparkGeometry.getAttribute("position") as THREE.BufferAttribute;
    const spkArr = spkAttr.array as Float32Array;
    for (let i = 0; i < SPARK_COUNT; i++) {
      sparkMeta.angles[i] += delta * (0.3 + (i % 3) * 0.14);
      sparkMeta.heights[i] += delta * (0.45 + (i % 4) * 0.18);
      if (sparkMeta.heights[i] > 3.1) {
        sparkMeta.heights[i] = 0.02;
        sparkMeta.radii[i] = 1.05 + ((i * 0.17) % 1.15);
      }
      const a = sparkMeta.angles[i];
      const r = sparkMeta.radii[i];
      spkArr[i * 3] = Math.cos(a) * r;
      spkArr[i * 3 + 1] = sparkMeta.heights[i];
      spkArr[i * 3 + 2] = Math.sin(a) * r;
    }
    spkAttr.needsUpdate = true;

    // Subtle periodic spark shimmer
    const pulse = Math.max(0, Math.sin(t * 2.2));
    sparkMaterial.opacity = 0.25 + Math.pow(pulse, 3) * 0.65;
  });

  return (
    <group>
      <points ref={orbitRef} geometry={orbitGeometry} material={orbitMaterial} />
      <points ref={ambientRef} geometry={ambientGeometry} material={ambientMaterial} />
      <points ref={sparkRef} geometry={sparkGeometry} material={sparkMaterial} />
    </group>
  );
}
