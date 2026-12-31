"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface AssemblySyncState {
  ringEnergy: number;
  ringSpinBoost: number;
  ringScale: number;
  beamEnergy: number;
  reactorPower: number;
  cameraShake: number;
}

interface RotatingRingProps {
  accentColor: string;
  accentBright: string;
  reducedMotion: boolean;
  syncRef?: React.MutableRefObject<AssemblySyncState>;
}

function createHudRingTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Outer fine arc segments
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 2;
  const segments = [
    [0.05, 0.28],
    [0.36, 0.62],
    [0.72, 0.92],
    [1.08, 1.38],
    [1.52, 1.72],
    [1.82, 1.98],
  ];
  segments.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 466, a * Math.PI, b * Math.PI);
    ctx.stroke();
  });

  // Thicker glowing gauge blocks
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 7;
  [
    [0.14, 0.22],
    [0.64, 0.72],
    [1.18, 1.27],
    [1.66, 1.74],
  ].forEach(([a, b]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 444, a * Math.PI, b * Math.PI);
    ctx.stroke();
  });

  // Radial graduation ticks
  for (let i = 0; i < 180; i++) {
    const angle = (i / 180) * Math.PI * 2;
    const isMajor = i % 15 === 0;
    const isMid = i % 5 === 0;
    const rOuter = 492;
    const rInner = isMajor ? 470 : isMid ? 478 : 485;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
    ctx.strokeStyle = isMajor
      ? "rgba(255,255,255,0.9)"
      : isMid
        ? "rgba(255,255,255,0.5)"
        : "rgba(255,255,255,0.22)";
    ctx.lineWidth = isMajor ? 2.2 : 1.2;
    ctx.stroke();
  }

  // Inner dashed reticle ring
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, 412, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Small cardinal marker ticks
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(angle) * 455, cy + Math.sin(angle) * 455, 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.anisotropy = 4;
  return texture;
}

