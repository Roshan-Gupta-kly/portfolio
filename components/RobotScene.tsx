"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { RotatingRing } from "@/components/RotatingRing";
import { ParticleEffects } from "@/components/ParticleEffects";

interface RobotSceneProps {
  accentColor: string;
  mouseX: number;
  mouseY: number;
  hasCustomModel: boolean;
  reducedMotion: boolean;
}

function CustomGLBRobot({ accentColor }: { accentColor: string }) {
  const { scene } = useGLTF("/models/robot.glb");

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        if (obj.material.emissiveIntensity > 0.2) {
          obj.material.emissive.set(accentColor);
        }
      }
    });
  }, [scene, accentColor]);

  return <primitive object={scene} position={[0, 0, 0]} scale={1.15} />;
}

function ProceduralHumanoidRobot({ accentColor }: { accentColor: string }) {
  const armorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#e8e4e4",
        metalness: 0.28,
        roughness: 0.34,
      }),
    []
  );

  const armorTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#cfcbcb",
        metalness: 0.42,
        roughness: 0.38,
      }),
    []
  );

  const jointMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#111114",
        metalness: 0.72,
        roughness: 0.42,
      }),
    []
  );

  const visorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#09090b",
        metalness: 0.9,
        roughness: 0.14,
      }),
    []
  );

  const accentGlowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
      }),
    []
  );

  useEffect(() => {
    accentGlowMat.color.set(accentColor);
  }, [accentColor, accentGlowMat]);

  useEffect(() => {
    return () => {
      armorMat.dispose();
      armorTrimMat.dispose();
      jointMat.dispose();
      visorMat.dispose();
      accentGlowMat.dispose();
    };
  }, [armorMat, armorTrimMat, jointMat, visorMat, accentGlowMat]);

  return (
    <group position={[0, 0.02, 0]}>
      {/* Left & Right Legs (heroic slight stance) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          position={[side * 0.24, 0, 0]}
          rotation={[0, side * -0.1, side * -0.025]}
        >
          {/* Foot */}
          <mesh position={[0, 0.07, 0.08]} material={armorMat}>
            <boxGeometry args={[0.19, 0.12, 0.36]} />
          </mesh>
          <mesh position={[0, 0.03, 0.07]} material={jointMat}>
            <boxGeometry args={[0.2, 0.05, 0.38]} />
          </mesh>
          <mesh position={[0, 0.11, 0.16]} material={accentGlowMat}>
            <boxGeometry args={[0.13, 0.016, 0.02]} />
          </mesh>

          {/* Ankle joint */}
          <mesh position={[0, 0.18, 0]} material={jointMat}>
            <sphereGeometry args={[0.095, 16, 16]} />
          </mesh>

          {/* Lower leg / shin */}
          <mesh position={[0, 0.56, 0]} material={jointMat}>
            <cylinderGeometry args={[0.1, 0.085, 0.72, 16]} />
          </mesh>
          <mesh position={[0, 0.58, 0.06]} material={armorMat}>
            <boxGeometry args={[0.19, 0.62, 0.14]} />
          </mesh>
          <mesh position={[side * 0.06, 0.54, 0.0]} material={armorTrimMat}>
            <boxGeometry args={[0.08, 0.54, 0.17]} />
          </mesh>

          {/* Knee armor */}
          <mesh position={[0, 0.94, 0.07]} material={armorMat}>
            <boxGeometry args={[0.17, 0.16, 0.14]} />
          </mesh>
          <mesh position={[0, 0.94, 0]} material={jointMat}>
            <sphereGeometry args={[0.105, 16, 16]} />
          </mesh>
          <mesh position={[0, 0.94, 0.145]} material={accentGlowMat}>
            <boxGeometry args={[0.09, 0.02, 0.015]} />
          </mesh>

          {/* Thigh */}
          <mesh position={[0, 1.32, 0]} material={jointMat}>
            <cylinderGeometry args={[0.145, 0.11, 0.68, 16]} />
          </mesh>
          <mesh position={[side * 0.02, 1.33, 0.035]} material={armorMat}>
            <boxGeometry args={[0.24, 0.58, 0.22]} />
          </mesh>
          <mesh position={[side * 0.13, 1.36, 0]} material={accentGlowMat}>
            <boxGeometry args={[0.016, 0.28, 0.03]} />
          </mesh>
        </group>
      ))}

      {/* Pelvis / Hips */}
      <mesh position={[0, 1.69, 0]} material={jointMat}>
        <cylinderGeometry args={[0.28, 0.22, 0.24, 16]} />
      </mesh>
      <mesh position={[0, 1.72, 0.06]} material={armorMat}>
        <boxGeometry args={[0.42, 0.18, 0.26]} />
      </mesh>

      {/* Abdomen / Spine core */}
      <mesh position={[0, 1.94, 0]} material={jointMat}>
        <cylinderGeometry args={[0.24, 0.2, 0.34, 16]} />
      </mesh>
      {[1.86, 1.96, 2.06].map((yPos) => (
        <mesh key={yPos} position={[0, yPos, 0.08]} material={armorTrimMat}>
          <boxGeometry args={[0.3, 0.06, 0.14]} />
        </mesh>
      ))}

      {/* Chest / Upper Torso */}
      <mesh position={[0, 2.28, 0]} material={jointMat}>
        <cylinderGeometry args={[0.34, 0.24, 0.52, 20]} />
      </mesh>
      {/* Front armored chestplate */}
      <mesh position={[0, 2.31, 0.11]} material={armorMat}>
        <boxGeometry args={[0.64, 0.44, 0.26]} />
      </mesh>
      {/* Angled upper pec plates */}
      <mesh position={[-0.18, 2.36, 0.22]} rotation={[0.08, 0.16, 0]} material={armorMat}>
        <boxGeometry args={[0.26, 0.22, 0.1]} />
      </mesh>
      <mesh position={[0.18, 2.36, 0.22]} rotation={[0.08, -0.16, 0]} material={armorMat}>
        <boxGeometry args={[0.26, 0.22, 0.1]} />
      </mesh>
      {/* Back reactor shell */}
      <mesh position={[0, 2.3, -0.17]} material={armorMat}>
        <boxGeometry args={[0.56, 0.44, 0.24]} />
      </mesh>
      <mesh position={[0, 2.32, -0.3]} material={accentGlowMat}>
        <boxGeometry args={[0.16, 0.025, 0.02]} />
      </mesh>
      {/* Glowing chest core line */}
      <mesh position={[0, 2.33, 0.275]} material={accentGlowMat}>
        <boxGeometry args={[0.18, 0.025, 0.02]} />
      </mesh>
      <mesh position={[0, 2.23, 0.25]} material={accentGlowMat}>
        <octahedronGeometry args={[0.04, 0]} />
      </mesh>

      {/* Collar & Neck */}
      <mesh position={[0, 2.57, 0]} material={armorTrimMat}>
        <cylinderGeometry args={[0.18, 0.24, 0.09, 16]} />
      </mesh>
      <mesh position={[0, 2.66, 0]} material={jointMat}>
        <cylinderGeometry args={[0.1, 0.11, 0.18, 16]} />
      </mesh>

      {/* Head / Helmet */}
      <group position={[0, 2.91, 0.01]}>
        <mesh material={armorMat}>
          <sphereGeometry args={[0.23, 28, 24]} />
        </mesh>
        {/* Helmet crown crest */}
        <mesh position={[0, 0.11, -0.02]} material={armorTrimMat}>
          <boxGeometry args={[0.16, 0.12, 0.34]} />
        </mesh>
        {/* Curved dark visor */}
        <mesh position={[0, 0.01, 0.12]} scale={[0.92, 0.7, 0.85]} material={visorMat}>
          <sphereGeometry args={[0.19, 24, 18]} />
        </mesh>
        {/* Glowing theme optic strip */}
        <mesh position={[0, 0.035, 0.268]} material={accentGlowMat}>
          <boxGeometry args={[0.24, 0.028, 0.025]} />
        </mesh>
        {/* Side ear pods */}
        {([-1, 1] as const).map((side) => (
          <group key={side} position={[side * 0.215, 0.0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={armorTrimMat}>
              <cylinderGeometry args={[0.078, 0.078, 0.07, 16]} />
            </mesh>
            <mesh
              position={[side * 0.036, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={accentGlowMat}
            >
              <cylinderGeometry args={[0.026, 0.026, 0.012, 16]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Left & Right Arms */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          position={[side * 0.45, 2.42, 0]}
          rotation={[0.06, 0, side * 0.17]}
        >
          {/* Shoulder joint & pauldron */}
          <mesh material={jointMat}>
            <sphereGeometry args={[0.13, 16, 16]} />
          </mesh>
          <mesh position={[side * 0.04, 0.05, 0]} material={armorMat}>
            <boxGeometry args={[0.22, 0.2, 0.24]} />
          </mesh>
          <mesh position={[side * 0.15, 0.05, 0]} material={accentGlowMat}>
            <boxGeometry args={[0.016, 0.1, 0.09]} />
          </mesh>

          {/* Upper arm */}
          <mesh position={[0, -0.27, 0]} material={jointMat}>
            <cylinderGeometry args={[0.082, 0.072, 0.46, 16]} />
          </mesh>
          <mesh position={[side * 0.02, -0.25, 0.02]} material={armorMat}>
            <boxGeometry args={[0.14, 0.34, 0.15]} />
          </mesh>

          {/* Elbow */}
          <group position={[0, -0.52, 0.02]} rotation={[-0.22, 0, side * -0.08]}>
            <mesh material={jointMat}>
              <sphereGeometry args={[0.078, 14, 14]} />
            </mesh>
            {/* Forearm */}
            <mesh position={[0, -0.24, 0]} material={jointMat}>
              <cylinderGeometry args={[0.07, 0.058, 0.42, 16]} />
            </mesh>
            <mesh position={[side * 0.01, -0.22, 0.02]} material={armorMat}>
              <boxGeometry args={[0.13, 0.34, 0.14]} />
            </mesh>
            <mesh position={[side * 0.078, -0.22, 0.02]} material={accentGlowMat}>
              <boxGeometry args={[0.014, 0.2, 0.02]} />
            </mesh>
            {/* Hand */}
            <mesh position={[0, -0.49, 0.01]} material={jointMat}>
              <boxGeometry args={[0.09, 0.14, 0.075]} />
            </mesh>
            <mesh position={[0, -0.48, 0.05]} material={armorTrimMat}>
              <boxGeometry args={[0.08, 0.08, 0.02]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

function PlatformAndBeams({
  accentColor,
  reducedMotion,
}: {
  accentColor: string;
  reducedMotion: boolean;
}) {
  const segRingRef = useRef<THREE.Group>(null);

  const deckMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0b0b0d",
        metalness: 0.82,
        roughness: 0.28,
      }),
    []
  );

  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#18181c",
        metalness: 0.88,
        roughness: 0.22,
      }),
    []
  );

  const neonMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.95,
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

  const beamShaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(accentColor) },
          uOpacity: { value: 0.32 },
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
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float verticalFade = pow(1.0 - vUv.y, 1.85);
            float streak = 0.65 + 0.35 * sin(vUv.x * 62.8318);
            float alpha = verticalFade * streak * uOpacity;
            gl_FragColor = vec4(uColor * 1.4, alpha);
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
    neonMat.color.set(accentColor);
    glowMat.color.set(accentColor);
    beamShaderMat.uniforms.uColor.value.set(accentColor);
  }, [accentColor, neonMat, glowMat, beamShaderMat]);

  useEffect(() => {
    return () => {
      deckMat.dispose();
      trimMat.dispose();
      neonMat.dispose();
      glowMat.dispose();
      beamShaderMat.dispose();
    };
  }, [deckMat, trimMat, neonMat, glowMat, beamShaderMat]);

  useFrame((_, delta) => {
    if (segRingRef.current && !reducedMotion) {
      segRingRef.current.rotation.y += delta * 0.28;
    }
  });

  const segmentIndices = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <group position={[0, -0.04, 0]}>
      {/* Top platform tier */}
      <mesh position={[0, -0.04, 0]} material={deckMat}>
        <cylinderGeometry args={[1.38, 1.46, 0.12, 64]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.024, 0]} material={neonMat}>
        <torusGeometry args={[1.32, 0.02, 12, 96]} />
      </mesh>

      {/* Inner radial glowing core disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} material={glowMat}>
        <ringGeometry args={[0.15, 1.28, 64]} />
      </mesh>

      {/* Middle stepped tier */}
      <mesh position={[0, -0.17, 0]} material={trimMat}>
        <cylinderGeometry args={[1.66, 1.78, 0.14, 64]} />
      </mesh>

      {/* Rotating segmented neon dashes around middle bevel */}
      <group ref={segRingRef} position={[0, -0.14, 0]}>
        {segmentIndices.map((idx) => {
          const angle = (idx / segmentIndices.length) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 1.71, 0, Math.sin(angle) * 1.71]}
              rotation={[0, -angle + Math.PI / 2, 0]}
              material={neonMat}
            >
              <boxGeometry args={[0.32, 0.03, 0.04]} />
            </mesh>
          );
        })}
      </group>

      {/* Base floor tier */}
      <mesh position={[0, -0.29, 0]} material={deckMat}>
        <cylinderGeometry args={[1.95, 2.08, 0.1, 64]} />
      </mesh>

      {/* Outer concentric floor rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.33, 0]} material={neonMat}>
        <torusGeometry args={[2.35, 0.012, 12, 128]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.33, 0]} material={neonMat}>
        <torusGeometry args={[2.75, 0.008, 12, 128]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.335, 0]} material={glowMat}>
        <ringGeometry args={[1.9, 2.95, 64]} />
      </mesh>

      {/* Upward volumetric light beams */}
      <mesh position={[0, 1.25, 0]} material={beamShaderMat}>
        <cylinderGeometry args={[1.18, 1.32, 2.5, 48, 1, true]} />
      </mesh>
      <mesh position={[0, 1.05, 0]} material={beamShaderMat}>
        <cylinderGeometry args={[0.82, 0.96, 2.1, 40, 1, true]} />
      </mesh>
    </group>
  );
}

