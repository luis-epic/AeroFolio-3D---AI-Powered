import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';

export type SectionTitleTheme = 'projects' | 'about' | 'contact' | 'library';

interface GalleryAccentPalette {
  accentColor: string;
  hairlineColor: string;
  textColor: string;
}

// Unified Cyber-Renaissance gallery palette matching the minimalist UI dock,
// Da Vinci Codex laptop screen, Creation Spark iPhone screen, and shelved books.
const SECTION_THEMES: Record<SectionTitleTheme, GalleryAccentPalette> = {
  projects: {
    accentColor: '#38bdf8', // Crisp ice-cyan
    hairlineColor: '#7dd3fc',
    textColor: '#f8fafc',
  },
  about: {
    accentColor: '#c084fc', // Refined amethyst violet
    hairlineColor: '#d8b4fe',
    textColor: '#f8fafc',
  },
  contact: {
    accentColor: '#e5b96f', // Warm antique gold (echoing the Creation spark & codex ink)
    hairlineColor: '#f3d59b',
    textColor: '#f8fafc',
  },
  library: {
    accentColor: '#60a5fa', // Soft architectural cobalt
    hairlineColor: '#93c5fd',
    textColor: '#f8fafc',
  },
};

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  return shape;
}

interface SectionTitle3DProps {
  label: string;
  theme: SectionTitleTheme;
  position: [number, number, number];
  hovered?: boolean;
  active?: boolean;
  visible?: boolean;
  scale?: number;
}

export const SectionTitle3D: React.FC<SectionTitle3DProps> = ({
  label,
  theme,
  position,
  hovered = false,
  active = false,
  visible = true,
  scale = 1,
}) => {
  const palette = SECTION_THEMES[theme];
  const emphasized = hovered || active;
  const contentRef = useRef<THREE.Group>(null);

  const formattedLabel = useMemo(() => label.trim().toUpperCase(), [label]);

  const { plateWidth, plateHeight, hasCjk } = useMemo(() => {
    const cjk = /[\u3000-\u9fff]/.test(formattedLabel);
    const charStep = cjk ? 0.135 : 0.084;
    const width = Math.max(1.06, Math.min(2.35, formattedLabel.length * charStep + 0.46));
    return {
      plateWidth: width,
      plateHeight: 0.255,
      hasCjk: cjk,
    };
  }, [formattedLabel]);

  // Procedural sleek rounded obsidian card + razor-thin hairline border loop
  const { plateGeometry, borderGeometry } = useMemo(() => {
    const cornerRadius = 0.055;
    const shape = createRoundedRectShape(plateWidth, plateHeight, cornerRadius);
    const fillGeom = new THREE.ShapeGeometry(shape, 12);

    const points = shape.getPoints(12);
    const positions = new Float32Array((points.length + 1) * 3);
    for (let i = 0; i < points.length; i++) {
      positions[i * 3] = points[i].x;
      positions[i * 3 + 1] = points[i].y;
      positions[i * 3 + 2] = 0;
    }
    if (points.length > 0) {
      positions[points.length * 3] = points[0].x;
      positions[points.length * 3 + 1] = points[0].y;
      positions[points.length * 3 + 2] = 0;
    }
    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    return { plateGeometry: fillGeom, borderGeometry: lineGeom };
  }, [plateWidth, plateHeight]);

  useEffect(() => {
    return () => {
      plateGeometry.dispose();
      borderGeometry.dispose();
    };
  }, [plateGeometry, borderGeometry]);

  const borderLineObj = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    return new THREE.Line(borderGeometry, mat);
  }, [borderGeometry]);

  useEffect(() => {
    const mat = borderLineObj.material as THREE.LineBasicMaterial;
    mat.color.set(emphasized ? palette.hairlineColor : '#e2e8f0');
    mat.opacity = emphasized ? 0.62 : 0.18;
  }, [borderLineObj, emphasized, palette.hairlineColor]);

  useEffect(() => {
    return () => {
      (borderLineObj.material as THREE.Material).dispose();
    };
  }, [borderLineObj]);

  useFrame((_, delta) => {
    if (!contentRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetY = emphasized ? 0.045 : 0;
    const targetScale = emphasized ? 1.05 : 1.0;
    contentRef.current.position.y = THREE.MathUtils.damp(contentRef.current.position.y, targetY, 8, dt);
    const nextS = THREE.MathUtils.damp(contentRef.current.scale.x, targetScale, 8, dt);
    contentRef.current.scale.set(nextS, nextS, nextS);
  });

  if (!visible) return null;

  const halfW = plateWidth / 2;
  const halfH = plateHeight / 2;
  const stemHeight = 0.16;
  const dotX = -halfW + 0.145;
  const textX = 0.055;

  return (
    <group position={position} scale={scale}>
      <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
        <group ref={contentRef}>
          {/* Smoked obsidian gallery plaque (unified neutral dark matching the HUD dock) */}
          <mesh geometry={plateGeometry} position={[0, 0, -0.008]}>
            <meshBasicMaterial
              color="#060a14"
              transparent
              opacity={emphasized ? 0.92 : 0.78}
              depthWrite={false}
            />
          </mesh>

          {/* Whisper-thin architectural perimeter hairline */}
          <primitive object={borderLineObj} position={[0, 0, 0.001]} />

          {/* Subtle bottom accent hairline (short, centered, museum-grade restraint) */}
          <mesh position={[0, -halfH + 0.004, 0.002]}>
            <planeGeometry args={[emphasized ? plateWidth * 0.56 : plateWidth * 0.28, 0.009]} />
            <meshBasicMaterial
              color={palette.accentColor}
              transparent
              opacity={emphasized ? 0.92 : 0.6}
              depthWrite={false}
            />
          </mesh>

          {/* Minimalist diamond station marker */}
          <mesh position={[dotX, 0, 0.004]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.042, 0.042]} />
            <meshBasicMaterial
              color={palette.accentColor}
              transparent
              opacity={emphasized ? 1 : 0.88}
              depthWrite={false}
            />
          </mesh>

          {/* Clean single-layer editorial typography (no heavy neon blur or stroke clutter) */}
          <Text
            position={[textX, 0.002, 0.006]}
            fontSize={0.106}
            fontWeight={500}
            letterSpacing={hasCjk ? 0.08 : 0.14}
            sdfGlyphSize={128}
            color={palette.textColor}
            fillOpacity={emphasized ? 1 : 0.92}
            outlineWidth={0.004}
            outlineColor="#020617"
            outlineOpacity={0.75}
            anchorX="center"
            anchorY="middle"
            maxWidth={plateWidth - 0.34}
          >
            {formattedLabel}
          </Text>

          {/* Delicate museum pointer stem connecting the plaque softly toward the 3D station */}
          <mesh position={[0, -halfH - stemHeight / 2 - 0.012, 0]}>
            <planeGeometry args={[0.006, stemHeight]} />
            <meshBasicMaterial
              color={emphasized ? palette.accentColor : '#94a3b8'}
              transparent
              opacity={emphasized ? 0.65 : 0.28}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -halfH - stemHeight - 0.022, 0.001]} rotation={[0, 0, Math.PI / 4]}>
            <planeGeometry args={[0.024, 0.024]} />
            <meshBasicMaterial
              color={palette.accentColor}
              transparent
              opacity={emphasized ? 0.9 : 0.55}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Billboard>
    </group>
  );
};

export default SectionTitle3D;
