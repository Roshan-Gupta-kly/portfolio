"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface RotatingRingProps {
  accentColor: string;
  reducedMotion: boolean;
}

export function RotatingRing({ accentColor, reducedMotion }: RotatingRingProps) {
  const groupRef = useRef<THREE.Group>(null);
  const innerArcRef = useRef<THREE.Mesh>(null);
  const outerHaloRef = useRef<THREE.Mesh>(null);

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.92,
      }),
    []
  );

  const softHaloMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const arcSegmentMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#f5f2f2",
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const geometries = useMemo(() => {
    const mainTorus = new THREE.TorusGeometry(2.48, 0.016, 16, 128);
    const glowTorus = new THREE.TorusGeometry(2.48, 0.075, 16, 128);
    const secondaryTorus = new THREE.TorusGeometry(2.58, 0.008, 12, 128);
    const arcTop = new THREE.TorusGeometry(2.48, 0.028, 12, 48, Math.PI * 0.22);
    const arcLeft = new THREE.TorusGeometry(2.48, 0.024, 12, 32, Math.PI * 0.14);
    const arcRight = new THREE.TorusGeometry(2.48, 0.024, 12, 32, Math.PI * 0.14);
    return { mainTorus, glowTorus, secondaryTorus, arcTop, arcLeft, arcRight };
  }, []);

  useEffect(() => {
    ringMaterial.color.set(accentColor);
    softHaloMaterial.color.set(accentColor);
  }, [accentColor, ringMaterial, softHaloMaterial]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      ringMaterial.dispose();
      softHaloMaterial.dispose();
      arcSegmentMaterial.dispose();
    };
  }, [geometries, ringMaterial, softHaloMaterial, arcSegmentMaterial]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.z += delta * 0.14;
      groupRef.current.rotation.y = Math.sin(t * 0.25) * 0.08;
    }
    if (innerArcRef.current && !reducedMotion) {
      innerArcRef.current.rotation.z -= delta * 0.32;
    }
    if (outerHaloRef.current) {
      const pulse = reducedMotion ? 0.22 : 0.18 + Math.sin(t * 1.8) * 0.08;
      softHaloMaterial.opacity = pulse;
    }
  });

  return (
    <group position={[0, 2.08, -1.35]}>
      {/* Main ring */}
      <mesh geometry={geometries.mainTorus} material={ringMaterial} />

      {/* Pulsing additive glow halo */}
      <mesh
        ref={outerHaloRef}
        geometry={geometries.glowTorus}
        material={softHaloMaterial}
      />

      {/* Secondary fine outer ring */}
      <mesh
        geometry={geometries.secondaryTorus}
        material={ringMaterial}
        scale={[1, 1, 1]}
      />

      {/* Independently rotating bright arc segments */}
      <group ref={groupRef}>
        <mesh
          geometry={geometries.arcTop}
          material={arcSegmentMaterial}
          rotation={[0, 0, Math.PI * 0.39]}
        />
        <mesh
          geometry={geometries.arcLeft}
          material={arcSegmentMaterial}
          rotation={[0, 0, Math.PI * 0.96]}
        />
        <mesh
          geometry={geometries.arcRight}
          material={arcSegmentMaterial}
          rotation={[0, 0, -Math.PI * 0.08]}
        />
      </group>

      {/* Subtle counter-rotating highlight arc */}
      <mesh
        ref={innerArcRef}
        geometry={geometries.arcLeft}
        material={ringMaterial}
        scale={[1.015, 1.015, 1]}
        rotation={[0, 0, -Math.PI * 0.55]}
      />
    </group>
  );
}
