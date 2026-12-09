import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Mesh, Group, Vector3, CylinderGeometry, TorusGeometry, BoxGeometry, PlaneGeometry, SphereGeometry, CircleGeometry } from 'three';
import { Text, Float, RoundedBox, Billboard, Sparkles, MeshTransmissionMaterial } from '@react-three/drei';
import { playHoverSound, playClickSound, playTypeSound } from '../../utils/soundEngine';
import SectionTitle3D from './SectionTitle3D';

const _brainScaleVec = new Vector3();
const _phoneScaleVec = new Vector3();

// Helper for hover events
const useHoverDispatcher = (isHovered: boolean) => {
    useEffect(() => {
        if (isHovered) {
            window.dispatchEvent(new Event('cursor-hover-start'));
        } else {
            window.dispatchEvent(new Event('cursor-hover-end'));
        }
    }, [isHovered]);
};

export const ResumePaper: React.FC = () => {
  const [hovered, setHover] = useState(false);
  useHoverDispatcher(hovered);

  // Memoize geometries and dispose on unmount
  const stackGeo = useMemo(() => new BoxGeometry(0.62, 0.02, 0.87), []);
  const topGeo = useMemo(() => new BoxGeometry(0.6, 0.01, 0.85), []);
  const planeGeo = useMemo(() => new PlaneGeometry(0.45, 0.5), []);
  const iconGeo = useMemo(() => new PlaneGeometry(0.12, 0.12), []);
  const liftRef = useRef<Group>(null);

  useEffect(() => {
    return () => {
      stackGeo.dispose();
      topGeo.dispose();
      planeGeo.dispose();
      iconGeo.dispose();
    };
  }, [stackGeo, topGeo, planeGeo, iconGeo]);

  // Hovering lifts the sheet and tips it toward the viewer.
  useFrame(() => {
    const group = liftRef.current;
    if (!group) return;
    group.position.y += ((hovered ? 0.18 : 0) - group.position.y) * 0.12;
    group.rotation.x += ((hovered ? 0.7 : 0) - group.rotation.x) * 0.12;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    playClickSound();
    const link = document.createElement('a');
    link.href = 'https://luismartinez.dev/cv.pdf';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <group>
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
        <group 
          ref={liftRef}
          onClick={handleClick}
          onPointerOver={() => { setHover(true); playHoverSound(); }}
          onPointerOut={() => setHover(false)}
        >
          {/* Paper Stack Effect */}
          <mesh position={[0, -0.01, 0]} geometry={stackGeo}>
            <meshStandardMaterial color="#d1d5db" />
          </mesh>
          <mesh geometry={topGeo}>
            <meshStandardMaterial color={hovered ? "#ffffff" : "#f3f4f6"} />
          </mesh>
          
          <mesh position={[0, 0.011, 0.05]} rotation={[-Math.PI / 2, 0, 0]} geometry={planeGeo}>
             <meshBasicMaterial color="#e5e7eb" transparent opacity={0.6} />
          </mesh>

          {/* Icon/Profile Pic Placeholder */}
          <mesh position={[-0.18, 0.012, -0.3]} rotation={[-Math.PI / 2, 0, 0]} geometry={iconGeo}>
             <meshBasicMaterial color="#3b82f6" />
          </mesh>
        </group>
      </Float>
    </group>
  );
};

const SparkleSteam = () => (
    <group position={[0, 0.25, 0]}>
        <Sparkles count={5} scale={[0.1, 0.3, 0.1]} size={2} speed={0.8} opacity={0.3} color="#aaa" noise={0.5} />
    </group>
)

export const CoffeeMug: React.FC = () => {
  const [hovered, setHover] = useState(false);
  
  useHoverDispatcher(hovered);

  // Memoize geometries with reduced segments and dispose on unmount
  const mugGeo = useMemo(() => new CylinderGeometry(0.14, 0.12, 0.35, 16), []);
  const coffeeGeo = useMemo(() => new CircleGeometry(0.12, 16), []);
  const handleGeo = useMemo(() => new TorusGeometry(0.09, 0.025, 6, 12, Math.PI), []);
  const mugRef = useRef<Group>(null);
  const spinTarget = useRef(0);

  useEffect(() => {
    return () => {
      mugGeo.dispose();
      coffeeGeo.dispose();
      handleGeo.dispose();
    };
  }, [mugGeo, coffeeGeo, handleGeo]);

  // Hovering lifts the mug; a click spins it once.
  useFrame(() => {
    const group = mugRef.current;
    if (!group) return;
    group.position.y += ((hovered ? 0.12 : 0) - group.position.y) * 0.12;
    group.rotation.y += (spinTarget.current - group.rotation.y) * 0.08;
  });

  return (
    <group>
       <Float speed={2} rotationIntensity={0.5} floatIntensity={0.4}>
        <group
          ref={mugRef}
          onClick={(e) => {
            e.stopPropagation();
            playClickSound();
            spinTarget.current += Math.PI * 2;
          }}
          onPointerOver={() => { setHover(true); playHoverSound(); }}
          onPointerOut={() => setHover(false)}
        >
          {/* Mug Base */}
          <mesh position={[0, 0.15, 0]} geometry={mugGeo}>
            <meshStandardMaterial color="#1f2937" roughness={0.3} metalness={0.8} />
          </mesh>
          {/* Coffee Surface */}
          <mesh position={[0, 0.31, 0]} rotation={[-Math.PI/2, 0, 0]} geometry={coffeeGeo}>
             <meshStandardMaterial color="#3c2f2f" roughness={0.2} emissive="#3c2f2f" emissiveIntensity={0.2} />
          </mesh>
          {/* Handle */}
          <mesh position={[0.14, 0.15, 0]} rotation={[0, 0, -Math.PI/2]} geometry={handleGeo}>
            <meshStandardMaterial color="#1f2937" metalness={0.8} />
          </mesh>
          
          <SparkleSteam />
        </group>
       </Float>
    </group>
  );
};

interface TechOrbitProps {
  active: boolean;
  hovered: boolean;
}

interface TechItemProps {
  index: number;
  total: number;
  tech: { label: string; color: string };
  active: boolean;
  parentHovered: boolean;
}

const TechItem: React.FC<TechItemProps> = ({ index, total, tech, active, parentHovered }) => {
  const ref = useRef<Group>(null);

  // OPTIMIZATION: Use useMemo to prevent creating new objects on every render
  const vec = useMemo(() => new Vector3(), []);
  const sphereGeo = useMemo(() => new SphereGeometry(0.12, 16, 16), []);
  const ringGeo = useMemo(() => new TorusGeometry(0.15, 0.01, 8, 24), []);

  useEffect(() => {
    return () => {
      sphereGeo.dispose();
      ringGeo.dispose();
    };
  }, [sphereGeo, ringGeo]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    const show = active || parentHovered;
    const targetScale = show ? 1 : 0;
    ref.current.scale.lerp(vec.set(targetScale, targetScale, targetScale), 0.1);

    if (active) {
      const angleStep = 0.5; 
      const startAngle = -((total - 1) * angleStep) / 2;
      const angle = startAngle + index * angleStep;
      const radius = 1.6;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius * 0.5 - 1.2; 
      const y = 1.2; 
      ref.current.position.lerp(vec.set(x, y, z), 0.08);
    } else {
      const speed = 0.5;
      const radius = 2.0;
      const yOffset = Math.sin(t * 0.5 + index) * 0.2; 
      const angle = (index / total) * Math.PI * 2 + t * speed;
      ref.current.position.lerp(vec.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius), 0.05);
    }
  });

  return (
    <group ref={ref}>
      <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
        <Float speed={ active ? 2 : 0} rotationIntensity={0.2} floatIntensity={0.2}>
          <mesh position={[0, 0.15, 0]} geometry={sphereGeo}>
            <meshStandardMaterial color="#334155" roughness={0.28} metalness={0.82} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={ringGeo}>
            <meshBasicMaterial color={tech.color} toneMapped={false} />
          </mesh>
          <Text
            position={[0, -0.1, 0]}
            fontSize={0.155}
            fontWeight={700}
            letterSpacing={0.08}
            sdfGlyphSize={128}
            color="#f8fafc"
            strokeWidth={0.0035}
            strokeColor={tech.color}
            strokeOpacity={0.85}
            outlineWidth={0.02}
            outlineColor={tech.color}
            outlineBlur={0.014}
            outlineOpacity={0.45}
            anchorX="center"
            anchorY="top"
          >
            {tech.label}
          </Text>
        </Float>
      </Billboard>
    </group>
  );
};

