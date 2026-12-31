"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import gsap from "gsap";
import * as THREE from "three";
import { RotatingRing, type AssemblySyncState } from "@/components/RotatingRing";
import { ParticleEffects } from "@/components/ParticleEffects";
import { AssemblyEffects, type AssemblyEffectsHandle } from "@/components/AssemblyEffects";
import { assemblyAudio } from "@/lib/assemblyAudio";

interface RobotSceneProps {
  accentColor: string;
  accentBright: string;
  mouseX: number;
  mouseY: number;
  hasCustomModel: boolean;
  reducedMotion: boolean;
  replayKey?: number;
  onAssemblyPhase?: (phase: "assembling" | "ignition" | "complete") => void;
}

const DEFAULT_SYNC: AssemblySyncState = {
  ringEnergy: 0.22,
  ringSpinBoost: 0.45,
  ringScale: 1.06,
  beamEnergy: 0.14,
  reactorPower: 0,
  cameraShake: 0,
};

function createBrushedMetalBump(): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, width, height);

  for (let y = 0; y < height; y++) {
    const v = 114 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, width, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

function createPlatformHudTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  [485, 455, 415, 365, 290, 200, 120].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.28)";
    ctx.lineWidth = idx === 0 ? 3 : 1.5;
    ctx.stroke();
  });

  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 6;
  [
    [0.04, 0.2],
    [0.32, 0.44],
    [0.54, 0.7],
    [0.82, 0.96],
    [1.1, 1.24],
    [1.38, 1.54],
    [1.68, 1.88],
  ].forEach(([a, b]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 435, a * Math.PI, b * Math.PI);
    ctx.stroke();
  });

  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.arc(cx, cy, 330, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const isMajor = i % 10 === 0;
    const r1 = isMajor ? 380 : 395;
    const r2 = 410;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.strokeStyle = isMajor ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.35)";
    ctx.lineWidth = isMajor ? 2.4 : 1.2;
    ctx.stroke();
  }

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 128, cy + Math.sin(a) * 128);
    ctx.lineTo(cx + Math.cos(a) * 282, cy + Math.sin(a) * 282);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  texture.anisotropy = 4;
  return texture;
}

function CustomGLBRobot({
  accentColor,
  accentBright,
}: {
  accentColor: string;
  accentBright: string;
}) {
  const { scene } = useGLTF("/models/robot.glb");

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        if (obj.material.emissiveIntensity > 0.2) {
          obj.material.emissive.set(accentBright || accentColor);
        }
      }
    });
  }, [scene, accentColor, accentBright]);

  return <primitive object={scene} position={[0, 0, 0]} scale={1.15} />;
}

interface RealisticRobotProps {
  accentColor: string;
  accentBright: string;
  mouseX: number;
  mouseY: number;
  reducedMotion: boolean;
  replayKey: number;
  syncRef: React.MutableRefObject<AssemblySyncState>;
  effectsRef: React.RefObject<AssemblyEffectsHandle | null>;
  onAssemblyPhase?: (phase: "assembling" | "ignition" | "complete") => void;
}

