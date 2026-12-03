import React, { useMemo } from 'react';
import { Billboard, Text } from '@react-three/drei';

export type SectionTitleTheme = 'projects' | 'about' | 'contact' | 'library';

interface CorporateThemePalette {
  textColor: string;
  accentColor: string;
  badgeBg: string;
  neonTextRgb: [number, number, number];
  glowRgb: [number, number, number];
  activeGlowRgb: [number, number, number];
}

// Standardized corporate cyber color palette:
// - Primary Corporate Cyan (#00E5FF) for Projects & Digital Archive
// - Executive Violet-Magenta (#C084FC / #E879F9) for AI Assistant / About
// - Emerald Signal (#10B981) for Direct Contact
const SECTION_THEMES: Record<SectionTitleTheme, CorporateThemePalette> = {
  projects: {
    textColor: '#E0F7FF',
    accentColor: '#00E5FF',
    badgeBg: '#06101F',
    neonTextRgb: [0.95, 1.25, 1.4],
    glowRgb: [0.15, 1.35, 1.85],
    activeGlowRgb: [0.35, 1.85, 2.4],
  },
  about: {
    textColor: '#F5E8FF',
    accentColor: '#C084FC',
    badgeBg: '#0F081D',
    neonTextRgb: [1.22, 0.95, 1.4],
    glowRgb: [1.25, 0.45, 1.85],
    activeGlowRgb: [1.65, 0.65, 2.35],
  },
  contact: {
    textColor: '#D8FFF0',
    accentColor: '#10B981',
    badgeBg: '#041410',
    neonTextRgb: [0.9, 1.35, 1.12],
    glowRgb: [0.15, 1.55, 1.05],
    activeGlowRgb: [0.3, 2.05, 1.4],
  },
  library: {
    textColor: '#E0EEFF',
    accentColor: '#38BDF8',
    badgeBg: '#06101F',
    neonTextRgb: [0.95, 1.2, 1.4],
    glowRgb: [0.22, 1.25, 1.85],
    activeGlowRgb: [0.4, 1.7, 2.35],
  },
};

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

  const { plateWidth, plateHeight, hasCjk } = useMemo(() => {
    const cjk = /[\u3000-\u9fff]/.test(label);
    const charStep = cjk ? 0.165 : 0.104;
    const width = Math.max(1.38, Math.min(2.85, label.length * charStep + 0.56));
    return {
      plateWidth: width,
      plateHeight: 0.39,
      hasCjk: cjk,
    };
  }, [label]);

  if (!visible) return null;

  const halfW = plateWidth / 2;
  const halfH = plateHeight / 2;
  const bracketLen = 0.11;
  const bracketThick = 0.018;
  const activeScale = emphasized ? scale * 1.07 : scale;
  const barGlow = emphasized ? palette.activeGlowRgb : palette.glowRgb;

  return (
    <group position={position} scale={activeScale}>
      <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
        <group>
          {/* Soft neon-glow border aura */}
          <mesh position={[0, 0, -0.016]}>
            <planeGeometry args={[plateWidth + 0.036, plateHeight + 0.036]} />
            <meshBasicMaterial
              color={palette.accentColor}
              transparent
              opacity={emphasized ? 0.42 : 0.22}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          {/* Deep corporate slate glass plate */}
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[plateWidth, plateHeight]} />
            <meshBasicMaterial
              color={palette.badgeBg}
              transparent
              opacity={emphasized ? 0.94 : 0.86}
              depthWrite={false}
            />
          </mesh>

          {/* Top accent hairline */}
          <mesh position={[0, halfH - 0.008, 0.002]}>
            <planeGeometry args={[plateWidth * 0.9, 0.012]} />
            <meshBasicMaterial
              color={palette.accentColor}
              transparent
              opacity={emphasized ? 0.9 : 0.5}
              toneMapped={false}
            />
          </mesh>

          {/* Bottom luminous HDR neon underline */}
          <mesh position={[0, -halfH + 0.01, 0.004]}>
            <planeGeometry args={[plateWidth, 0.026]} />
            <meshBasicMaterial color={barGlow} toneMapped={false} />
          </mesh>

          {/* Architectural corner brackets */}
          <mesh position={[-halfW + bracketThick / 2, halfH - bracketLen / 2, 0.005]}>
            <planeGeometry args={[bracketThick, bracketLen]} />
            <meshBasicMaterial color={barGlow} toneMapped={false} />
          </mesh>
          <mesh position={[halfW - bracketThick / 2, halfH - bracketLen / 2, 0.005]}>
            <planeGeometry args={[bracketThick, bracketLen]} />
            <meshBasicMaterial color={barGlow} toneMapped={false} />
          </mesh>
          <mesh position={[-halfW + bracketThick / 2, -halfH + bracketLen / 2, 0.005]}>
            <planeGeometry args={[bracketThick, bracketLen]} />
            <meshBasicMaterial color={barGlow} toneMapped={false} />
          </mesh>
          <mesh position={[halfW - bracketThick / 2, -halfH + bracketLen / 2, 0.005]}>
            <planeGeometry args={[bracketThick, bracketLen]} />
            <meshBasicMaterial color={barGlow} toneMapped={false} />
          </mesh>

          {/* Outer neon-glow halo behind primary text */}
          <Text
            position={[0, 0.012, 0.008]}
            fontSize={0.148}
            fontWeight={700}
            letterSpacing={hasCjk ? 0.08 : 0.13}
            sdfGlyphSize={128}
            color={palette.accentColor}
            fillOpacity={emphasized ? 0.55 : 0.32}
            outlineWidth={0.028}
            outlineColor={palette.accentColor}
            outlineBlur={0.024}
            outlineOpacity={emphasized ? 0.85 : 0.52}
            anchorX="center"
            anchorY="middle"
            maxWidth={plateWidth - 0.16}
          >
            {label}
          </Text>

          {/* Crisp foreground HDR neon typography */}
          <Text
            position={[0, 0.012, 0.014]}
            fontSize={0.148}
            fontWeight={700}
            letterSpacing={hasCjk ? 0.08 : 0.13}
            sdfGlyphSize={128}
            color={emphasized ? palette.neonTextRgb : palette.textColor}
            strokeWidth={0.004}
            strokeColor={palette.accentColor}
            strokeOpacity={emphasized ? 0.95 : 0.65}
            outlineWidth={0.012}
            outlineColor="#020617"
            outlineBlur={0.004}
            anchorX="center"
            anchorY="middle"
            maxWidth={plateWidth - 0.16}
          >
            {label}
          </Text>
        </group>
      </Billboard>
    </group>
  );
};

export default SectionTitle3D;