export const TechOrbit: React.FC<TechOrbitProps> = ({ active, hovered }) => {
  const techs = useMemo(() => [
    { label: "React", color: "#00E5FF" },
    { label: "TypeScript", color: "#38BDF8" },
    { label: "Next.js", color: "#F8FAFC" },
    { label: "Three.js", color: "#10B981" },
    { label: "Gemini AI", color: "#C084FC" },
  ], []);

  return (
    <group position={[0, 0.5, 0]}>
      {techs.map((tech, i) => (
        <TechItem key={i} index={i} total={techs.length} tech={tech} active={active} parentHovered={hovered} />
      ))}
    </group>
  );
};

// All three section labels share one height and depth, so they sit on a
// single line from the home camera.
const LABEL_Y = 1.75;
const LABEL_Z = 0.5;
const LID_CLOSED = Math.PI / 2 - 0.05;
const BRAIN_Y = 0.55;
const PHONE_Y = 0.5;

interface LaptopProps {
  onClick: () => void;
  active: boolean;
  label: string;
  onHoverChange?: (isHovering: boolean) => void;
}

const TypewriterText = () => {
  const [displayedText, setDisplayedText] = useState("");
  const [done, setDone] = useState(false);
  const fullText = useMemo(() => [
    "> initializing kernel...",
    "> loading portfolio_v3.0",
    "> [||||||||||] 100%",
    "> mounting virtual_fs...",
    "> status: ONLINE",
    "",
    "const engineer = {",
    "  name: 'Luis Martinez',",
    "  role: 'Senior Frontend',",
    "  skills: ['R3F', 'AI', 'Next']",
    "};",
    "",
    "> ready for input"
  ].join('\n'), []);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index <= fullText.length) {
        setDisplayedText(fullText.slice(0, index));
        if (Math.random() > 0.6) playTypeSound();
        index++;
      } else {
        setDone(true);
        clearInterval(interval);
      }
    }, 45);
    return () => clearInterval(interval);
  }, [fullText]);

  return (
    <Text position={[-0.66, 0.4, 0.001]} anchorX="left" anchorY="top" fontSize={0.055} maxWidth={1.3} lineHeight={1.1} color="#4ade80">
       {displayedText + (done ? "" : "_")}
    </Text>
  );
};

