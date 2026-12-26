"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { RotatingRing } from "@/components/RotatingRing";
import { ParticleEffects } from "@/components/ParticleEffects";

interface RobotSceneProps {
  accentColor: string;
  accentBright: string;
  mouseX: number;
  mouseY: number;
  hasCustomModel: boolean;
  reducedMotion: boolean;
}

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
    const v = 112 + Math.floor(Math.random() * 32);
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

  // Subtle concentric rings
  [485, 455, 415, 365, 290, 200, 120].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.28)";
    ctx.lineWidth = idx === 0 ? 3 : 1.5;
    ctx.stroke();
  });

  // Segmented outer telemetry arcs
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

  // Dashed mid ring
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.arc(cx, cy, 330, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Fine radial dial ticks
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

  // Inner crosshairs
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
}

function SculptedHumanoidRobot({
  accentColor,
  accentBright,
  mouseX,
  mouseY,
  reducedMotion,
}: RealisticRobotProps) {
  const headGroupRef = useRef<THREE.Group>(null);
  const upperTorsoRef = useRef<THREE.Group>(null);

  const brushedBump = useMemo(() => createBrushedMetalBump(), []);

  const materials = useMemo(() => {
    const ceramic = new THREE.MeshPhysicalMaterial({
      color: "#e6e9ef",
      metalness: 0.08,
      roughness: 0.24,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.15,
    });

    const ceramicTrim = new THREE.MeshPhysicalMaterial({
      color: "#c2c8d2",
      metalness: 0.35,
      roughness: 0.3,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
      bumpMap: brushedBump,
      bumpScale: 0.004,
      envMapIntensity: 1.2,
    });

    const titanium = new THREE.MeshStandardMaterial({
      color: "#76808f",
      metalness: 0.88,
      roughness: 0.28,
      bumpMap: brushedBump,
      bumpScale: 0.006,
      envMapIntensity: 1.35,
    });

    const darkJoint = new THREE.MeshStandardMaterial({
      color: "#161a21",
      metalness: 0.82,
      roughness: 0.38,
      bumpMap: brushedBump,
      bumpScale: 0.008,
      envMapIntensity: 1.1,
    });

    const carbon = new THREE.MeshStandardMaterial({
      color: "#0e1116",
      metalness: 0.45,
      roughness: 0.56,
      envMapIntensity: 0.8,
    });

    const visor = new THREE.MeshPhysicalMaterial({
      color: "#05070b",
      metalness: 0.92,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    });

    const led = new THREE.MeshStandardMaterial({
      color: accentBright,
      emissive: accentBright,
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.1,
      toneMapped: false,
    });

    const ledSoft = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 1.25,
      roughness: 0.3,
      metalness: 0.1,
      toneMapped: false,
    });

    return { ceramic, ceramicTrim, titanium, darkJoint, carbon, visor, led, ledSoft };
  }, [brushedBump]);

  // Sculpted reusable geometries (beveled armor plates + lathe cranium)
  const geometries = useMemo(() => {
    // Sculpted chest plate shape
    const chestShape = new THREE.Shape();
    chestShape.moveTo(-0.34, 0.22);
    chestShape.quadraticCurveTo(0, 0.31, 0.34, 0.22);
    chestShape.lineTo(0.29, -0.14);
    chestShape.quadraticCurveTo(0.14, -0.24, 0, -0.25);
    chestShape.quadraticCurveTo(-0.14, -0.24, -0.29, -0.14);
    chestShape.closePath();

    const chestPlateGeo = new THREE.ExtrudeGeometry(chestShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.032,
      bevelSegments: 5,
    });
    chestPlateGeo.center();

    // Sculpted shoulder pauldron
    const pauldronGeo = new THREE.SphereGeometry(0.19, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.62);

    // Sculpted human-like robotic head profile via LatheGeometry
    const headPts = [
      new THREE.Vector2(0.0, -0.19),
      new THREE.Vector2(0.085, -0.18),
      new THREE.Vector2(0.125, -0.11),
      new THREE.Vector2(0.155, -0.02),
      new THREE.Vector2(0.175, 0.08),
      new THREE.Vector2(0.165, 0.18),
      new THREE.Vector2(0.11, 0.24),
      new THREE.Vector2(0.0, 0.26),
    ];
    const headGeo = new THREE.LatheGeometry(headPts, 36);

    // Beveled thigh armor plate
    const thighShape = new THREE.Shape();
    thighShape.moveTo(-0.11, 0.29);
    thighShape.quadraticCurveTo(0, 0.33, 0.11, 0.29);
    thighShape.lineTo(0.095, -0.27);
    thighShape.quadraticCurveTo(0, -0.3, -0.095, -0.27);
    thighShape.closePath();
    const thighArmorGeo = new THREE.ExtrudeGeometry(thighShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.022,
      bevelSegments: 4,
    });
    thighArmorGeo.center();

    // Beveled shin greave
    const shinShape = new THREE.Shape();
    shinShape.moveTo(-0.085, 0.31);
    shinShape.quadraticCurveTo(0, 0.34, 0.085, 0.31);
    shinShape.lineTo(0.068, -0.31);
    shinShape.quadraticCurveTo(0, -0.33, -0.068, -0.31);
    shinShape.closePath();
    const shinArmorGeo = new THREE.ExtrudeGeometry(shinShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.018,
      bevelSegments: 4,
    });
    shinArmorGeo.center();

    // Curved neck cable tube
    const cableCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.09, 2.52, 0.02),
      new THREE.Vector3(-0.12, 2.62, 0.04),
      new THREE.Vector3(-0.09, 2.74, 0.01),
    ]);
    const cableGeoL = new THREE.TubeGeometry(cableCurveL, 14, 0.012, 8, false);

    const cableCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.09, 2.52, 0.02),
      new THREE.Vector3(0.12, 2.62, 0.04),
      new THREE.Vector3(0.09, 2.74, 0.01),
    ]);
    const cableGeoR = new THREE.TubeGeometry(cableCurveR, 14, 0.012, 8, false);

    return {
      chestPlateGeo,
      pauldronGeo,
      headGeo,
      thighArmorGeo,
      shinArmorGeo,
      cableGeoL,
      cableGeoR,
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

  // Subtle lifelike breathing + cursor-tracking head/neck movement
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (upperTorsoRef.current && !reducedMotion) {
      upperTorsoRef.current.position.y = Math.sin(t * 1.4) * 0.012;
      upperTorsoRef.current.rotation.x = Math.sin(t * 0.9) * 0.018;
    }
    if (headGroupRef.current) {
      const targetYaw = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(mouseX * 0.42, -0.45, 0.45) + Math.sin(t * 0.7) * 0.04;
      const targetPitch = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(-mouseY * 0.22, -0.22, 0.22) + Math.sin(t * 1.1) * 0.025;
      headGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.y,
        targetYaw,
        0.07
      );
      headGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        headGroupRef.current.rotation.x,
        targetPitch,
        0.07
      );
    }
  });

  return (
    <group position={[0, 0.02, 0]}>
      {/* Grounded Legs with heroic athletic stance */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          position={[side * 0.22, 0, 0]}
          rotation={[0, side * -0.14, side * -0.022]}
        >
          {/* Sculpted Foot Assembly */}
          <mesh position={[0, 0.032, 0.06]} material={materials.darkJoint} castShadow>
            <boxGeometry args={[0.17, 0.048, 0.34]} />
          </mesh>
          <mesh position={[0, 0.072, 0.04]} material={materials.ceramic} castShadow>
            <boxGeometry args={[0.16, 0.06, 0.28]} />
          </mesh>
          {/* Toe plate */}
          <mesh
            position={[0, 0.056, 0.19]}
            rotation={[0.2, 0, 0]}
            material={materials.ceramicTrim}
          >
            <boxGeometry args={[0.145, 0.045, 0.12]} />
          </mesh>
          <mesh position={[0, 0.095, 0.145]} material={materials.ledSoft}>
            <boxGeometry args={[0.11, 0.012, 0.018]} />
          </mesh>

          {/* Ankle mechanical drum */}
          <mesh
            position={[0, 0.14, -0.01]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.titanium}
          >
            <cylinderGeometry args={[0.068, 0.068, 0.16, 20]} />
          </mesh>
          <mesh position={[0, 0.15, -0.01]} material={materials.darkJoint}>
            <sphereGeometry args={[0.075, 18, 18]} />
          </mesh>

          {/* Lower Leg / Shin structural shaft + rear hydraulic struts */}
          <mesh position={[0, 0.54, -0.01]} material={materials.carbon}>
            <cylinderGeometry args={[0.088, 0.068, 0.72, 18]} />
          </mesh>
          <mesh position={[side * 0.035, 0.5, -0.075]} rotation={[0.08, 0, 0]} material={materials.titanium}>
            <cylinderGeometry args={[0.016, 0.016, 0.62, 10]} />
          </mesh>
          <mesh position={[side * -0.035, 0.5, -0.075]} rotation={[0.08, 0, 0]} material={materials.titanium}>
            <cylinderGeometry args={[0.016, 0.016, 0.62, 10]} />
          </mesh>

          {/* Beveled ceramic shin greave */}
          <mesh
            geometry={geometries.shinArmorGeo}
            position={[0, 0.55, 0.048]}
            material={materials.ceramic}
            castShadow
          />
          {/* Calf side titanium plates */}
          <mesh position={[side * 0.078, 0.56, -0.005]} material={materials.ceramicTrim}>
            <boxGeometry args={[0.055, 0.48, 0.13]} />
          </mesh>
          {/* Shin LED seam */}
          <mesh position={[side * 0.095, 0.58, 0.035]} material={materials.ledSoft}>
            <boxGeometry args={[0.01, 0.24, 0.016]} />
          </mesh>

          {/* Knee hinge turbine */}
          <mesh
            position={[0, 0.94, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.titanium}
          >
            <cylinderGeometry args={[0.086, 0.086, 0.19, 24]} />
          </mesh>
          <mesh position={[0, 0.94, 0.078]} material={materials.ceramic}>
            <boxGeometry args={[0.14, 0.145, 0.095]} />
          </mesh>
          <mesh position={[0, 0.94, 0.128]} material={materials.led}>
            <boxGeometry args={[0.072, 0.015, 0.012]} />
          </mesh>

          {/* Thigh skeletal shaft */}
          <mesh position={[0, 1.32, 0]} material={materials.darkJoint}>
            <cylinderGeometry args={[0.125, 0.092, 0.68, 20]} />
          </mesh>
          {/* Sculpted beveled thigh ceramic armor */}
          <mesh
            geometry={geometries.thighArmorGeo}
            position={[side * 0.012, 1.32, 0.025]}
            material={materials.ceramic}
            castShadow
          />
          {/* Side hip rotary cap */}
          <mesh
            position={[side * 0.125, 1.56, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.titanium}
          >
            <cylinderGeometry args={[0.078, 0.078, 0.055, 24]} />
          </mesh>
          <mesh
            position={[side * 0.155, 1.56, 0]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.ledSoft}
          >
            <torusGeometry args={[0.042, 0.008, 10, 24]} />
          </mesh>
          {/* Thigh side vertical LED accent */}
          <mesh position={[side * 0.128, 1.32, 0.02]} material={materials.ledSoft}>
            <boxGeometry args={[0.012, 0.24, 0.018]} />
          </mesh>
        </group>
      ))}

      {/* Pelvis / Hip Cradle */}
      <mesh position={[0, 1.66, 0]} material={materials.darkJoint}>
        <cylinderGeometry args={[0.23, 0.18, 0.22, 24]} />
      </mesh>
      <mesh position={[0, 1.69, 0.04]} material={materials.ceramic} castShadow>
        <boxGeometry args={[0.36, 0.16, 0.24]} />
      </mesh>
      <mesh position={[0, 1.67, 0.162]} material={materials.ceramicTrim}>
        <boxGeometry args={[0.14, 0.13, 0.04]} />
      </mesh>

      {/* Waist / Articulated Abdomen Core */}
      <mesh position={[0, 1.9, 0]} material={materials.carbon}>
        <cylinderGeometry args={[0.2, 0.175, 0.34, 24]} />
      </mesh>
      {/* Twin angled waist hydraulic pistons */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={side}
          position={[side * 0.19, 1.89, 0.02]}
          rotation={[0, 0, side * -0.18]}
          material={materials.titanium}
        >
          <cylinderGeometry args={[0.022, 0.022, 0.36, 12]} />
        </mesh>
      ))}
      {/* Layered abdominal armor ribs */}
      {[1.81, 1.9, 1.99].map((yPos, i) => (
        <mesh
          key={yPos}
          position={[0, yPos, 0.115]}
          material={i === 1 ? materials.ceramic : materials.ceramicTrim}
        >
          <boxGeometry args={[0.24 + i * 0.03, 0.055, 0.095]} />
        </mesh>
      ))}

      {/* Upper Torso + Arms + Head (moves gently with breathing) */}
      <group ref={upperTorsoRef}>
        {/* Inner structural chest core */}
        <mesh position={[0, 2.26, -0.02]} material={materials.darkJoint}>
          <cylinderGeometry args={[0.31, 0.21, 0.5, 24]} />
        </mesh>

        {/* Sculpted Beveled Ceramic Chest Plate */}
        <mesh
          geometry={geometries.chestPlateGeo}
          position={[0, 2.29, 0.1]}
          scale={[1.05, 1.0, 0.95]}
          material={materials.ceramic}
          castShadow
        />

        {/* Shoulder / Collarbone Bridge Armor */}
        <mesh position={[0, 2.5, 0.01]} material={materials.ceramicTrim}>
          <boxGeometry args={[0.56, 0.09, 0.28]} />
        </mesh>

        {/* Back Dorsal Reactor Shell */}
        <mesh position={[0, 2.28, -0.16]} material={materials.ceramic} castShadow>
          <boxGeometry args={[0.5, 0.42, 0.2]} />
        </mesh>
        <mesh position={[0, 2.28, -0.268]} material={materials.ledSoft}>
          <boxGeometry args={[0.03, 0.28, 0.016]} />
        </mesh>

        {/* Central Chest Core Turbine (inspired by robot.jpeg) */}
        <group position={[0, 2.28, 0.238]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.darkJoint}>
            <cylinderGeometry args={[0.105, 0.115, 0.04, 32]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.015]} material={materials.titanium}>
            <torusGeometry args={[0.088, 0.016, 12, 32]} />
          </mesh>
          <mesh position={[0, 0, 0.024]} material={materials.led}>
            <torusGeometry args={[0.062, 0.012, 12, 32]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]} material={materials.led}>
            <cylinderGeometry args={[0.028, 0.028, 0.018, 24]} />
          </mesh>
        </group>

        {/* Subtle chest accent line seams */}
        {([-1, 1] as const).map((side) => (
          <mesh
            key={side}
            position={[side * 0.21, 2.38, 0.218]}
            rotation={[0, side * -0.22, side * 0.22]}
            material={materials.ledSoft}
          >
            <boxGeometry args={[0.14, 0.012, 0.012]} />
          </mesh>
        ))}

        {/* Neck Collar & Articulated Cervical Spine */}
        <mesh position={[0, 2.55, 0]} material={materials.titanium}>
          <cylinderGeometry args={[0.14, 0.19, 0.075, 24]} />
        </mesh>
        <mesh position={[0, 2.65, -0.01]} material={materials.darkJoint}>
          <cylinderGeometry args={[0.072, 0.086, 0.18, 18]} />
        </mesh>
        <mesh geometry={geometries.cableGeoL} material={materials.carbon} />
        <mesh geometry={geometries.cableGeoR} material={materials.carbon} />

        {/* Cursor-Tracking Sculpted Head & Optical Eyes */}
        <group ref={headGroupRef} position={[0, 2.86, 0.015]}>
          {/* Main ceramic cranium */}
          <mesh
            geometry={geometries.headGeo}
            scale={[0.96, 1.0, 1.08]}
            material={materials.ceramic}
            castShadow
          />

          {/* Top cranial seam ridge */}
          <mesh position={[0, 0.22, -0.02]} material={materials.ceramicTrim}>
            <boxGeometry args={[0.06, 0.045, 0.22]} />
          </mesh>

          {/* Recessed dark optical face mask */}
          <mesh position={[0, 0.01, 0.108]} scale={[0.82, 0.72, 0.65]} material={materials.visor}>
            <sphereGeometry args={[0.175, 28, 22]} />
          </mesh>

          {/* Chin ceramic jaw guard */}
          <mesh position={[0, -0.115, 0.13]} material={materials.ceramic}>
            <boxGeometry args={[0.11, 0.075, 0.085]} />
          </mesh>

          {/* Detailed Dual Optical Camera-Iris Eyes (inspired by robot.jpeg) */}
          {([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.058, 0.032, 0.212]}>
              {/* Outer titanium socket */}
              <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.titanium}>
                <cylinderGeometry args={[0.034, 0.036, 0.02, 24]} />
              </mesh>
              {/* Dark recessed lens cavity */}
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.008]} material={materials.visor}>
                <cylinderGeometry args={[0.026, 0.026, 0.014, 24]} />
              </mesh>
              {/* Glowing LED iris ring */}
              <mesh position={[0, 0, 0.016]} material={materials.led}>
                <torusGeometry args={[0.019, 0.0055, 10, 24]} />
              </mesh>
              {/* Inner pupil pin-light */}
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.015]} material={materials.led}>
                <cylinderGeometry args={[0.006, 0.006, 0.008, 16]} />
              </mesh>
            </group>
          ))}

          {/* Side Ear Turbine Pods */}
          {([-1, 1] as const).map((side) => (
            <group key={side} position={[side * 0.162, 0.015, -0.01]}>
              <mesh rotation={[0, 0, Math.PI / 2]} material={materials.titanium}>
                <cylinderGeometry args={[0.074, 0.074, 0.055, 28]} />
              </mesh>
              <mesh
                position={[side * 0.025, 0, 0]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.darkJoint}
              >
                <cylinderGeometry args={[0.052, 0.052, 0.02, 24]} />
              </mesh>
              <mesh
                position={[side * 0.036, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                material={materials.led}
              >
                <torusGeometry args={[0.032, 0.0065, 10, 28]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Left & Right Sculpted Mechanical Arms */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            position={[side * 0.43, 2.41, 0]}
            rotation={[0.08, side * -0.1, side * 0.24]}
          >
            {/* Shoulder mechanical ball joint */}
            <mesh material={materials.darkJoint}>
              <sphereGeometry args={[0.115, 20, 20]} />
            </mesh>
            {/* Curved ceramic shoulder pauldron */}
            <mesh
              geometry={geometries.pauldronGeo}
              position={[side * 0.045, 0.03, 0]}
              rotation={[0, 0, side * -0.45]}
              scale={[1.05, 0.92, 1.05]}
              material={materials.ceramic}
              castShadow
            />
            <mesh
              position={[side * 0.135, 0.06, 0]}
              rotation={[0, 0, side * -0.45]}
              material={materials.ledSoft}
            >
              <boxGeometry args={[0.015, 0.11, 0.08]} />
            </mesh>

            {/* Upper arm shaft */}
            <mesh position={[0, -0.26, 0]} material={materials.carbon}>
              <cylinderGeometry args={[0.072, 0.062, 0.44, 18]} />
            </mesh>
            <mesh position={[side * 0.025, -0.24, 0.015]} material={materials.ceramic} castShadow>
              <cylinderGeometry args={[0.075, 0.064, 0.3, 18]} />
            </mesh>
            <mesh position={[side * 0.072, -0.24, 0.01]} material={materials.titanium}>
              <boxGeometry args={[0.032, 0.24, 0.08]} />
            </mesh>

            {/* Elbow Hinge & Forearm */}
            <group position={[0, -0.5, 0.015]} rotation={[-0.38, side * 0.12, side * -0.12]}>
              <mesh
                rotation={[0, 0, Math.PI / 2]}
                material={materials.titanium}
              >
                <cylinderGeometry args={[0.062, 0.062, 0.13, 20]} />
              </mesh>
              <mesh position={[0, -0.23, 0]} material={materials.darkJoint}>
                <cylinderGeometry args={[0.06, 0.048, 0.4, 18]} />
              </mesh>
              {/* Forearm sculpted tapered ceramic gauntlet */}
              <mesh position={[side * 0.012, -0.21, 0.016]} material={materials.ceramic} castShadow>
                <cylinderGeometry args={[0.068, 0.05, 0.34, 24]} />
              </mesh>
              <mesh position={[side * 0.066, -0.21, 0.016]} material={materials.led}>
                <boxGeometry args={[0.01, 0.18, 0.016]} />
              </mesh>
              {/* Wrist & Articulated Hand */}
              <mesh position={[0, -0.43, 0.01]} material={materials.titanium}>
                <cylinderGeometry args={[0.042, 0.038, 0.06, 16]} />
              </mesh>
              <mesh position={[0, -0.495, 0.012]} material={materials.darkJoint}>
                <boxGeometry args={[0.078, 0.105, 0.062]} />
              </mesh>
              <mesh position={[0, -0.485, 0.044]} material={materials.ceramicTrim}>
                <boxGeometry args={[0.068, 0.068, 0.018]} />
              </mesh>
              {/* Subtle finger tips */}
              {[-0.024, -0.008, 0.008, 0.024].map((xOff) => (
                <mesh key={xOff} position={[xOff, -0.565, 0.018]} material={materials.titanium}>
                  <boxGeometry args={[0.011, 0.055, 0.016]} />
                </mesh>
              ))}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

function PlatformAndBeams({
  accentColor,
  accentBright,
  reducedMotion,
}: {
  accentColor: string;
  accentBright: string;
  reducedMotion: boolean;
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
    if (!reducedMotion) {
      if (segRingRef.current) segRingRef.current.rotation.y += delta * 0.24;
      if (hudFloorRef.current) hudFloorRef.current.rotation.z -= delta * 0.1;
      beamShaderMat.uniforms.uTime.value = t;
      if (pulseRingRef.current) {
        const phase = (t * 0.35) % 1;
        const scale = 0.72 + phase * 0.85;
        pulseRingRef.current.scale.set(scale, scale, 1);
        pulseRingMat.opacity = (1 - phase) * 0.38;
      }
    }
  });

  const segmentIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <group position={[0, -0.02, 0]}>
      {/* Top brushed obsidian pedestal tier */}
      <mesh position={[0, -0.04, 0]} material={deckMat} receiveShadow>
        <cylinderGeometry args={[1.34, 1.44, 0.11, 72]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={neonMat}>
        <torusGeometry args={[1.3, 0.016, 12, 96]} />
      </mesh>

      {/* Holographic rotating floor HUD graphic */}
      <mesh
        ref={hudFloorRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.024, 0]}
        material={hudFloorMat}
      >
        <planeGeometry args={[2.8, 2.8]} />
      </mesh>

      {/* Middle stepped titanium tier */}
      <mesh position={[0, -0.16, 0]} material={trimMat}>
        <cylinderGeometry args={[1.64, 1.78, 0.13, 72]} />
      </mesh>

      {/* Rotating illuminated indicator dashes on middle tier */}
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

      {/* Base wide pedestal tier */}
      <mesh position={[0, -0.27, 0]} material={deckMat}>
        <cylinderGeometry args={[1.95, 2.1, 0.1, 72]} />
      </mesh>

      {/* Outer concentric glowing floor rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.31, 0]} material={neonMat}>
        <torusGeometry args={[2.32, 0.011, 12, 128]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.31, 0]} material={glowMat}>
        <torusGeometry args={[2.72, 0.01, 12, 128]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.315, 0]} material={glowMat}>
        <ringGeometry args={[1.85, 3.0, 64]} />
      </mesh>

      {/* Subtle expanding energy pulse ring */}
      <mesh
        ref={pulseRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.3, 0]}
        material={pulseRingMat}
      >
        <ringGeometry args={[1.95, 2.02, 72]} />
      </mesh>

      {/* Dual layered volumetric vertical energy beams */}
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
}: RobotSceneProps) {
  const robotGroupRef = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (robotGroupRef.current) {
      // Smooth idle showcase sway + subtle cursor yaw influence (always keeps front visible)
      const idleSway = reducedMotion ? 0 : Math.sin(t * 0.42) * 0.34;
      const cursorYaw = reducedMotion ? 0 : mouseX * 0.24;
      const targetRotY = idleSway + cursorYaw;
      robotGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        robotGroupRef.current.rotation.y,
        targetRotY,
        0.045
      );
      robotGroupRef.current.position.y = reducedMotion ? 0 : Math.sin(t * 1.35) * 0.018;
    }

    // Level symmetrical camera framing so back holographic ring sits perfectly centered behind robot
    const isNarrow = size.width < 640;
    const isTablet = size.width < 1024;
    const baseZ = isNarrow ? 7.8 : isTablet ? 7.1 : 6.45;
    const targetX = reducedMotion ? 0 : mouseX * 0.28;
    const targetY = reducedMotion ? 1.86 : 1.86 + mouseY * 0.14;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.045);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.045);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, 0.08);
    camera.lookAt(0, 1.84, 0);
  });

  return (
    <>
      <fog attach="fog" args={["#03060a", 8.5, 18]} />

      {/* Studio Softbox HDR Environment for Realistic Ceramic & Titanium Reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f1f5f9"
          scale={[7, 3.5, 1]}
          position={[2, 6, 3]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#dbeafe"
          scale={[4, 8, 1]}
          position={[-5, 2.5, 1]}
          rotation={[0, Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#fef3c7"
          scale={[4, 7, 1]}
          position={[5, 2, 2]}
          rotation={[0, -Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.6}
          color="#ffffff"
          scale={6}
          position={[0, 3, -5]}
        />
      </Environment>

      {/* Cinematic Rim-Driven Studio Lighting */}
      <ambientLight intensity={0.2} color="#cbd5e1" />
      <directionalLight
        position={[3.8, 5.2, 3.4]}
        intensity={1.95}
        color="#f8f5ef"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-4.2, 3.6, -1.5]} intensity={2.4} color={accentBright} />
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
      />

      <group ref={robotGroupRef} scale={1.16}>
        <Suspense
          fallback={
            <SculptedHumanoidRobot
              accentColor={accentColor}
              accentBright={accentBright}
              mouseX={mouseX}
              mouseY={mouseY}
              reducedMotion={reducedMotion}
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