function SceneContent({
  accentColor,
  mouseX,
  mouseY,
  hasCustomModel,
  reducedMotion,
}: RobotSceneProps) {
  const robotGroupRef = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  useEffect(() => {
    if (robotGroupRef.current) {
      robotGroupRef.current.rotation.y = 0.22;
    }
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (robotGroupRef.current && !reducedMotion) {
      robotGroupRef.current.rotation.y += delta * 0.42;
      robotGroupRef.current.position.y = Math.sin(t * 1.45) * 0.035;
    }

    // Subtle damped camera parallax + responsive mobile framing
    const isNarrow = size.width < 640;
    const baseZ = isNarrow ? 8.2 : 7.35;
    const targetX = reducedMotion ? 0 : mouseX * 0.42;
    const targetY = reducedMotion ? 1.95 : 1.95 + mouseY * 0.22;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, 0.08);
    camera.lookAt(0, 1.78, 0);
  });

  return (
    <>
      <color attach="background" args={["#050505"]} />
      <fog attach="fog" args={["#050505", 7, 16]} />

      {/* Crisp neutral rim/key lights + theme accent fill */}
      <ambientLight intensity={0.48} color="#f5f2f2" />
      <directionalLight position={[3, 5, 4]} intensity={2.1} color="#f5f2f2" />
      <directionalLight position={[-3.5, 4, -2]} intensity={1.3} color={accentColor} />
      <pointLight position={[0, 0.6, 1.2]} intensity={6.5} distance={7} color={accentColor} />
      <pointLight position={[0, 3.2, -1.2]} intensity={5.0} distance={8} color={accentColor} />

      <RotatingRing accentColor={accentColor} reducedMotion={reducedMotion} />
      <ParticleEffects accentColor={accentColor} reducedMotion={reducedMotion} />
      <PlatformAndBeams accentColor={accentColor} reducedMotion={reducedMotion} />

      <group ref={robotGroupRef}>
        <Suspense fallback={<ProceduralHumanoidRobot accentColor={accentColor} />}>
          {hasCustomModel ? (
            <CustomGLBRobot accentColor={accentColor} />
          ) : (
            <ProceduralHumanoidRobot accentColor={accentColor} />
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
        dpr={[1, 2]}
        camera={{ position: [0, 1.85, 6.2], fov: 40, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
}