const TypewriterTerminal = () => (
  <group position={[0, 0.5, 0.026]}>
    <mesh>
       <planeGeometry args={[1.42, 0.92]} />
       <meshBasicMaterial color="#0f172a" />
    </mesh>
    <TypewriterText />
  </group>
);

export const Laptop: React.FC<LaptopProps> = ({
  onClick,
  active,
  label,
  onHoverChange,
}) => {
  const groupRef = useRef<Group>(null);
  const screenRef = useRef<Group>(null);
  const [hovered, setHover] = useState(false);
  const scaleTarget = useMemo(() => new Vector3(), []);
  
  // Memoize geometries for performance and dispose on unmount
  const chassisGeo = useMemo(() => new BoxGeometry(1.5, 0.06, 1), []);
  const screenGeo = useMemo(() => new BoxGeometry(1.5, 1.0, 0.04), []);
  const screenSurfaceGeo = useMemo(() => new PlaneGeometry(1.46, 0.96), []);
  const trackpadGeo = useMemo(() => new PlaneGeometry(0.6, 0.32), []);
  const keyboardAreaGeo = useMemo(() => new PlaneGeometry(1.3, 0.45), []);

  useEffect(() => {
    return () => {
      chassisGeo.dispose();
      screenGeo.dispose();
      screenSurfaceGeo.dispose();
      trackpadGeo.dispose();
      keyboardAreaGeo.dispose();
    };
  }, [chassisGeo, screenGeo, screenSurfaceGeo, trackpadGeo, keyboardAreaGeo]);
  
  useHoverDispatcher(hovered);

  const targetRotation = active ? -0.25 : (hovered ? -0.30 : -0.45);

  const handlePointerOver = () => {
    setHover(true);
    playHoverSound();
    onHoverChange?.(true);
  };

  const handlePointerOut = () => {
    setHover(false);
    onHoverChange?.(false);
  };

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.position.y = 0.45 + Math.sin(t * 0.5) * 0.005;
      const scale = hovered && !active ? 1.06 : 1;
      groupRef.current.scale.lerp(scaleTarget.set(scale, scale, scale), 0.12);
    }
    // The lid starts closed and eases to its angle, so it opens on load and
    // moves smoothly on hover instead of snapping.
    if (screenRef.current) {
      screenRef.current.rotation.x += (targetRotation - screenRef.current.rotation.x) * 0.06;
    }
  });

  const chassisColor = "#1e293b"; 
  const keyColor = "#0f172a"; 
  const glowColor = active ? "#3b82f6" : "#60a5fa";

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        playClickSound();
        onClick();
      }}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <group position={[0, 0, 0]}>
        <mesh geometry={chassisGeo} position={[0, 0, 0]}>
            <meshStandardMaterial color={chassisColor} roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.031, 0.3]} rotation={[-Math.PI / 2, 0, 0]} geometry={trackpadGeo}>
          <meshPhysicalMaterial color="#334155" roughness={0.2} metalness={0.5} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, 0.031, -0.15]} rotation={[-Math.PI / 2, 0, 0]} geometry={keyboardAreaGeo}>
          <meshStandardMaterial color="#111827" roughness={0.8} metalness={0.2} />
        </mesh>
        <group position={[0, 0.035, -0.15]}>
            {[ -0.18, -0.12, -0.05, 0.02, 0.09, 0.16 ].map((z, i) => (
                <RoundedBox key={i} args={[1.25, 0.01, 0.03 + (i%2)*0.02]} radius={0.005} position={[0, 0, z]}>
                    <meshStandardMaterial color={keyColor} roughness={0.7} />
                </RoundedBox>
            ))}
        </group>
        <mesh position={[-0.76, 0, -0.1]}><boxGeometry args={[0.02, 0.015, 0.1]} /><meshBasicMaterial color="#000" /></mesh>
        <mesh position={[0.76, 0, -0.1]}><boxGeometry args={[0.02, 0.015, 0.1]} /><meshBasicMaterial color="#000" /></mesh>
      </group>
      <mesh position={[0, 0.03, -0.48]} rotation={[0, 0, Math.PI / 2]}>
         <cylinderGeometry args={[0.025, 0.025, 1.2, 16]} />
         <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
      </mesh>
      <group ref={screenRef} position={[0, 0.04, -0.48]} rotation={[LID_CLOSED, 0, 0]}> 
        <mesh position={[0, 0.5, 0]} geometry={screenGeo}>
          <meshStandardMaterial color={chassisColor} roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.5, 0.021]} geometry={screenSurfaceGeo}>
          <meshPhysicalMaterial color="#000000" roughness={0.2} metalness={0.8} clearcoat={1} />
        </mesh>
        {active ? <TypewriterTerminal /> : (
            <>
             <group position={[0, 0, 0]}><TypewriterTerminal /></group>
             <mesh position={[0, 0.5, 0.03]}>
                <planeGeometry args={[1.44, 0.94]} />
                <meshBasicMaterial color={glowColor} transparent opacity={hovered ? 0.1 : 0.05} toneMapped={false} />
             </mesh>
            </>
        )}
        <mesh position={[0, 0.96, 0.024]}><boxGeometry args={[0.12, 0.02, 0.005]} /><meshBasicMaterial color="#0f172a" /></mesh>
        <mesh position={[0, 0.96, 0.025]}><circleGeometry args={[0.004, 16]} /><meshBasicMaterial color="#10b981" toneMapped={false} opacity={1} transparent /></mesh>
      </group>
      <SectionTitle3D
        label={label}
        theme="projects"
        position={[0, LABEL_Y - 0.1, LABEL_Z]}
        hovered={hovered}
        active={active}
        visible={!active}
      />
    </group>
  );
};

