"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleEffectsProps {
  accentColor: string;
  reducedMotion: boolean;
}

const SPARK_COUNT = 72;
const AMBIENT_COUNT = 60;

export function ParticleEffects({ accentColor, reducedMotion }: ParticleEffectsProps) {
  const sparkPointsRef = useRef<THREE.Points>(null);
  const ambientPointsRef = useRef<THREE.Points>(null);

  const sparkMeta = useMemo(() => {
    const angles = new Float32Array(SPARK_COUNT);
    const speeds = new Float32Array(SPARK_COUNT);
    const radialOffsets = new Float32Array(SPARK_COUNT);
    const zOffsets = new Float32Array(SPARK_COUNT);
    for (let i = 0; i < SPARK_COUNT; i++) {
      angles[i] = (i / SPARK_COUNT) * Math.PI * 2 + Math.random() * 0.15;
      speeds[i] = 0.25 + Math.random() * 0.55;
      radialOffsets[i] = (Math.random() - 0.5) * 0.18;
      zOffsets[i] = (Math.random() - 0.5) * 0.22;
    }
    return { angles, speeds, radialOffsets, zOffsets };
  }, []);

  const sparkGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(SPARK_COUNT * 3);
    for (let i = 0; i < SPARK_COUNT; i++) {
      const r = 2.48 + sparkMeta.radialOffsets[i];
      positions[i * 3] = Math.cos(sparkMeta.angles[i]) * r;
      positions[i * 3 + 1] = 2.08 + Math.sin(sparkMeta.angles[i]) * r;
      positions[i * 3 + 2] = -1.35 + sparkMeta.zOffsets[i];
    }
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, [sparkMeta]);

  const ambientGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(AMBIENT_COUNT * 3);
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.7 + Math.random() * 3.4;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 4.4;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.65 - 0.6;
    }
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  const sparkMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: accentColor,
        size: 0.055,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const ambientMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: "#f5f2f2",
        size: 0.024,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    sparkMaterial.color.set(accentColor);
  }, [accentColor, sparkMaterial]);

  useEffect(() => {
    return () => {
      sparkGeometry.dispose();
      ambientGeometry.dispose();
      sparkMaterial.dispose();
      ambientMaterial.dispose();
    };
  }, [sparkGeometry, ambientGeometry, sparkMaterial, ambientMaterial]);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const posAttr = sparkGeometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < SPARK_COUNT; i++) {
      sparkMeta.angles[i] += delta * sparkMeta.speeds[i];
      const a = sparkMeta.angles[i];
      const r = 2.48 + sparkMeta.radialOffsets[i] + Math.sin(t * 2 + i) * 0.03;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 2.08 + Math.sin(a) * r;
      arr[i * 3 + 2] = -1.35 + sparkMeta.zOffsets[i];
    }
    posAttr.needsUpdate = true;

    const ambAttr = ambientGeometry.getAttribute("position") as THREE.BufferAttribute;
    const ambArr = ambAttr.array as Float32Array;
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      ambArr[i * 3 + 1] += delta * (0.08 + (i % 5) * 0.025);
      if (ambArr[i * 3 + 1] > 4.6) {
        ambArr[i * 3 + 1] = 0.05;
      }
    }
    ambAttr.needsUpdate = true;
  });

  return (
    <group>
      <points ref={sparkPointsRef} geometry={sparkGeometry} material={sparkMaterial} />
      <points ref={ambientPointsRef} geometry={ambientGeometry} material={ambientMaterial} />
    </group>
  );
}
