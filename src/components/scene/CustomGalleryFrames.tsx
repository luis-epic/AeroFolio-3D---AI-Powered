import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  CUSTOM_GALLERY_ARTWORKS,
  GALLERY_WALL_SLOTS,
  computeArtworkFrameSize,
  type GalleryArtwork,
  type GalleryWallSlot,
} from '../../data/galleryArtworks';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  getCachedGalleryTexture,
  preloadAllGalleryTextures,
  subscribeGalleryTextureProgress,
} from '../../utils/galleryTexturePreloader';
import { playClickSound, playSceneHoverSound } from '../../utils/soundEngine';

// Refined, balanced obsidian-and-gold museum frame proportions across all 10 library paintings
const FRAME_BORDER = 0.056;
const FRAME_DEPTH = 0.058;
const GOLD_FILLET = 0.015;

interface MuseumFrameProps {
  artwork: GalleryArtwork;
  slot: GalleryWallSlot;
  isSelected: boolean;
  onSelect: (artworkId: string) => void;
  maxAnisotropy: number;
}

const MuseumFrame: React.FC<MuseumFrameProps> = ({
  artwork,
  slot,
  isSelected,
  onSelect,
  maxAnisotropy,
}) => {
  const { language } = useLanguage();
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState<THREE.Texture | null>(() =>
    getCachedGalleryTexture(artwork.imageUrl, maxAnisotropy)
  );

  const canvasMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lightBulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const goldMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => {
    const cached = getCachedGalleryTexture(artwork.imageUrl, maxAnisotropy);
    if (cached) {
      setTexture(cached);
      return;
    }
    preloadAllGalleryTextures(maxAnisotropy);
    return subscribeGalleryTextureProgress(() => {
      const next = getCachedGalleryTexture(artwork.imageUrl, maxAnisotropy);
      if (next) {
        setTexture(next);
      }
    });
  }, [artwork.imageUrl, maxAnisotropy]);

  useEffect(() => {
    window.dispatchEvent(new Event(hovered ? 'cursor-hover-start' : 'cursor-hover-end'));
    return () => {
      if (hovered) {
        window.dispatchEvent(new Event('cursor-hover-end'));
      }
    };
  }, [hovered]);

  const { width, height } = useMemo(
    () => computeArtworkFrameSize(artwork, slot),
    [artwork, slot]
  );

  const outerW = width + FRAME_BORDER * 2;
  const outerH = height + FRAME_BORDER * 2;
  const goldW = width + GOLD_FILLET * 2;
  const goldH = height + GOLD_FILLET * 2;
  const lampWidth = Math.min(Math.max(width * 0.52, 0.34), 0.62);
  const plaqueWidth = Math.min(Math.max(width * 0.38, 0.24), 0.36);

  const cornerOffsets = useMemo(
    () =>
      [
        [-outerW / 2 + 0.028, outerH / 2 - 0.028],
        [outerW / 2 - 0.028, outerH / 2 - 0.028],
        [-outerW / 2 + 0.028, -outerH / 2 + 0.028],
        [outerW / 2 - 0.028, -outerH / 2 + 0.028],
      ] as const,
    [outerW, outerH]
  );

  useEffect(() => {
    if (canvasMatRef.current && texture) {
      canvasMatRef.current.needsUpdate = true;
    }
  }, [texture]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeGlow = hovered || isSelected;

    if (canvasMatRef.current) {
      canvasMatRef.current.emissiveIntensity = texture
        ? THREE.MathUtils.damp(
            canvasMatRef.current.emissiveIntensity,
            activeGlow ? 0.5 : 0.28,
            7,
            dt
          )
        : 0;
    }
    if (lightBulbMatRef.current) {
      lightBulbMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        lightBulbMatRef.current.emissiveIntensity,
        activeGlow ? 2.0 : 1.35,
        7,
        dt
      );
    }
    if (goldMatRef.current) {
      goldMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        goldMatRef.current.emissiveIntensity,
        activeGlow ? 0.34 : 0.09,
        7,
        dt
      );
    }
  });

  const localizedTitle = artwork.title[language] || artwork.title.en;
  const localizedDiscipline = artwork.discipline[language] || artwork.discipline.en;
  const plateLabel = language === 'es' ? 'Obra' : language === 'zh' ? '馆藏' : 'Plate';

  return (
    <group
      position={slot.position}
      rotation={[0, slot.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        playClickSound();
        onSelect(artwork.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        playSceneHoverSound('art');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
    >
      {/* 1. Deep beveled obsidian museum outer frame (embedded slightly into wall for zero gap) */}
      <mesh position={[0, 0, FRAME_DEPTH / 2 - 0.01]}>
        <boxGeometry args={[outerW, outerH, FRAME_DEPTH]} />
        <meshStandardMaterial color="#0d1320" roughness={0.42} metalness={0.34} />
      </mesh>

      {/* 2. Recessed antique-gold inner fillet border */}
      <mesh position={[0, 0, FRAME_DEPTH - 0.006]}>
        <boxGeometry args={[goldW, goldH, 0.012]} />
        <meshStandardMaterial
          ref={goldMatRef}
          color="#e5b96f"
          emissive="#e5b96f"
          emissiveIntensity={0.09}
          metalness={0.88}
          roughness={0.24}
        />
      </mesh>

      {/* 3. Matte obsidian inner velvet backing */}
      <mesh position={[0, 0, FRAME_DEPTH + 0.001]}>
        <planeGeometry args={[width + 0.008, height + 0.008]} />
        <meshStandardMaterial color="#060a14" roughness={0.88} metalness={0.05} />
      </mesh>

      {/* 4. High-definition WebP fine-art canvas */}
      <mesh position={[0, 0, FRAME_DEPTH + 0.004]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          key={texture ? texture.uuid : 'pending'}
          ref={canvasMatRef}
          map={texture}
          emissiveMap={texture}
          emissive={texture ? '#fff8ec' : '#000000'}
          emissiveIntensity={texture ? 0.28 : 0}
          color={texture ? '#ffffff' : '#0a101d'}
          roughness={0.55}
          metalness={0.06}
        />
      </mesh>

      {/* 5. Four gilded metallic corner clasps */}
      {cornerOffsets.map(([cx, cy], idx) => (
        <mesh key={idx} position={[cx, cy, FRAME_DEPTH - 0.003]}>
          <boxGeometry args={[0.042, 0.042, 0.012]} />
          <meshStandardMaterial color="#e5b96f" metalness={0.92} roughness={0.2} />
        </mesh>
      ))}

      {/* 6. Overhead brass museum picture light (arm + hood + warm diffuser bar) */}
      <group position={[0, outerH / 2 + 0.085, 0]}>
        <mesh position={[0, -0.012, 0.012]}>
          <boxGeometry args={[0.11, 0.034, 0.028]} />
          <meshStandardMaterial color="#b8914f" metalness={0.9} roughness={0.24} />
        </mesh>
        {[-lampWidth * 0.3, lampWidth * 0.3].map((rx, ri) => (
          <mesh key={ri} position={[rx, 0.012, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.16, 8]} />
            <meshStandardMaterial color="#c9a05c" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
        <mesh position={[0, 0.012, 0.175]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, lampWidth, 14]} />
          <meshStandardMaterial color="#d4ab63" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.004, 0.175]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[lampWidth - 0.03, 0.018]} />
          <meshStandardMaterial
            ref={lightBulbMatRef}
            color="#fef3c7"
            emissive="#fde68a"
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 7. Engraved antique-gold museum title plaque below the frame */}
      <mesh position={[0, -outerH / 2 - 0.075, 0.008]}>
        <boxGeometry args={[plaqueWidth, 0.056, 0.014]} />
        <meshStandardMaterial color="#c9a05c" metalness={0.88} roughness={0.26} />
      </mesh>
      <mesh position={[0, -outerH / 2 - 0.075, 0.016]}>
        <planeGeometry args={[plaqueWidth - 0.035, 0.034]} />
        <meshStandardMaterial color="#0b111d" roughness={0.62} metalness={0.25} />
      </mesh>

      {/* Crisp museum hover label (zero backdrop-blur over WebGL) */}
      {hovered && !isSelected && (
        <Html
          position={[0, -outerH / 2 - 0.2, 0.12]}
          center
          distanceFactor={6.2}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none whitespace-nowrap rounded-lg border border-[#e5b96f]/35 bg-[#070b14]/95 px-3 py-1.5 text-center shadow-[0_10px_28px_rgba(0,0,0,0.75)]">
            <div className="text-[10px] font-medium tracking-wide text-[#e5b96f]">
              {plateLabel} {artwork.plateNumber} · {localizedDiscipline}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-white">{localizedTitle}</div>
          </div>
        </Html>
      )}
    </group>
  );
};

interface CustomGalleryFramesProps {
  assignments: Record<string, string>;
  selectedArtworkId: string | null;
  onSelectArtwork: (artworkId: string) => void;
  visible?: boolean;
}

export const CustomGalleryFrames: React.FC<CustomGalleryFramesProps> = ({
  assignments,
  selectedArtworkId,
  onSelectArtwork,
  visible = true,
}) => {
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => Math.min(gl.capabilities.getMaxAnisotropy(), 16), [gl]);

  const artworkById = useMemo(
    () => new Map(CUSTOM_GALLERY_ARTWORKS.map((art) => [art.id, art])),
    []
  );

  if (!visible) return null;

  return (
    <group name="custom-gallery-frames">
      {GALLERY_WALL_SLOTS.map((slot) => {
        const artworkId = assignments[slot.id];
        const artwork = artworkId ? artworkById.get(artworkId) : undefined;
        if (!artwork) return null;

        return (
          <MuseumFrame
            key={`${slot.id}-${artwork.id}`}
            artwork={artwork}
            slot={slot}
            isSelected={selectedArtworkId === artwork.id}
            onSelect={onSelectArtwork}
            maxAnisotropy={maxAnisotropy}
          />
        );
      })}
    </group>
  );
};

export default CustomGalleryFrames;