interface BrainProps {
  onClick: () => void;
  active: boolean;
  label: string;
  visible?: boolean;
  lowPerf?: boolean;
}

export const Brain: React.FC<BrainProps> = ({
  onClick,
  active,
  label,
  visible = true,
  lowPerf = false,
}) => {
  const meshRef = useRef<Mesh>(null);
  const innerRef = useRef<Mesh>(null);
  const innerCoreRef = useRef<Mesh>(null);
  const innerAccentRef = useRef<Mesh>(null);
  const ring1Ref = useRef<Mesh>(null);
  const ring2Ref = useRef<Mesh>(null);
  const ring3Ref = useRef<Mesh>(null);
  const groupRef = useRef<Group>(null);
  const [hovered, setHover] = useState(false);
  useHoverDispatcher(hovered);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const speedBoost = hovered || active ? 1.45 : 1;

    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(t) * 0.08;
      meshRef.current.rotation.x = t * 0.2;
      meshRef.current.rotation.y = t * 0.3;
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.x = t * 0.45;
      innerCoreRef.current.rotation.y = -t * 0.65;
    }
    if (innerRef.current) {
      innerRef.current.rotation.x = -t * 0.28;
      innerRef.current.rotation.y = -t * 0.52;
    }
    if (innerAccentRef.current) {
      innerAccentRef.current.rotation.y = t * 0.4;
      innerAccentRef.current.rotation.z = -t * 0.35;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = 0.85 + t * 0.42 * speedBoost;
      ring1Ref.current.rotation.y = 0.5 + t * 0.55 * speedBoost;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -0.65 - t * 0.35 * speedBoost;
      ring2Ref.current.rotation.z = 0.9 + t * 0.48 * speedBoost;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y = -0.75 + t * 0.38 * speedBoost;
      ring3Ref.current.rotation.z = -0.55 - t * 0.44 * speedBoost;
    }
    if (groupRef.current) {
      const targetScale = visible ? (hovered && !active ? 1.12 : 1) : 0;
      groupRef.current.scale.lerp(_brainScaleVec.set(targetScale, targetScale, targetScale), 0.1);
    }
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        playClickSound();
        onClick();
      }}
      onPointerOver={() => { setHover(true); playHoverSound(); }}
      onPointerOut={() => setHover(false)}
    >
      <Float speed={2} rotationIntensity={0.4} floatIntensity={0.45}>
        {/* Outer refractive crystal prism (skips extra FBO pass on lowPerf GPUs) */}
        <mesh ref={meshRef}>
          <icosahedronGeometry args={[0.7, 0]} />
          {lowPerf ? (
            <meshPhysicalMaterial
              color={active ? '#f3e8ff' : '#e0f2fe'}
              roughness={0.08}
              metalness={0.12}
              clearcoat={1}
              transparent
              opacity={0.36}
              depthWrite={false}
            />
          ) : (
            <MeshTransmissionMaterial
              backside
              samples={6}
              resolution={256}
              thickness={0.42}
              roughness={0.04}
              ior={1.5}
              chromaticAberration={0.55}
              anisotropy={0.35}
              distortion={0.07}
              distortionScale={0.18}
              temporalDistortion={0.08}
              attenuationColor="#f8fafc"
              attenuationDistance={2.5}
              color={active ? '#f3e8ff' : '#e0f2fe'}
            />
          )}
        </mesh>

        {/* Inner red triangular geometric centerpiece (tetrahedron) */}
        <mesh ref={innerCoreRef}>
          <tetrahedronGeometry args={[0.35, 0]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ff1e38"
            emissiveIntensity={2.1}
            roughness={0.18}
            metalness={0.45}
            flatShading
            toneMapped={false}
          />
        </mesh>
        <mesh ref={innerRef}>
          <tetrahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={1.6}
            wireframe
            toneMapped={false}
          />
        </mesh>
        <mesh ref={innerAccentRef}>
          <octahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial
            color="#c084fc"
            emissive={active ? '#f472b6' : '#a855f7'}
            emissiveIntensity={1.35}
            wireframe
            toneMapped={false}
          />
        </mesh>

        {/* 3 rotating neon gyroscopic rings */}
        <mesh ref={ring1Ref} rotation={[0.85, 0.5, 0.2]}>
          <torusGeometry args={[0.86, 0.018, 16, 96]} />
          <meshStandardMaterial
            color="#c084fc"
            emissive={hovered || active ? '#e879f9' : '#c084fc'}
            emissiveIntensity={hovered || active ? 2.1 : 1.5}
            roughness={0.2}
            metalness={0.7}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-0.65, 0.2, 0.9]}>
          <torusGeometry args={[0.96, 0.015, 16, 96]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={hovered || active ? 2.0 : 1.45}
            roughness={0.2}
            metalness={0.7}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={ring3Ref} rotation={[0.35, -0.75, -0.55]}>
          <torusGeometry args={[1.06, 0.013, 16, 96]} />
          <meshStandardMaterial
            color="#f472b6"
            emissive="#ec4899"
            emissiveIntensity={hovered || active ? 1.95 : 1.35}
            roughness={0.2}
            metalness={0.7}
            toneMapped={false}
          />
        </mesh>
      </Float>
      <SectionTitle3D
        label={label}
        theme="about"
        position={[0, LABEL_Y - BRAIN_Y + 0.16, 0]}
        hovered={hovered}
        active={active}
        visible={visible && !active}
      />
    </group>
  );
};