function SculptedHumanoidRobot({
  accentColor,
  accentBright,
  mouseX,
  mouseY,
  reducedMotion,
  replayKey,
  syncRef,
  effectsRef,
  onAssemblyPhase,
}: RealisticRobotProps) {
  const assembledRef = useRef(false);

  // Structural core & main body assembly refs
  const robotRootRef = useRef<THREE.Group>(null);
  const upperTorsoRef = useRef<THREE.Group>(null);
  const torsoCoreRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const jawGuardRef = useRef<THREE.Group>(null);
  const earPodLRef = useRef<THREE.Group>(null);
  const earPodRRef = useRef<THREE.Group>(null);

  const armLRef = useRef<THREE.Group>(null);
  const armRRef = useRef<THREE.Group>(null);
  const handLRef = useRef<THREE.Group>(null);
  const handRRef = useRef<THREE.Group>(null);

  const legLRef = useRef<THREE.Group>(null);
  const legRRef = useRef<THREE.Group>(null);

  // Modular armor plate refs matching the reference exploded schematic
  const collarArmorRef = useRef<THREE.Group>(null);
  const chestPlateLRef = useRef<THREE.Group>(null);
  const chestPlateRRef = useRef<THREE.Group>(null);
  const chestReactorRef = useRef<THREE.Group>(null);
  const backPackRef = useRef<THREE.Group>(null);
  const pauldronLRef = useRef<THREE.Group>(null);
  const pauldronRRef = useRef<THREE.Group>(null);
  const bicepArmorLRef = useRef<THREE.Group>(null);
  const bicepArmorRRef = useRef<THREE.Group>(null);
  const forearmArmorLRef = useRef<THREE.Group>(null);
  const forearmArmorRRef = useRef<THREE.Group>(null);
  const abArmorRef = useRef<THREE.Group>(null);
  const pelvisArmorRef = useRef<THREE.Group>(null);
  const thighArmorLRef = useRef<THREE.Group>(null);
  const thighArmorRRef = useRef<THREE.Group>(null);
  const kneeGuardLRef = useRef<THREE.Group>(null);
  const kneeGuardRRef = useRef<THREE.Group>(null);
  const shinArmorLRef = useRef<THREE.Group>(null);
  const shinArmorRRef = useRef<THREE.Group>(null);
  const footToeLRef = useRef<THREE.Group>(null);
  const footToeRRef = useRef<THREE.Group>(null);

  const reactorLightRef = useRef<THREE.PointLight>(null);

  const brushedBump = useMemo(() => createBrushedMetalBump(), []);

  // Materials matching the reference: crisp satin-pearl ceramic white armor,
  // dark gunmetal endoskeleton, carbon inner frame, obsidian visor, theme LEDs.
  const materials = useMemo(() => {
    const ceramic = new THREE.MeshPhysicalMaterial({
      color: "#edf0f5",
      metalness: 0.14,
      roughness: 0.2,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.25,
    });

    const ceramicTrim = new THREE.MeshPhysicalMaterial({
      color: "#c8cfda",
      metalness: 0.42,
      roughness: 0.26,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      bumpMap: brushedBump,
      bumpScale: 0.004,
      envMapIntensity: 1.3,
    });

    const titanium = new THREE.MeshStandardMaterial({
      color: "#525b6a",
      metalness: 0.9,
      roughness: 0.26,
      bumpMap: brushedBump,
      bumpScale: 0.006,
      envMapIntensity: 1.4,
    });

    const darkJoint = new THREE.MeshStandardMaterial({
      color: "#151921",
      metalness: 0.86,
      roughness: 0.34,
      bumpMap: brushedBump,
      bumpScale: 0.008,
      envMapIntensity: 1.15,
    });

    const carbon = new THREE.MeshStandardMaterial({
      color: "#0b0e14",
      metalness: 0.5,
      roughness: 0.52,
      envMapIntensity: 0.85,
    });

    const visor = new THREE.MeshPhysicalMaterial({
      color: "#04060a",
      metalness: 0.95,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.65,
    });

    const led = new THREE.MeshStandardMaterial({
      color: accentBright,
      emissive: accentBright,
      emissiveIntensity: 0,
      roughness: 0.16,
      metalness: 0.1,
      toneMapped: false,
    });

    const ledSoft = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.1,
      toneMapped: false,
    });

    return { ceramic, ceramicTrim, titanium, darkJoint, carbon, visor, led, ledSoft };
  }, [brushedBump]);

  // Angular, faceted, beveled geometries sculpted closely from the reference sheet
  const geometries = useMemo(() => {
    const bevelStd = {
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.02,
      bevelSegments: 3,
    };

    // Sculpted angular helmet cranium
    const helmetShape = new THREE.Shape();
    helmetShape.moveTo(0, 0.25);
    helmetShape.quadraticCurveTo(0.14, 0.24, 0.165, 0.11);
    helmetShape.lineTo(0.15, -0.04);
    helmetShape.lineTo(0.105, -0.155);
    helmetShape.lineTo(0.032, -0.2);
    helmetShape.lineTo(-0.032, -0.2);
    helmetShape.lineTo(-0.105, -0.155);
    helmetShape.lineTo(-0.15, -0.04);
    helmetShape.lineTo(-0.165, 0.11);
    helmetShape.quadraticCurveTo(-0.14, 0.24, 0, 0.25);
    helmetShape.closePath();

    const helmetGeo = new THREE.ExtrudeGeometry(helmetShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.022,
      bevelSegments: 4,
    });
    helmetGeo.center();

    // Sculpted V-shaped faceplate visor recess
    const visorShape = new THREE.Shape();
    visorShape.moveTo(-0.125, 0.075);
    visorShape.lineTo(0, 0.015);
    visorShape.lineTo(0.125, 0.075);
    visorShape.lineTo(0.11, -0.035);
    visorShape.lineTo(0, -0.115);
    visorShape.lineTo(-0.11, -0.035);
    visorShape.closePath();
    const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.01,
      bevelSegments: 3,
    });
    visorGeo.center();

    // Winged Collar Cowl
    const collarShape = new THREE.Shape();
    collarShape.moveTo(-0.34, 0.06);
    collarShape.lineTo(-0.14, 0.02);
    collarShape.lineTo(0, -0.055);
    collarShape.lineTo(0.14, 0.02);
    collarShape.lineTo(0.34, 0.06);
    collarShape.lineTo(0.28, -0.065);
    collarShape.lineTo(0, -0.14);
    collarShape.lineTo(-0.28, -0.065);
    collarShape.closePath();
    const collarGeo = new THREE.ExtrudeGeometry(collarShape, {
      depth: 0.16,
      ...bevelStd,
    });
    collarGeo.center();

    // Left / Right Winged Pectoral Armor Plates (frame the central triangle reactor)
    const pecShape = new THREE.Shape();
    pecShape.moveTo(0.05, -0.16);
    pecShape.lineTo(0.29, -0.04);
    pecShape.lineTo(0.35, 0.14);
    pecShape.lineTo(0.18, 0.21);
    pecShape.lineTo(0.02, 0.08);
    pecShape.lineTo(0.1, -0.04);
    pecShape.closePath();
    const pecPlateGeo = new THREE.ExtrudeGeometry(pecShape, {
      depth: 0.095,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.018,
      bevelSegments: 4,
    });
    pecPlateGeo.center();

    // Inverted triangular / chevron arc reactor housing
    const triOuter = new THREE.Shape();
    triOuter.moveTo(-0.12, 0.095);
    triOuter.lineTo(0.12, 0.095);
    triOuter.lineTo(0, -0.125);
    triOuter.closePath();
    const triFrameGeo = new THREE.ExtrudeGeometry(triOuter, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.01,
      bevelSegments: 3,
    });
    triFrameGeo.center();

    const triCore = new THREE.Shape();
    triCore.moveTo(-0.072, 0.056);
    triCore.lineTo(0.072, 0.056);
    triCore.lineTo(0, -0.074);
    triCore.closePath();
    const triCoreGeo = new THREE.ExtrudeGeometry(triCore, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    triCoreGeo.center();

    // Broad angular Shoulder Pauldron
    const pauldronShape = new THREE.Shape();
    pauldronShape.moveTo(-0.06, 0.16);
    pauldronShape.lineTo(0.16, 0.12);
    pauldronShape.lineTo(0.24, -0.03);
    pauldronShape.lineTo(0.14, -0.15);
    pauldronShape.lineTo(-0.04, -0.08);
    pauldronShape.closePath();
    const pauldronGeo = new THREE.ExtrudeGeometry(pauldronShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.034,
      bevelSize: 0.024,
      bevelSegments: 4,
    });
    pauldronGeo.center();

    // Tapered angular Bicep Outer Plate
    const bicepShape = new THREE.Shape();
    bicepShape.moveTo(-0.062, 0.17);
    bicepShape.lineTo(0.075, 0.14);
    bicepShape.lineTo(0.058, -0.15);
    bicepShape.lineTo(-0.045, -0.18);
    bicepShape.closePath();
    const bicepGeo = new THREE.ExtrudeGeometry(bicepShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    bicepGeo.center();

    // Blade-like sculpted Forearm Gauntlet
    const forearmShape = new THREE.Shape();
    forearmShape.moveTo(-0.075, 0.22);
    forearmShape.lineTo(0.08, 0.17);
    forearmShape.lineTo(0.055, -0.2);
    forearmShape.lineTo(-0.045, -0.22);
    forearmShape.closePath();
    const forearmGeo = new THREE.ExtrudeGeometry(forearmShape, {
      depth: 0.115,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    forearmGeo.center();

    // V-chevron abdominal armor rib
    const abShape = new THREE.Shape();
    abShape.moveTo(-0.18, 0.028);
    abShape.lineTo(0, -0.026);
    abShape.lineTo(0.18, 0.028);
    abShape.lineTo(0.15, -0.02);
    abShape.lineTo(0, -0.068);
    abShape.lineTo(-0.15, -0.02);
    abShape.closePath();
    const abRibGeo = new THREE.ExtrudeGeometry(abShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.009,
      bevelSegments: 2,
    });
    abRibGeo.center();

    // Sculpted angular Thigh Plate (broad at hip, tapering toward knee)
    const thighShape = new THREE.Shape();
    thighShape.moveTo(-0.115, 0.29);
    thighShape.lineTo(0.06, 0.34);
    thighShape.lineTo(0.135, 0.24);
    thighShape.lineTo(0.095, -0.28);
    thighShape.lineTo(-0.035, -0.32);
    thighShape.lineTo(-0.105, -0.24);
    thighShape.closePath();
    const thighGeo = new THREE.ExtrudeGeometry(thighShape, {
      depth: 0.165,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.02,
      bevelSegments: 4,
    });
    thighGeo.center();

    // Sharp angular Knee Guard
    const kneeShape = new THREE.Shape();
    kneeShape.moveTo(-0.065, 0.095);
    kneeShape.lineTo(0, 0.125);
    kneeShape.lineTo(0.065, 0.095);
    kneeShape.lineTo(0.052, -0.08);
    kneeShape.lineTo(0, -0.115);
    kneeShape.lineTo(-0.052, -0.08);
    kneeShape.closePath();
    const kneeGeo = new THREE.ExtrudeGeometry(kneeShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
    kneeGeo.center();

    // Flared heroic Shin / Calf Greave (wide sculpted calf tapering tightly to ankle)
    const shinShape = new THREE.Shape();
    shinShape.moveTo(-0.095, 0.28);
    shinShape.lineTo(0, 0.34);
    shinShape.lineTo(0.12, 0.26);
    shinShape.lineTo(0.11, 0.08);
    shinShape.lineTo(0.062, -0.3);
    shinShape.lineTo(-0.058, -0.3);
    shinShape.lineTo(-0.085, 0.08);
    shinShape.closePath();
    const shinGeo = new THREE.ExtrudeGeometry(shinShape, {
      depth: 0.145,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.018,
      bevelSegments: 4,
    });
    shinGeo.center();

    // Angular Pelvis Codpiece Armor
    const pelvisShape = new THREE.Shape();
    pelvisShape.moveTo(-0.14, 0.11);
    pelvisShape.lineTo(0.14, 0.11);
    pelvisShape.lineTo(0.075, -0.12);
    pelvisShape.lineTo(0, -0.155);
    pelvisShape.lineTo(-0.075, -0.12);
    pelvisShape.closePath();
    const pelvisGeo = new THREE.ExtrudeGeometry(pelvisShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    pelvisGeo.center();

    return {
      helmetGeo,
      visorGeo,
      collarGeo,
      pecPlateGeo,
      triFrameGeo,
      triCoreGeo,
      pauldronGeo,
      bicepGeo,
      forearmGeo,
      abRibGeo,
      thighGeo,
      kneeGeo,
      shinGeo,
      pelvisGeo,
    };
  }, []);

  useEffect(() => {
    materials.led.color.set(accentBright);
    materials.led.emissive.set(accentBright);
    materials.ledSoft.color.set(accentColor);
    materials.ledSoft.emissive.set(accentColor);
  }, [accentColor, accentBright, materials]);

  useEffect(() => {
    return () => {
      brushedBump.dispose();
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [brushedBump, materials, geometries]);

  // Silky-smooth overlapping GSAP Iron Man suit assembly timeline
  useEffect(() => {
    const setRestPose = () => {
      if (robotRootRef.current) {
        robotRootRef.current.position.set(0, 0.02, 0);
        robotRootRef.current.rotation.set(0, 0, 0);
      }
      if (headGroupRef.current) {
        headGroupRef.current.position.set(0, 2.86, 0.01);
        headGroupRef.current.rotation.set(0, 0, 0);
        headGroupRef.current.scale.setScalar(1);
      }
      if (jawGuardRef.current) {
        jawGuardRef.current.position.set(0, -0.14, 0.12);
        jawGuardRef.current.rotation.set(0, 0, 0);
      }
      if (earPodLRef.current) earPodLRef.current.position.set(-0.155, 0.03, -0.01);
      if (earPodRRef.current) earPodRRef.current.position.set(0.155, 0.03, -0.01);
      if (torsoCoreRef.current) {
        torsoCoreRef.current.position.set(0, 0, 0);
        torsoCoreRef.current.rotation.set(0, 0, 0);
      }
      if (upperTorsoRef.current) {
        upperTorsoRef.current.position.set(0, 0, 0);
        upperTorsoRef.current.rotation.set(0, 0, 0);
      }
      if (collarArmorRef.current) {
        collarArmorRef.current.position.set(0, 2.52, 0.03);
        collarArmorRef.current.rotation.set(0.12, 0, 0);
      }
      if (chestPlateLRef.current) {
        chestPlateLRef.current.position.set(-0.175, 2.31, 0.155);
        chestPlateLRef.current.rotation.set(0.06, -0.18, 0.04);
      }
      if (chestPlateRRef.current) {
        chestPlateRRef.current.position.set(0.175, 2.31, 0.155);
        chestPlateRRef.current.rotation.set(0.06, 0.18, -0.04);
      }
      if (chestReactorRef.current) {
        chestReactorRef.current.position.set(0, 2.28, 0.232);
        chestReactorRef.current.rotation.set(0, 0, 0);
      }
      if (backPackRef.current) {
        backPackRef.current.position.set(0, 2.26, -0.18);
      }
      if (abArmorRef.current) abArmorRef.current.position.set(0, 0, 0);
      if (pelvisArmorRef.current) pelvisArmorRef.current.position.set(0, 1.66, 0.08);
      if (armLRef.current) {
        armLRef.current.position.set(-0.44, 2.41, 0);
        armLRef.current.rotation.set(0.08, 0.1, -0.22);
      }
      if (armRRef.current) {
        armRRef.current.position.set(0.44, 2.41, 0);
        armRRef.current.rotation.set(0.08, -0.1, 0.22);
      }
      if (pauldronLRef.current) {
        pauldronLRef.current.position.set(-0.08, 0.055, 0.0);
        pauldronLRef.current.rotation.set(0, 0.08, 0.16);
      }
      if (pauldronRRef.current) {
        pauldronRRef.current.position.set(0.08, 0.055, 0.0);
        pauldronRRef.current.rotation.set(0, -0.08, -0.16);
      }
      if (bicepArmorLRef.current) bicepArmorLRef.current.position.set(-0.042, -0.24, 0.012);
      if (bicepArmorRRef.current) bicepArmorRRef.current.position.set(0.042, -0.24, 0.012);
      if (forearmArmorLRef.current) forearmArmorLRef.current.position.set(-0.025, -0.21, 0.018);
      if (forearmArmorRRef.current) forearmArmorRRef.current.position.set(0.025, -0.21, 0.018);
      if (handLRef.current) {
        handLRef.current.position.set(0, -0.43, 0.01);
        handLRef.current.rotation.set(0, 0, 0);
      }
      if (handRRef.current) {
        handRRef.current.position.set(0, -0.43, 0.01);
        handRRef.current.rotation.set(0, 0, 0);
      }
      if (legLRef.current) {
        legLRef.current.position.set(-0.23, 0, 0);
        legLRef.current.rotation.set(0, 0.15, 0.024);
      }
      if (legRRef.current) {
        legRRef.current.position.set(0.23, 0, 0);
        legRRef.current.rotation.set(0, -0.15, -0.024);
      }
      if (thighArmorLRef.current) thighArmorLRef.current.position.set(-0.022, 1.32, 0.028);
      if (thighArmorRRef.current) thighArmorRRef.current.position.set(0.022, 1.32, 0.028);
      if (kneeGuardLRef.current) kneeGuardLRef.current.position.set(0, 0.94, 0.095);
      if (kneeGuardRRef.current) kneeGuardRRef.current.position.set(0, 0.94, 0.095);
      if (shinArmorLRef.current) shinArmorLRef.current.position.set(-0.018, 0.54, 0.048);
      if (shinArmorRRef.current) shinArmorRRef.current.position.set(0.018, 0.54, 0.048);
      if (footToeLRef.current) footToeLRef.current.position.set(0, 0.068, 0.14);
      if (footToeRRef.current) footToeRRef.current.position.set(0, 0.068, 0.14);

      materials.led.emissiveIntensity = 2.5;
      materials.ledSoft.emissiveIntensity = 1.4;
      syncRef.current.ringEnergy = 1;
      syncRef.current.ringSpinBoost = 1;
      syncRef.current.ringScale = 1;
      syncRef.current.beamEnergy = 1;
      syncRef.current.reactorPower = 1;
      syncRef.current.cameraShake = 0;
    };

    if (reducedMotion) {
      setRestPose();
      assembledRef.current = true;
      onAssemblyPhase?.("complete");
      return;
    }

    assembledRef.current = false;
    onAssemblyPhase?.("assembling");
    effectsRef.current?.reset();

    const spark = (
      x: number,
      y: number,
      z: number,
      count = 18,
      speed = 2.6,
      shockwaveScale = 1.9,
      color: "bright" | "white" = "bright"
    ) => {
      effectsRef.current?.triggerBurst([x * 1.16, y * 1.16, z * 1.16], {
        count,
        speed,
        shockwave: true,
        shockwaveScale,
        color,
      });
    };

    const pulseShake = (strength: number) => {
      syncRef.current.cameraShake = Math.max(syncRef.current.cameraShake, strength);
    };

    // Initial exploded / off-screen staging (wide, airy, cinematic)
    if (headGroupRef.current) {
      headGroupRef.current.position.set(0, 5.4, 0.35);
      headGroupRef.current.rotation.set(0.32, 0.45, 0);
      headGroupRef.current.scale.setScalar(0.9);
    }
    if (jawGuardRef.current) {
      jawGuardRef.current.position.set(0, -0.58, 0.55);
      jawGuardRef.current.rotation.set(0.4, 0, 0);
    }
    if (earPodLRef.current) earPodLRef.current.position.set(-1.35, 0.18, 0.15);
    if (earPodRRef.current) earPodRRef.current.position.set(1.35, 0.18, 0.15);

    if (torsoCoreRef.current) {
      torsoCoreRef.current.position.set(0, 0.22, -4.9);
      torsoCoreRef.current.rotation.set(-0.18, 0, 0);
    }
    if (collarArmorRef.current) {
      collarArmorRef.current.position.set(0, 3.35, 0.75);
      collarArmorRef.current.rotation.set(-0.32, 0, 0);
    }
    if (chestPlateLRef.current) {
      chestPlateLRef.current.position.set(-1.45, 2.58, 1.85);
      chestPlateLRef.current.rotation.set(-0.22, -0.72, 0.32);
    }
    if (chestPlateRRef.current) {
      chestPlateRRef.current.position.set(1.45, 2.58, 1.85);
      chestPlateRRef.current.rotation.set(-0.22, 0.72, -0.32);
    }
    if (chestReactorRef.current) {
      chestReactorRef.current.position.set(0, 2.28, 2.85);
      chestReactorRef.current.rotation.set(0, 0, Math.PI * 2);
    }
    if (backPackRef.current) {
      backPackRef.current.position.set(0, 2.48, -2.2);
    }
    if (abArmorRef.current) abArmorRef.current.position.set(0, -0.18, 1.65);
    if (pelvisArmorRef.current) pelvisArmorRef.current.position.set(0, 1.25, 1.55);

    if (armLRef.current) {
      armLRef.current.position.set(-4.6, 2.65, 0.45);
      armLRef.current.rotation.set(-0.12, 0.48, -0.92);
    }
    if (armRRef.current) {
      armRRef.current.position.set(4.6, 2.65, 0.45);
      armRRef.current.rotation.set(-0.12, -0.48, 0.92);
    }
    if (pauldronLRef.current) {
      pauldronLRef.current.position.set(-1.25, 1.15, 0.25);
      pauldronLRef.current.rotation.set(0, 0.35, 1.05);
    }
    if (pauldronRRef.current) {
      pauldronRRef.current.position.set(1.25, 1.15, 0.25);
      pauldronRRef.current.rotation.set(0, -0.35, -1.05);
    }
    if (bicepArmorLRef.current) bicepArmorLRef.current.position.set(-0.85, -0.24, 0.45);
    if (bicepArmorRRef.current) bicepArmorRRef.current.position.set(0.85, -0.24, 0.45);
    if (forearmArmorLRef.current) forearmArmorLRef.current.position.set(-0.92, -0.15, 0.55);
    if (forearmArmorRRef.current) forearmArmorRRef.current.position.set(0.92, -0.15, 0.55);
    if (handLRef.current) {
      handLRef.current.position.set(-1.85, -1.15, 0.45);
      handLRef.current.rotation.set(0.2, -Math.PI, -0.25);
    }
    if (handRRef.current) {
      handRRef.current.position.set(1.85, -1.15, 0.45);
      handRRef.current.rotation.set(0.2, Math.PI, 0.25);
    }

    if (legLRef.current) {
      legLRef.current.position.set(-0.78, -3.55, 0.38);
      legLRef.current.rotation.set(0.14, 0.32, 0.16);
    }
    if (legRRef.current) {
      legRRef.current.position.set(0.78, -3.55, 0.38);
      legRRef.current.rotation.set(0.14, -0.32, -0.16);
    }
    if (thighArmorLRef.current) thighArmorLRef.current.position.set(-1.12, 1.38, 0.88);
    if (thighArmorRRef.current) thighArmorRRef.current.position.set(1.12, 1.38, 0.88);
    if (kneeGuardLRef.current) kneeGuardLRef.current.position.set(-0.28, 1.15, 1.35);
    if (kneeGuardRRef.current) kneeGuardRRef.current.position.set(0.28, 1.15, 1.35);
    if (shinArmorLRef.current) shinArmorLRef.current.position.set(-0.55, 0.48, 1.42);
    if (shinArmorRRef.current) shinArmorRRef.current.position.set(0.55, 0.48, 1.42);
    if (footToeLRef.current) footToeLRef.current.position.set(0, 0.16, 0.92);
    if (footToeRRef.current) footToeRRef.current.position.set(0, 0.16, 0.92);

    materials.led.emissiveIntensity = 0;
    materials.ledSoft.emissiveIntensity = 0;
    Object.assign(syncRef.current, DEFAULT_SYNC);

    // Smooth overlapping magnetic easing timeline
    const tl = gsap.timeline({
      defaults: { ease: "expo.out" },
      onComplete: () => {
        assembledRef.current = true;
        onAssemblyPhase?.("complete");
      },
    });

    // Ambient HUD spin-up synced from frame 0
    tl.call(() => assemblyAudio.playBootHum(), [], 0.02);
    tl.to(
      syncRef.current,
      {
        ringEnergy: 0.78,
        ringSpinBoost: 2.35,
        ringScale: 1.0,
        beamEnergy: 0.68,
        duration: 1.05,
        ease: "power2.inOut",
      },
      0
    );

    // 1. HELMET glides down smoothly from above (matches reference strip frame 1 -> 2)
    if (headGroupRef.current) {
      tl.call(() => assemblyAudio.playWhoosh(1.2), [], 0.14);
      tl.to(
        headGroupRef.current.position,
        { y: 2.86, z: 0.01, duration: 0.88, ease: "expo.out" },
        0.12
      );
      tl.to(
        headGroupRef.current.rotation,
        { x: 0, y: 0, z: 0, duration: 0.82, ease: "power3.out" },
        0.16
      );
      tl.to(
        headGroupRef.current.scale,
        { x: 1, y: 1, z: 1, duration: 0.72, ease: "power2.out" },
        0.12
      );
    }

    // 2. TORSO ENDOSKELETON glides smoothly from background beneath the helmet
    if (torsoCoreRef.current) {
      tl.call(() => assemblyAudio.playWhoosh(0.85), [], 0.5);
      tl.to(
        torsoCoreRef.current.position,
        { x: 0, y: 0, z: 0, duration: 0.92, ease: "power3.inOut" },
        0.46
      );
      tl.to(
        torsoCoreRef.current.rotation,
        { x: 0, y: 0, z: 0, duration: 0.85, ease: "power3.out" },
        0.52
      );
      tl.call(
        () => {
          assemblyAudio.playMechanicalLock("heavy", true);
          spark(0, 2.55, 0.06, 22, 2.6, 2.2, "white");
          pulseShake(0.055);
        },
        [],
        1.26
      );
    }
    if (backPackRef.current) {
      tl.to(
        backPackRef.current.position,
        { x: 0, y: 2.26, z: -0.18, duration: 0.78, ease: "expo.out" },
        0.64
      );
    }

    // Subtle helmet jaw & ear fin lock as neck connects
    if (jawGuardRef.current) {
      tl.to(
        jawGuardRef.current.position,
        { x: 0, y: -0.14, z: 0.12, duration: 0.56, ease: "power3.out" },
        0.78
      );
      tl.to(
        jawGuardRef.current.rotation,
        { x: 0, y: 0, z: 0, duration: 0.52, ease: "power2.out" },
        0.78
      );
      tl.call(() => assemblyAudio.playMechanicalLock("light", false), [], 1.05);
    }
    if (earPodLRef.current && earPodRRef.current) {
      tl.to(
        earPodLRef.current.position,
        { x: -0.155, y: 0.03, z: -0.01, duration: 0.52, ease: "power3.out" },
        0.84
      );
      tl.to(
        earPodRRef.current.position,
        { x: 0.155, y: 0.03, z: -0.01, duration: 0.52, ease: "power3.out" },
        0.84
      );
    }

    // 3. LEFT & RIGHT ARMS sweep smoothly from opposite screen edges
    if (armLRef.current && armRRef.current) {
      tl.call(() => assemblyAudio.playWhoosh(1.05), [], 0.96);
      tl.to(
        armLRef.current.position,
        { x: -0.44, y: 2.41, z: 0, duration: 0.82, ease: "expo.out" },
        0.92
      );
      tl.to(
        armLRef.current.rotation,
        { x: 0.08, y: 0.1, z: -0.22, duration: 0.82, ease: "power3.out" },
        0.92
      );
      tl.to(
        armRRef.current.position,
        { x: 0.44, y: 2.41, z: 0, duration: 0.82, ease: "expo.out" },
        0.96
      );
      tl.to(
        armRRef.current.rotation,
        { x: 0.08, y: -0.1, z: 0.22, duration: 0.82, ease: "power3.out" },
        0.96
      );
      tl.call(
        () => {
          assemblyAudio.playMechanicalLock("medium", true);
          spark(-0.44, 2.41, 0.05, 18, 2.5, 1.9);
          spark(0.44, 2.41, 0.05, 18, 2.5, 1.9);
          pulseShake(0.06);
        },
        [],
        1.64
      );
    }

    // 4. HANDS twist-lock smoothly onto forearms
    if (handLRef.current && handRRef.current) {
      tl.to(
        handLRef.current.position,
        { x: 0, y: -0.43, z: 0.01, duration: 0.62, ease: "power3.out" },
        1.42
      );
      tl.to(
        handLRef.current.rotation,
        { x: 0, y: 0, z: 0, duration: 0.64, ease: "back.out(1.25)" },
        1.42
      );
      tl.to(
        handRRef.current.position,
        { x: 0, y: -0.43, z: 0.01, duration: 0.62, ease: "power3.out" },
        1.46
      );
      tl.to(
        handRRef.current.rotation,
        { x: 0, y: 0, z: 0, duration: 0.64, ease: "back.out(1.25)" },
        1.46
      );
      tl.call(() => assemblyAudio.playServoLock(), [], 1.82);
    }

    // 5. BOTH LEGS glide smoothly up from below and seat into pelvis cradle
    if (legLRef.current && legRRef.current) {
      tl.call(() => assemblyAudio.playWhoosh(0.75), [], 1.54);
      tl.to(
        legLRef.current.position,
        { x: -0.23, y: 0, z: 0, duration: 0.88, ease: "expo.out" },
        1.48
      );
      tl.to(
        legLRef.current.rotation,
        { x: 0, y: 0.15, z: 0.024, duration: 0.84, ease: "power3.out" },
        1.48
      );
      tl.to(
        legRRef.current.position,
        { x: 0.23, y: 0, z: 0, duration: 0.88, ease: "expo.out" },
        1.52
      );
      tl.to(
        legRRef.current.rotation,
        { x: 0, y: -0.15, z: -0.024, duration: 0.84, ease: "power3.out" },
        1.52
      );
      tl.call(
        () => {
          assemblyAudio.playMechanicalLock("heavy", true);
          spark(-0.23, 1.58, 0.08, 18, 2.4, 2.0, "white");
          spark(0.23, 1.58, 0.08, 18, 2.4, 2.0, "white");
          spark(0, 0.05, 0.12, 22, 2.8, 3.0);
          pulseShake(0.075);
          if (robotRootRef.current) {
            gsap.fromTo(
              robotRootRef.current.position,
              { y: 0.065 },
              { y: 0.02, duration: 0.36, ease: "power3.out" }
            );
          }
        },
        [],
        2.28
      );
    }

    // 6. CASCADING ARMOR PLATES glide into exact precision fit (smooth overlapping wave)
    const waveStart = 1.92;
    tl.call(() => assemblyAudio.playMechanicalLock("light", false), [], waveStart + 0.32);
    tl.call(() => assemblyAudio.playMechanicalLock("light", false), [], waveStart + 0.5);
    tl.call(() => assemblyAudio.playMechanicalLock("medium", false), [], waveStart + 0.68);
    tl.call(() => assemblyAudio.playMechanicalLock("light", false), [], waveStart + 0.84);

    // Collar + Winged Pectoral Plates
    if (collarArmorRef.current) {
      tl.to(
        collarArmorRef.current.position,
        { x: 0, y: 2.52, z: 0.03, duration: 0.62, ease: "expo.out" },
        waveStart
      );
      tl.to(
        collarArmorRef.current.rotation,
        { x: 0.12, y: 0, z: 0, duration: 0.6, ease: "power3.out" },
        waveStart
      );
    }
    if (chestPlateLRef.current && chestPlateRRef.current) {
      tl.to(
        chestPlateLRef.current.position,
        { x: -0.175, y: 2.31, z: 0.155, duration: 0.68, ease: "expo.out" },
        waveStart + 0.08
      );
      tl.to(
        chestPlateLRef.current.rotation,
        { x: 0.06, y: -0.18, z: 0.04, duration: 0.66, ease: "power3.out" },
        waveStart + 0.08
      );
      tl.to(
        chestPlateRRef.current.position,
        { x: 0.175, y: 2.31, z: 0.155, duration: 0.68, ease: "expo.out" },
        waveStart + 0.1
      );
      tl.to(
        chestPlateRRef.current.rotation,
        { x: 0.06, y: 0.18, z: -0.04, duration: 0.66, ease: "power3.out" },
        waveStart + 0.1
      );
    }

    // Pauldrons + Bicep Plates + Forearm Blades
    if (pauldronLRef.current && pauldronRRef.current) {
      tl.to(
        pauldronLRef.current.position,
        { x: -0.08, y: 0.055, z: 0, duration: 0.66, ease: "expo.out" },
        waveStart + 0.14
      );
      tl.to(
        pauldronLRef.current.rotation,
        { x: 0, y: 0.08, z: 0.16, duration: 0.64, ease: "power3.out" },
        waveStart + 0.14
      );
      tl.to(
        pauldronRRef.current.position,
        { x: 0.08, y: 0.055, z: 0, duration: 0.66, ease: "expo.out" },
        waveStart + 0.16
      );
      tl.to(
        pauldronRRef.current.rotation,
        { x: 0, y: -0.08, z: -0.16, duration: 0.64, ease: "power3.out" },
        waveStart + 0.16
      );
    }
    if (bicepArmorLRef.current && bicepArmorRRef.current) {
      tl.to(
        bicepArmorLRef.current.position,
        { x: -0.042, y: -0.24, z: 0.012, duration: 0.54, ease: "expo.out" },
        waveStart + 0.24
      );
      tl.to(
        bicepArmorRRef.current.position,
        { x: 0.042, y: -0.24, z: 0.012, duration: 0.54, ease: "expo.out" },
        waveStart + 0.26
      );
    }
    if (forearmArmorLRef.current && forearmArmorRRef.current) {
      tl.to(
        forearmArmorLRef.current.position,
        { x: -0.025, y: -0.21, z: 0.018, duration: 0.54, ease: "expo.out" },
        waveStart + 0.3
      );
      tl.to(
        forearmArmorRRef.current.position,
        { x: 0.025, y: -0.21, z: 0.018, duration: 0.54, ease: "expo.out" },
        waveStart + 0.32
      );
    }

    // Abdomen Chevron Ribs + Pelvis Codpiece
    if (abArmorRef.current) {
      tl.to(
        abArmorRef.current.position,
        { x: 0, y: 0, z: 0, duration: 0.58, ease: "expo.out" },
        waveStart + 0.22
      );
    }
    if (pelvisArmorRef.current) {
      tl.to(
        pelvisArmorRef.current.position,
        { x: 0, y: 1.66, z: 0.08, duration: 0.58, ease: "expo.out" },
        waveStart + 0.26
      );
    }

    // Thigh Plates + Knee Guards + Flared Shin Greaves + Toe Caps
    if (thighArmorLRef.current && thighArmorRRef.current) {
      tl.to(
        thighArmorLRef.current.position,
        { x: -0.022, y: 1.32, z: 0.028, duration: 0.62, ease: "expo.out" },
        waveStart + 0.32
      );
      tl.to(
        thighArmorRRef.current.position,
        { x: 0.022, y: 1.32, z: 0.028, duration: 0.62, ease: "expo.out" },
        waveStart + 0.34
      );
    }
    if (kneeGuardLRef.current && kneeGuardRRef.current) {
      tl.to(
        kneeGuardLRef.current.position,
        { x: 0, y: 0.94, z: 0.095, duration: 0.54, ease: "expo.out" },
        waveStart + 0.42
      );
      tl.to(
        kneeGuardRRef.current.position,
        { x: 0, y: 0.94, z: 0.095, duration: 0.54, ease: "expo.out" },
        waveStart + 0.44
      );
    }
    if (shinArmorLRef.current && shinArmorRRef.current) {
      tl.to(
        shinArmorLRef.current.position,
        { x: -0.018, y: 0.54, z: 0.048, duration: 0.6, ease: "expo.out" },
        waveStart + 0.46
      );
      tl.to(
        shinArmorRRef.current.position,
        { x: 0.018, y: 0.54, z: 0.048, duration: 0.6, ease: "expo.out" },
        waveStart + 0.48
      );
    }
    if (footToeLRef.current && footToeRRef.current) {
      tl.to(
        footToeLRef.current.position,
        { x: 0, y: 0.068, z: 0.14, duration: 0.5, ease: "expo.out" },
        waveStart + 0.52
      );
      tl.to(
        footToeRRef.current.position,
        { x: 0, y: 0.068, z: 0.14, duration: 0.5, ease: "expo.out" },
        waveStart + 0.54
      );
    }

    // Triangular Chest Reactor rotates & locks cleanly into the center housing
    if (chestReactorRef.current) {
      tl.to(
        chestReactorRef.current.position,
        { x: 0, y: 2.28, z: 0.232, duration: 0.72, ease: "power4.out" },
        waveStart + 0.48
      );
      tl.to(
        chestReactorRef.current.rotation,
        { x: 0, y: 0, z: 0, duration: 0.72, ease: "back.out(1.35)" },
        waveStart + 0.48
      );
      tl.call(
        () => {
          assemblyAudio.playServoLock();
          spark(0, 2.28, 0.26, 26, 3.2, 2.7, "white");
          pulseShake(0.07);
        },
        [],
        waveStart + 1.16
      );
    }

    // 7. V-VISOR & TRIANGULAR REACTOR IGNITION PULSE
    const ignitionTime = waveStart + 1.2;
    tl.call(
      () => {
        onAssemblyPhase?.("ignition");
        assemblyAudio.playReactorIgnite();
      },
      [],
      ignitionTime
    );

    tl.to(
      materials.led,
      { emissiveIntensity: 5.2, duration: 0.28, ease: "power2.in" },
      ignitionTime
    );
    tl.to(
      materials.ledSoft,
      { emissiveIntensity: 3.1, duration: 0.34, ease: "power2.in" },
      ignitionTime + 0.04
    );
    tl.to(
      syncRef.current,
      {
        reactorPower: 2.7,
        beamEnergy: 1.72,
        ringEnergy: 1.44,
        ringSpinBoost: 3.2,
        duration: 0.36,
        ease: "power2.out",
      },
      ignitionTime
    );
    tl.call(
      () => {
        spark(0, 2.28, 0.28, 30, 3.8, 3.4);
        spark(0, 2.88, 0.24, 18, 2.2, 1.8);
      },
      [],
      ignitionTime + 0.14
    );

    // 8. Smoothly settle into idle glowing stance
    tl.to(
      materials.led,
      { emissiveIntensity: 2.5, duration: 0.85, ease: "power2.out" },
      ignitionTime + 0.32
    );
    tl.to(
      materials.ledSoft,
      { emissiveIntensity: 1.4, duration: 0.85, ease: "power2.out" },
      ignitionTime + 0.36
    );
    tl.to(
      syncRef.current,
      {
        reactorPower: 1,
        beamEnergy: 1,
        ringEnergy: 1,
        ringSpinBoost: 1,
        duration: 0.95,
        ease: "power2.inOut",
      },
      ignitionTime + 0.36
    );

    return () => {
      tl.kill();
    };
  }, [reducedMotion, replayKey, materials, syncRef, effectsRef, onAssemblyPhase]);

  useFrame((state, rawDelta) => {
    const t = state.clock.elapsedTime;
    const delta = Math.min(rawDelta, 0.05);

    if (syncRef.current.cameraShake > 0.001) {
      syncRef.current.cameraShake = THREE.MathUtils.lerp(
        syncRef.current.cameraShake,
        0,
        Math.min(1, delta * 8)
      );
    } else {
      syncRef.current.cameraShake = 0;
    }

    if (reactorLightRef.current) {
      const idlePulse = reducedMotion ? 1 : 0.92 + Math.sin(t * 2.2) * 0.1;
      reactorLightRef.current.intensity = syncRef.current.reactorPower * 4.1 * idlePulse;
    }

    if (!assembledRef.current) return;

    if (upperTorsoRef.current && !reducedMotion) {
      upperTorsoRef.current.position.y = Math.sin(t * 1.35) * 0.012;
      upperTorsoRef.current.rotation.x = Math.sin(t * 0.85) * 0.016;
    }
    if (headGroupRef.current) {
      const targetYaw = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(mouseX * 0.4, -0.42, 0.42) + Math.sin(t * 0.65) * 0.035;
      const targetPitch = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(-mouseY * 0.2, -0.2, 0.2) + Math.sin(t * 1.05) * 0.022;
      headGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.y,
        targetYaw,
        0.065
      );
      headGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.x,
        targetPitch,
        0.065
      );
    }
  });

  return (
    <group ref={robotRootRef} position={[0, 0.02, 0]}>
      {/* Grounded Athletic Legs matching reference proportions */}
      {([-1, 1] as const).map((side) => {
        const isLeft = side === -1;
        return (
          <group
            key={side}
            ref={isLeft ? legLRef : legRRef}
            position={[side * 0.23, 0, 0]}
            rotation={[0, side * -0.15, side * -0.024]}
          >
            {/* Armored Boot Sole & Heel */}
            <mesh position={[0, 0.032, 0.055]} material={materials.darkJoint} castShadow>
              <boxGeometry args={[0.165, 0.052, 0.34]} />
            </mesh>
            <mesh position={[0, 0.075, -0.02]} material={materials.ceramic} castShadow>
              <boxGeometry args={[0.155, 0.07, 0.18]} />
            </mesh>
            {/* Independent Raised Toe Cap */}
            <group ref={isLeft ? footToeLRef : footToeRRef} position={[0, 0.068, 0.14]}>
              <mesh rotation={[0.24, 0, 0]} material={materials.ceramic} castShadow>
                <boxGeometry args={[0.152, 0.055, 0.16]} />
              </mesh>
              <mesh position={[0, 0.015, 0.082]} material={materials.ledSoft}>
                <boxGeometry args={[0.1, 0.012, 0.016]} />
              </mesh>
            </group>

            {/* Ankle Mechanical Joint + Glowing Ring */}
            <mesh
              position={[0, 0.15, -0.01]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.titanium}
            >
              <cylinderGeometry args={[0.072, 0.072, 0.17, 20]} />
            </mesh>
            <mesh
              position={[side * 0.09, 0.15, -0.01]}
              rotation={[0, Math.PI / 2, 0]}
              material={materials.led}
            >
              <torusGeometry args={[0.032, 0.006, 10, 20]} />
            </mesh>

            {/* Lower Leg Dark Carbon Shaft + Rear Struts */}
            <mesh position={[0, 0.54, -0.015]} material={materials.carbon}>
              <cylinderGeometry args={[0.092, 0.062, 0.72, 18]} />
            </mesh>
            <mesh
              position={[side * 0.038, 0.5, -0.085]}
              rotation={[0.09, 0, 0]}
              material={materials.titanium}
            >
              <cylinderGeometry args={[0.016, 0.016, 0.62, 10]} />
            </mesh>
            <mesh
              position={[side * -0.038, 0.5, -0.085]}
              rotation={[0.09, 0, 0]}
              material={materials.titanium}
            >
              <cylinderGeometry args={[0.016, 0.016, 0.62, 10]} />
            </mesh>

            {/* Independent Flared Angular Shin / Calf Greave */}
            <group
              ref={isLeft ? shinArmorLRef : shinArmorRRef}
              position={[side * 0.018, 0.54, 0.048]}
            >
              <mesh
                geometry={geometries.shinGeo}
                scale={[side, 1, 1]}
                material={materials.ceramic}
                castShadow
              />
              {/* Outer calf glowing vent slit */}
              <mesh
                position={[side * 0.098, 0.04, 0.025]}
                rotation={[0, 0, side * -0.08]}
                material={materials.led}
              >
                <boxGeometry args={[0.012, 0.16, 0.022]} />
              </mesh>
            </group>

            {/* Mechanical Knee Drum */}
            <mesh
              position={[0, 0.94, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.darkJoint}
            >
              <cylinderGeometry args={[0.09, 0.09, 0.2, 24]} />
            </mesh>
            <mesh
              position={[side * 0.104, 0.94, 0]}
              rotation={[0, Math.PI / 2, 0]}
              material={materials.ledSoft}
            >
              <torusGeometry args={[0.038, 0.007, 10, 24]} />
            </mesh>

            {/* Independent Angular Knee Cap Guard */}
            <group ref={isLeft ? kneeGuardLRef : kneeGuardRRef} position={[0, 0.94, 0.095]}>
              <mesh geometry={geometries.kneeGeo} material={materials.ceramic} castShadow />
              <mesh position={[0, -0.01, 0.046]} material={materials.led}>
                <boxGeometry args={[0.02, 0.075, 0.012]} />
              </mesh>
            </group>

            {/* Thigh Dark Endoskeleton */}
            <mesh position={[0, 1.32, 0]} material={materials.darkJoint}>
              <cylinderGeometry args={[0.128, 0.09, 0.68, 20]} />
            </mesh>

            {/* Independent Sculpted Angular Thigh Plate */}
            <group
              ref={isLeft ? thighArmorLRef : thighArmorRRef}
              position={[side * 0.022, 1.32, 0.028]}
            >
              <mesh
                geometry={geometries.thighGeo}
                scale={[side, 1, 1]}
                material={materials.ceramic}
                castShadow
              />
              {/* Outer thigh glowing seam */}
              <mesh
                position={[side * 0.12, 0.02, 0.02]}
                rotation={[0, 0, side * 0.07]}
                material={materials.ledSoft}
              >
                <boxGeometry args={[0.012, 0.26, 0.018]} />
              </mesh>
            </group>

            {/* Hip Mechanical Rotary Joint */}
            <mesh
              position={[side * 0.13, 1.56, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={materials.titanium}
            >
              <cylinderGeometry args={[0.074, 0.074, 0.06, 22]} />
            </mesh>
          </group>
        );
      })}

      {/* Upper Torso + Modular Armor + Arms + Helmet */}
      <group ref={upperTorsoRef}>
        {/* Inner Athletic Endoskeleton Torso */}
        <group ref={torsoCoreRef}>
          {/* Pelvis Core */}
          <mesh position={[0, 1.65, 0]} material={materials.darkJoint}>
            <cylinderGeometry args={[0.23, 0.175, 0.22, 24]} />
          </mesh>
          {/* Tapered V-Shape Abdomen Core */}
          <mesh position={[0, 1.9, 0]} material={materials.carbon}>
            <cylinderGeometry args={[0.215, 0.165, 0.36, 24]} />
          </mesh>
          {/* Twin Angled Waist Hydraulic Pistons */}
          {([-1, 1] as const).map((side) => (
            <group key={side}>
              <mesh
                position={[side * 0.195, 1.89, 0.02]}
                rotation={[0, 0, side * -0.22]}
                material={materials.titanium}
              >
                <cylinderGeometry args={[0.02, 0.02, 0.38, 12]} />
              </mesh>
              <mesh
                position={[side * 0.17, 1.94, 0.1]}
                rotation={[0, side * -0.45, side * -0.35]}
                material={materials.ledSoft}
              >
                <boxGeometry args={[0.012, 0.13, 0.014]} />
              </mesh>
            </group>
          ))}
          {/* Upper Chest Core */}
          <mesh position={[0, 2.26, -0.02]} material={materials.darkJoint}>
            <cylinderGeometry args={[0.32, 0.21, 0.5, 24]} />
          </mesh>
          {/* Neck & Cervical Spine */}
          <mesh position={[0, 2.55, 0]} material={materials.titanium}>
            <cylinderGeometry args={[0.135, 0.185, 0.08, 24]} />
          </mesh>
          <mesh position={[0, 2.66, -0.01]} material={materials.darkJoint}>
            <cylinderGeometry args={[0.072, 0.084, 0.19, 18]} />
          </mesh>
        </group>

        {/* Independent Dorsal Spine Pack (reference back-module) */}
        <group ref={backPackRef} position={[0, 2.26, -0.18]}>
          <mesh material={materials.ceramic} castShadow>
            <boxGeometry args={[0.42, 0.44, 0.16]} />
          </mesh>
          <mesh position={[0, 0, -0.09]} material={materials.led}>
            <boxGeometry args={[0.032, 0.24, 0.016]} />
          </mesh>
          {([-1, 1] as const).map((side) => (
            <mesh
              key={side}
              position={[side * 0.16, 0.02, -0.085]}
              rotation={[0, 0, side * 0.14]}
              material={materials.darkJoint}
            >
              <boxGeometry args={[0.08, 0.34, 0.03]} />
            </mesh>
          ))}
        </group>

        {/* Independent Layered V-Chevron Abdominal Ribs */}
        <group ref={abArmorRef}>
          {[1.8, 1.9, 2.0].map((yPos, i) => (
            <mesh
              key={yPos}
              geometry={geometries.abRibGeo}
              position={[0, yPos, 0.135 + i * 0.006]}
              scale={[0.88 + i * 0.1, 1, 1]}
              material={i === 2 ? materials.ceramic : materials.ceramicTrim}
            />
          ))}
        </group>

        {/* Independent Pelvis Codpiece Armor */}
        <group ref={pelvisArmorRef} position={[0, 1.66, 0.08]}>
          <mesh geometry={geometries.pelvisGeo} material={materials.ceramic} castShadow />
          <mesh position={[0, -0.01, 0.072]} material={materials.ledSoft}>
            <boxGeometry args={[0.03, 0.09, 0.012]} />
          </mesh>
        </group>

        {/* Independent High Collar Cowl */}
        <group ref={collarArmorRef} position={[0, 2.52, 0.03]} rotation={[0.12, 0, 0]}>
          <mesh geometry={geometries.collarGeo} material={materials.ceramic} castShadow />
        </group>

        {/* Independent Left & Right Winged Pectoral Armor Plates */}
        <group
          ref={chestPlateLRef}
          position={[-0.175, 2.31, 0.155]}
          rotation={[0.06, -0.18, 0.04]}
        >
          <mesh
            geometry={geometries.pecPlateGeo}
            scale={[-1, 1, 1]}
            material={materials.ceramic}
            castShadow
          />
          <mesh
            position={[-0.08, 0.08, 0.074]}
            rotation={[0, 0, -0.42]}
            material={materials.led}
          >
            <boxGeometry args={[0.13, 0.014, 0.014]} />
          </mesh>
        </group>
        <group
          ref={chestPlateRRef}
          position={[0.175, 2.31, 0.155]}
          rotation={[0.06, 0.18, -0.04]}
        >
          <mesh geometry={geometries.pecPlateGeo} material={materials.ceramic} castShadow />
          <mesh
            position={[0.08, 0.08, 0.074]}
            rotation={[0, 0, 0.42]}
            material={materials.led}
          >
            <boxGeometry args={[0.13, 0.014, 0.014]} />
          </mesh>
        </group>

        {/* Independent Inverted Triangular Chest Arc Reactor */}
        <group ref={chestReactorRef} position={[0, 2.28, 0.232]}>
          <mesh geometry={geometries.triFrameGeo} material={materials.darkJoint} />
          <mesh
            geometry={geometries.triCoreGeo}
            position={[0, 0.002, 0.032]}
            material={materials.led}
          />
          <pointLight
            ref={reactorLightRef}
            position={[0, 0, 0.18]}
            intensity={0}
            distance={4.8}
            color={accentBright}
          />
        </group>

        {/* Faceted Angular Helmet & Glowing V-Visor (cursor tracking) */}
        <group ref={headGroupRef} position={[0, 2.86, 0.01]}>
          <mesh
            geometry={geometries.helmetGeo}
            scale={[0.98, 1.0, 1.02]}
            material={materials.ceramic}
            castShadow
          />
          {/* Sleek central cranial crest ridge */}
          <mesh position={[0, 0.2, -0.02]} material={materials.ceramicTrim}>
            <boxGeometry args={[0.048, 0.055, 0.26]} />
          </mesh>
          {/* Recessed dark visor mask */}
          <mesh
            geometry={geometries.visorGeo}
            position={[0, 0.01, 0.128]}
            material={materials.visor}
          />
          {/* Iconic V-shaped glowing visor slit (theme-reactive!) */}
          <mesh
            position={[-0.058, 0.038, 0.168]}
            rotation={[0, -0.18, -0.34]}
            material={materials.led}
          >
            <boxGeometry args={[0.135, 0.018, 0.014]} />
          </mesh>
          <mesh
            position={[0.058, 0.038, 0.168]}
            rotation={[0, 0.18, 0.34]}
            material={materials.led}
          >
            <boxGeometry args={[0.135, 0.018, 0.014]} />
          </mesh>
          <mesh position={[0, -0.022, 0.172]} material={materials.led}>
            <boxGeometry args={[0.036, 0.024, 0.014]} />
          </mesh>

          {/* Independent Angular Chin Guard */}
          <group ref={jawGuardRef} position={[0, -0.14, 0.12]}>
            <mesh material={materials.ceramic}>
              <boxGeometry args={[0.088, 0.068, 0.08]} />
            </mesh>
          </group>

          {/* Independent Side Ear Turbine Pods */}
          {([-1, 1] as const).map((side) => {
            const isLeft = side === -1;
            return (
              <group
                key={side}
                ref={isLeft ? earPodLRef : earPodRRef}
                position={[side * 0.155, 0.03, -0.01]}
              >
                <mesh rotation={[0, 0, Math.PI / 2]} material={materials.darkJoint}>
                  <cylinderGeometry args={[0.062, 0.062, 0.048, 22]} />
                </mesh>
                <mesh
                  position={[side * 0.028, 0, 0]}
                  rotation={[0, Math.PI / 2, 0]}
                  material={materials.led}
                >
                  <torusGeometry args={[0.028, 0.0055, 10, 22]} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* Left & Right Sculpted Armored Arms */}
        {([-1, 1] as const).map((side) => {
          const isLeft = side === -1;
          return (
            <group
              key={side}
              ref={isLeft ? armLRef : armRRef}
              position={[side * 0.44, 2.41, 0]}
              rotation={[0.08, side * -0.1, side * 0.22]}
            >
              {/* Shoulder Ball Joint */}
              <mesh material={materials.darkJoint}>
                <sphereGeometry args={[0.118, 20, 20]} />
              </mesh>

              {/* Independent Broad Angular Shoulder Pauldron */}
              <group
                ref={isLeft ? pauldronLRef : pauldronRRef}
                position={[side * 0.08, 0.055, 0]}
                rotation={[0, side * -0.08, side * -0.16]}
              >
                <mesh
                  geometry={geometries.pauldronGeo}
                  scale={[side, 1, 1]}
                  material={materials.ceramic}
                  castShadow
                />
                <mesh
                  position={[side * 0.15, -0.02, 0.08]}
                  rotation={[0, side * -0.35, side * 0.45]}
                  material={materials.led}
                >
                  <boxGeometry args={[0.095, 0.014, 0.016]} />
                </mesh>
              </group>

              {/* Upper Arm Shaft */}
              <mesh position={[0, -0.26, 0]} material={materials.carbon}>
                <cylinderGeometry args={[0.072, 0.06, 0.44, 18]} />
              </mesh>
              {/* Independent Sculpted Bicep Outer Plate */}
              <group
                ref={isLeft ? bicepArmorLRef : bicepArmorRRef}
                position={[side * 0.042, -0.24, 0.012]}
              >
                <mesh
                  geometry={geometries.bicepGeo}
                  scale={[side, 1, 1]}
                  material={materials.ceramic}
                  castShadow
                />
              </group>

              {/* Elbow Drum & Forearm */}
              <group
                position={[0, -0.5, 0.015]}
                rotation={[-0.36, side * 0.12, side * -0.12]}
              >
                <mesh rotation={[0, 0, Math.PI / 2]} material={materials.titanium}>
                  <cylinderGeometry args={[0.064, 0.064, 0.135, 20]} />
                </mesh>
                <mesh position={[0, -0.23, 0]} material={materials.darkJoint}>
                  <cylinderGeometry args={[0.058, 0.046, 0.4, 18]} />
                </mesh>

                {/* Independent Blade-like Forearm Gauntlet */}
                <group
                  ref={isLeft ? forearmArmorLRef : forearmArmorRRef}
                  position={[side * 0.025, -0.21, 0.018]}
                >
                  <mesh
                    geometry={geometries.forearmGeo}
                    scale={[side, 1, 1]}
                    material={materials.ceramic}
                    castShadow
                  />
                  <mesh position={[side * 0.052, -0.02, 0.045]} material={materials.led}>
                    <boxGeometry args={[0.012, 0.2, 0.016]} />
                  </mesh>
                </group>

                {/* Independent Articulated Armored Hand */}
                <group ref={isLeft ? handLRef : handRRef} position={[0, -0.43, 0.01]}>
                  <mesh material={materials.titanium}>
                    <cylinderGeometry args={[0.042, 0.038, 0.06, 16]} />
                  </mesh>
                  <mesh position={[0, -0.065, 0.002]} material={materials.darkJoint}>
                    <boxGeometry args={[0.08, 0.105, 0.06]} />
                  </mesh>
                  <mesh position={[0, -0.052, 0.034]} material={materials.ceramic}>
                    <boxGeometry args={[0.072, 0.07, 0.02]} />
                  </mesh>
                  {/* 4 angled fingers */}
                  {[-0.024, -0.008, 0.008, 0.024].map((xOff) => (
                    <mesh
                      key={xOff}
                      position={[xOff, -0.135, 0.008]}
                      rotation={[0.14, 0, 0]}
                      material={materials.ceramicTrim}
                    >
                      <boxGeometry args={[0.012, 0.058, 0.016]} />
                    </mesh>
                  ))}
                  {/* Thumb */}
                  <mesh
                    position={[side * -0.048, -0.095, 0.02]}
                    rotation={[0.15, 0, side * 0.35]}
                    material={materials.ceramicTrim}
                  >
                    <boxGeometry args={[0.013, 0.048, 0.016]} />
                  </mesh>
                </group>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function PlatformAndBeams({
  accentColor,
  accentBright,
  reducedMotion,
  syncRef,
}: {
  accentColor: string;
  accentBright: string;
  reducedMotion: boolean;
  syncRef: React.MutableRefObject<AssemblySyncState>;
}) {
  const segRingRef = useRef<THREE.Group>(null);
  const hudFloorRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);

  const hudFloorTex = useMemo(() => createPlatformHudTexture(), []);

  const deckMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#090c12",
        metalness: 0.88,
        roughness: 0.24,
        envMapIntensity: 1.2,
      }),
    []
  );

  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#151c27",
        metalness: 0.9,
        roughness: 0.22,
      }),
    []
  );

  const neonMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentBright,
        transparent: true,
        opacity: 0.92,
      }),
    []
  );

  const glowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const hudFloorMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: hudFloorTex,
        color: accentBright,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [hudFloorTex]
  );

  const pulseRingMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentBright,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const beamShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(accentColor) },
          uBright: { value: new THREE.Color(accentBright) },
          uTime: { value: 0 },
          uOpacity: { value: 0.28 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform vec3 uBright;
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float verticalFade = pow(1.0 - vUv.y, 1.95);
            float streak1 = 0.55 + 0.45 * sin(vUv.x * 50.265 + uTime * 0.45);
            float streak2 = 0.65 + 0.35 * sin(vUv.x * 100.53 - uTime * 0.32);
            float baseGlow = smoothstep(0.32, 0.0, vUv.y);
            vec3 col = mix(uColor, uBright, baseGlow * 0.6);
            float alpha = verticalFade * streak1 * streak2 * uOpacity;
            gl_FragColor = vec4(col * 1.45, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    neonMat.color.set(accentBright);
    glowMat.color.set(accentColor);
    hudFloorMat.color.set(accentBright);
    pulseRingMat.color.set(accentBright);
    beamShaderMat.uniforms.uColor.value.set(accentColor);
    beamShaderMat.uniforms.uBright.value.set(accentBright);
  }, [
    accentColor,
    accentBright,
    neonMat,
    glowMat,
    hudFloorMat,
    pulseRingMat,
    beamShaderMat,
  ]);

  useEffect(() => {
    return () => {
      hudFloorTex.dispose();
      deckMat.dispose();
      trimMat.dispose();
      neonMat.dispose();
      glowMat.dispose();
      hudFloorMat.dispose();
      pulseRingMat.dispose();
      beamShaderMat.dispose();
    };
  }, [
    hudFloorTex,
    deckMat,
    trimMat,
    neonMat,
    glowMat,
    hudFloorMat,
    pulseRingMat,
    beamShaderMat,
  ]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const beamE = syncRef.current.beamEnergy;
    const ringE = syncRef.current.ringEnergy;
    const spinBoost = syncRef.current.ringSpinBoost;

    beamShaderMat.uniforms.uOpacity.value = 0.28 * beamE;
    neonMat.opacity = Math.min(1, 0.92 * Math.max(0.25, ringE));
    hudFloorMat.opacity = Math.min(0.85, 0.45 * ringE);
    glowMat.opacity = Math.min(0.48, 0.24 * beamE);

    if (!reducedMotion) {
      if (segRingRef.current) segRingRef.current.rotation.y += delta * 0.24 * spinBoost;
      if (hudFloorRef.current) hudFloorRef.current.rotation.z -= delta * 0.1 * spinBoost;
      beamShaderMat.uniforms.uTime.value = t;
      if (pulseRingRef.current) {
        const phase = (t * (0.35 + (spinBoost - 1) * 0.18)) % 1;
        const scale = 0.72 + phase * 0.85;
        pulseRingRef.current.scale.set(scale, scale, 1);
        pulseRingMat.opacity = (1 - phase) * 0.38 * Math.min(1.5, beamE);
      }
    }
  });

  const segmentIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <group position={[0, -0.02, 0]}>
      <mesh position={[0, -0.04, 0]} material={deckMat} receiveShadow>
        <cylinderGeometry args={[1.34, 1.44, 0.11, 72]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={neonMat}>
        <torusGeometry args={[1.3, 0.016, 12, 96]} />
      </mesh>

      <mesh
        ref={hudFloorRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.024, 0]}
        material={hudFloorMat}
      >
        <planeGeometry args={[2.8, 2.8]} />
      </mesh>

      <mesh position={[0, -0.16, 0]} material={trimMat}>
        <cylinderGeometry args={[1.64, 1.78, 0.13, 72]} />
      </mesh>

      <group ref={segRingRef} position={[0, -0.12, 0]}>
        {segmentIndices.map((idx) => {
          const angle = (idx / segmentIndices.length) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 1.7, 0, Math.sin(angle) * 1.7]}
              rotation={[0, -angle + Math.PI / 2, 0]}
              material={neonMat}
            >
              <boxGeometry args={[0.24, 0.024, 0.032]} />
            </mesh>
          );
        })}
      </group>

      <mesh position={[0, -0.27, 0]} material={deckMat}>
        <cylinderGeometry args={[1.95, 2.1, 0.1, 72]} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.31, 0]} material={neonMat}>
        <torusGeometry args={[2.32, 0.011, 12, 128]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.31, 0]} material={glowMat}>
        <torusGeometry args={[2.72, 0.01, 12, 128]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.315, 0]} material={glowMat}>
        <ringGeometry args={[1.85, 3.0, 64]} />
      </mesh>

      <mesh
        ref={pulseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.3, 0]}
        material={pulseRingMat}
      >
        <ringGeometry args={[1.95, 2.02, 72]} />
      </mesh>

      <mesh position={[0, 1.32, 0]} material={beamShaderMat}>
        <cylinderGeometry args={[1.16, 1.3, 2.65, 56, 1, true]} />
      </mesh>
      <mesh position={[0, 1.02, 0]} material={beamShaderMat}>
        <cylinderGeometry args={[0.8, 0.94, 2.05, 48, 1, true]} />
      </mesh>
    </group>
  );
}