export function RotatingRing({
  accentColor,
  accentBright,
  reducedMotion,
  syncRef,
}: RotatingRingProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const hudRingRef = useRef<THREE.Mesh>(null);
  const arcGroupRef = useRef<THREE.Group>(null);
  const counterArcRef = useRef<THREE.Group>(null);
  const gyroRef = useRef<THREE.Group>(null);
  const outerHaloRef = useRef<THREE.Mesh>(null);

  const hudTexture = useMemo(() => createHudRingTexture(), []);

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  const brightArcMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentBright,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const whiteArcMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#eaf6ff",
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const softHaloMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const hudPlaneMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: hudTexture,
        color: accentBright,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [hudTexture]
  );

  const geometries = useMemo(() => {
    const mainTorus = new THREE.TorusGeometry(2.38, 0.015, 16, 128);
    const innerTorus = new THREE.TorusGeometry(2.14, 0.007, 12, 128);
    const outerTorus = new THREE.TorusGeometry(2.68, 0.006, 12, 128);
    const glowTorus = new THREE.TorusGeometry(2.38, 0.095, 16, 128);
    const gyroTorus = new THREE.TorusGeometry(2.85, 0.006, 12, 128);
    const arcLong = new THREE.TorusGeometry(2.38, 0.026, 12, 56, Math.PI * 0.2);
    const arcMed = new THREE.TorusGeometry(2.38, 0.02, 12, 36, Math.PI * 0.12);
    const arcOuter = new THREE.TorusGeometry(2.68, 0.016, 12, 40, Math.PI * 0.18);
    const hudPlane = new THREE.PlaneGeometry(5.65, 5.65);
    const nodeGeo = new THREE.SphereGeometry(0.036, 12, 12);
    return {
      mainTorus,
      innerTorus,
      outerTorus,
      glowTorus,
      gyroTorus,
      arcLong,
      arcMed,
      arcOuter,
      hudPlane,
      nodeGeo,
    };
  }, []);

  useEffect(() => {
    ringMaterial.color.set(accentColor);
    brightArcMaterial.color.set(accentBright);
    softHaloMaterial.color.set(accentColor);
    hudPlaneMaterial.color.set(accentBright);
  }, [accentColor, accentBright, ringMaterial, brightArcMaterial, softHaloMaterial, hudPlaneMaterial]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      hudTexture.dispose();
      ringMaterial.dispose();
      brightArcMaterial.dispose();
      whiteArcMaterial.dispose();
      softHaloMaterial.dispose();
      hudPlaneMaterial.dispose();
    };
  }, [
    geometries,
    hudTexture,
    ringMaterial,
    brightArcMaterial,
    whiteArcMaterial,
    softHaloMaterial,
    hudPlaneMaterial,
  ]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const energy = syncRef ? syncRef.current.ringEnergy : 1;
    const spinBoost = syncRef ? syncRef.current.ringSpinBoost : 1;
    const scale = syncRef ? syncRef.current.ringScale : 1;

    if (rootGroupRef.current) {
      rootGroupRef.current.scale.setScalar(scale);
    }

    if (!reducedMotion) {
      if (hudRingRef.current) {
        hudRingRef.current.rotation.z -= delta * 0.08 * spinBoost;
      }
      if (arcGroupRef.current) {
        arcGroupRef.current.rotation.z += delta * 0.16 * spinBoost;
      }
      if (counterArcRef.current) {
        counterArcRef.current.rotation.z -= delta * 0.24 * spinBoost;
      }
      if (gyroRef.current) {
        gyroRef.current.rotation.z += delta * 0.1 * spinBoost;
      }
    }

    ringMaterial.opacity = 0.9 * energy;
    brightArcMaterial.opacity = 0.95 * energy;
    whiteArcMaterial.opacity = 0.85 * energy;
    hudPlaneMaterial.opacity = 0.38 * energy;

    if (outerHaloRef.current) {
      const baseHalo = reducedMotion ? 0.2 : 0.15 + Math.sin(t * 1.6) * 0.065;
      softHaloMaterial.opacity = baseHalo * energy;
    }
  });

  return (
    <group ref={rootGroupRef} position={[0, 1.84, -0.85]}>
      {/* Main hero ring */}
      <mesh geometry={geometries.mainTorus} material={ringMaterial} />

      {/* Inner precision hairline ring */}
      <mesh geometry={geometries.innerTorus} material={brightArcMaterial} />

      {/* Outer perimeter ring */}
      <mesh geometry={geometries.outerTorus} material={ringMaterial} />

      {/* Pulsing additive glow halo */}
      <mesh
        ref={outerHaloRef}
        geometry={geometries.glowTorus}
        material={softHaloMaterial}
      />

      {/* High-res procedural HUD reticle disc */}
      <mesh
        ref={hudRingRef}
        geometry={geometries.hudPlane}
        material={hudPlaneMaterial}
        position={[0, 0, -0.06]}
      />

      {/* Independently rotating bright arc segments */}
      <group ref={arcGroupRef}>
        <mesh
          geometry={geometries.arcLong}
          material={whiteArcMaterial}
          rotation={[0, 0, Math.PI * 0.4]}
        />
        <mesh
          geometry={geometries.arcMed}
          material={brightArcMaterial}
          rotation={[0, 0, Math.PI * 1.04]}
        />
        <mesh
          geometry={geometries.arcMed}
          material={brightArcMaterial}
          rotation={[0, 0, -Math.PI * 0.12]}
        />
        {/* Moving indicator beacon */}
        <mesh
          geometry={geometries.nodeGeo}
          material={whiteArcMaterial}
          position={[Math.cos(Math.PI * 0.5) * 2.38, Math.sin(Math.PI * 0.5) * 2.38, 0.02]}
        />
      </group>

      {/* Counter-rotating outer telemetry arcs */}
      <group ref={counterArcRef}>
        <mesh
          geometry={geometries.arcOuter}
          material={brightArcMaterial}
          rotation={[0, 0, Math.PI * 0.12]}
        />
        <mesh
          geometry={geometries.arcOuter}
          material={brightArcMaterial}
          rotation={[0, 0, Math.PI * 1.12]}
        />
        <mesh
          geometry={geometries.nodeGeo}
          material={brightArcMaterial}
          position={[Math.cos(Math.PI * 0.21) * 2.68, Math.sin(Math.PI * 0.21) * 2.68, 0.02]}
        />
        <mesh
          geometry={geometries.nodeGeo}
          material={brightArcMaterial}
          position={[Math.cos(Math.PI * 1.21) * 2.68, Math.sin(Math.PI * 1.21) * 2.68, 0.02]}
        />
      </group>

      {/* Subtle symmetrical outer halo ring (coplanar & dead-centered behind robot) */}
      <group ref={gyroRef}>
        <mesh geometry={geometries.gyroTorus} material={ringMaterial} />
        <mesh
          geometry={geometries.nodeGeo}
          material={whiteArcMaterial}
          position={[2.85, 0, 0]}
        />
        <mesh
          geometry={geometries.nodeGeo}
          material={brightArcMaterial}
          position={[-2.85, 0, 0]}
        />
      </group>
    </group>
  );
}