interface SmartphoneProps {
  onClick: () => void;
  active: boolean;
  label: string;
  visible?: boolean;
}

export const Smartphone: React.FC<SmartphoneProps> = ({
  onClick,
  active,
  label,
  visible = true,
}) => {
  const rootRef = useRef<Group>(null);
  const groupRef = useRef<Group>(null);
  const [hovered, setHover] = useState(false);
  useHoverDispatcher(hovered);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.position.y = Math.sin(t * 0.6) * 0.08;
      groupRef.current.rotation.y = -0.2 + Math.sin(t * 0.3) * 0.15;
      if (hovered) {
        groupRef.current.rotation.z = Math.sin(t * 20) * 0.005;
        groupRef.current.position.x = Math.sin(t * 30) * 0.002;
      } else {
        groupRef.current.rotation.z = 0;
        groupRef.current.position.x = 0;
      }
    }
    if (rootRef.current) {
      const targetScale = visible ? (hovered && !active ? 1.1 : 1) : 0;
      rootRef.current.scale.lerp(_phoneScaleVec.set(targetScale, targetScale, targetScale), 0.1);
    }
  });

  const frameColor = "#9ca3af"; 
  const backColor = "#374151"; 

  return (
    // The label sits outside the bobbing group so it stays level with the others.
    <group
      ref={rootRef}
      onClick={(e) => {
        e.stopPropagation();
        playClickSound();
        onClick();
      }}
      onPointerOver={() => { setHover(true); playHoverSound(); }}
      onPointerOut={() => setHover(false)}
    >
      <group ref={groupRef}>
      <group>
        <RoundedBox args={[0.7, 1.45, 0.08]} radius={0.04} smoothness={4}><meshStandardMaterial color={frameColor} roughness={0.25} metalness={1.0} /></RoundedBox>
        <mesh position={[0, 0, 0.041]}><planeGeometry args={[0.66, 1.41]} /><meshPhysicalMaterial color="black" roughness={0.2} metalness={0.5} clearcoat={1} /></mesh>
        <mesh position={[0, 0.65, 0.042]}><boxGeometry args={[0.2, 0.05, 0.001]} /><meshBasicMaterial color="black" /></mesh>
        {(active || hovered) && (
          <group position={[0, 0.2, 0.045]}>
            <RoundedBox args={[0.55, 0.15, 0.01]} radius={0.02}><meshBasicMaterial color="#ffffff" transparent opacity={0.9} /></RoundedBox>
             <mesh position={[-0.2, 0, 0.01]}><circleGeometry args={[0.04, 16]} /><meshBasicMaterial color="#22c55e" /></mesh>
             <mesh position={[0.05, 0.02, 0.01]}><planeGeometry args={[0.3, 0.015]} /><meshBasicMaterial color="#333" /></mesh>
             <mesh position={[0.05, -0.02, 0.01]}><planeGeometry args={[0.2, 0.015]} /><meshBasicMaterial color="#999" /></mesh>
          </group>
        )}
         <mesh position={[0, -0.65, 0.042]}><boxGeometry args={[0.25, 0.01, 0.001]} /><meshBasicMaterial color="white" transparent opacity={0.5} /></mesh>
      </group>
      <group rotation={[0, Math.PI, 0]}>
         <mesh position={[0, 0, 0.041]}><planeGeometry args={[0.65, 1.4]} /><meshStandardMaterial color={backColor} roughness={0.6} metalness={0.2} /></mesh>
         <RoundedBox args={[0.3, 0.3, 0.02]} radius={0.05} position={[0.15, 0.5, 0.05]}><meshPhysicalMaterial color={backColor} roughness={0.4} metalness={0.3} clearcoat={0.5} /></RoundedBox>
         <group position={[0.15, 0.5, 0.06]}>
            <mesh position={[-0.08, 0.08, 0]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.02, 16]} /><meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} /></mesh>
            <mesh position={[-0.08, -0.08, 0]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.02, 16]} /><meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} /></mesh>
             <mesh position={[0.08, 0, 0]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.02, 16]} /><meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} /></mesh>
         </group>
         <mesh position={[0, 0.1, 0.042]}><circleGeometry args={[0.06, 32]} /><meshStandardMaterial color="#555" roughness={0.3} metalness={0.8} /></mesh>
      </group>
      </group>
      <SectionTitle3D
        label={label}
        theme="contact"
        position={[0, LABEL_Y - PHONE_Y, 0]}
        hovered={hovered}
        active={active}
        visible={visible && !active}
      />
    </group>
  );
};