function SceneContent({
  accentColor,
  accentBright,
  mouseX,
  mouseY,
  hasCustomModel,
  reducedMotion,
  replayKey = 0,
  onAssemblyPhase,
}: RobotSceneProps) {
  const robotGroupRef = useRef<THREE.Group>(null);
  const effectsRef = useRef<AssemblyEffectsHandle | null>(null);
  const syncRef = useRef<AssemblySyncState>({ ...DEFAULT_SYNC });
  const { camera, size } = useThree();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const shake = syncRef.current.cameraShake;

    if (robotGroupRef.current) {
      const idleSway = reducedMotion ? 0 : Math.sin(t * 0.42) * 0.32;
      const cursorYaw = reducedMotion ? 0 : mouseX * 0.24;
      const targetRotY = idleSway + cursorYaw;
      robotGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        robotGroupRef.current.rotation.y,
        targetRotY,
        0.045
      );
      robotGroupRef.current.position.y = reducedMotion ? 0 : Math.sin(t * 1.35) * 0.018;
    }

    const isNarrow = size.width < 640;
    const isTablet = size.width < 1024;
    const baseZ = isNarrow ? 7.8 : isTablet ? 7.1 : 6.45;
    const shakeX = shake > 0.001 ? (Math.random() - 0.5) * shake * 0.52 : 0;
    const shakeY = shake > 0.001 ? (Math.random() - 0.5) * shake * 0.52 : 0;
    const targetX = (reducedMotion ? 0 : mouseX * 0.28) + shakeX;
    const targetY = (reducedMotion ? 1.86 : 1.86 + mouseY * 0.14) + shakeY;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.085);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.085);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, 0.08);
    camera.lookAt(0, 1.84, 0);
  });

  return (
    <>
      <fog attach="fog" args={["#03060a", 8.5, 18]} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#f8fafc"
          scale={[7, 3.5, 1]}
          position={[2, 6, 3]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#dbeafe"
          scale={[4, 8, 1]}
          position={[-5, 2.5, 1]}
          rotation={[0, Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#fef3c7"
          scale={[4, 7, 1]}
          position={[5, 2, 2]}
          rotation={[0, -Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.8}
          color="#ffffff"
          scale={6}
          position={[0, 3, -5]}
        />
      </Environment>

      <ambientLight intensity={0.24} color="#cbd5e1" />
      <directionalLight
        position={[3.8, 5.2, 3.4]}
        intensity={2.05}
        color="#f8f5ef"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-4.2, 3.6, -1.5]} intensity={2.6} color={accentBright} />
      <pointLight position={[0, 0.5, 1.4]} intensity={5.6} distance={7} color={accentColor} />
      <pointLight position={[0, 3.3, -1.5]} intensity={6.2} distance={8.5} color={accentBright} />

      <ContactShadows
        position={[0, 0.015, 0]}
        opacity={0.55}
        scale={5.5}
        blur={2.2}
        far={3.5}
      />

      <RotatingRing
        accentColor={accentColor}
        accentBright={accentBright}
        reducedMotion={reducedMotion}
        syncRef={syncRef}
      />
      <ParticleEffects
        accentColor={accentColor}
        accentBright={accentBright}
        reducedMotion={reducedMotion}
      />
      <PlatformAndBeams
        accentColor={accentColor}
        accentBright={accentBright}
        reducedMotion={reducedMotion}
        syncRef={syncRef}
      />
      <AssemblyEffects ref={effectsRef} accentBright={accentBright} />

      <group ref={robotGroupRef} scale={1.16}>
        <Suspense
          fallback={
            <SculptedHumanoidRobot
              accentColor={accentColor}
              accentBright={accentBright}
              mouseX={mouseX}
              mouseY={mouseY}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
              syncRef={syncRef}
              effectsRef={effectsRef}
              onAssemblyPhase={onAssemblyPhase}
            />
          }
        >
          {hasCustomModel ? (
            <CustomGLBRobot accentColor={accentColor} accentBright={accentBright} />
          ) : (
            <SculptedHumanoidRobot
              accentColor={accentColor}
              accentBright={accentBright}
              mouseX={mouseX}
              mouseY={mouseY}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
              syncRef={syncRef}
              effectsRef={effectsRef}
              onAssemblyPhase={onAssemblyPhase}
            />
          )}
        </Suspense>
      </group>
    </>
  );
}

export default function RobotScene(props: RobotSceneProps) {
  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.88, 6.75], fov: 38, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
}
