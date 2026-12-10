import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { NOTEBOOK_VAULT, type NotebookEntry } from '../../data/knowledgeVault';
import { CERTIFICATIONS_VOLUME_META } from '../../data/certificates';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { playBookOpenSound, playSceneHoverSound } from '../../utils/soundEngine';

interface ShelfBookDescriptor {
  id: string;
  volumeNumber: string;
  shortTitle: string;
  category: string;
  coverColor: string;
  accentColor: string;
  colophon: string;
  isSpecialEdition?: boolean;
}

const SHELF_BOOKS: ShelfBookDescriptor[] = [
  ...NOTEBOOK_VAULT.map((nb: NotebookEntry) => ({
    id: nb.id,
    volumeNumber: nb.volumeNumber,
    shortTitle: nb.shortTitle,
    category: nb.category,
    coverColor: nb.coverColor,
    accentColor: nb.accentColor,
    colophon: 'NOTEBOOKLM ARCHIVE',
  })),
  {
    id: CERTIFICATIONS_VOLUME_META.id,
    volumeNumber: CERTIFICATIONS_VOLUME_META.volumeNumber,
    shortTitle: CERTIFICATIONS_VOLUME_META.shortTitle,
    category: CERTIFICATIONS_VOLUME_META.category.en,
    coverColor: CERTIFICATIONS_VOLUME_META.coverColor,
    accentColor: CERTIFICATIONS_VOLUME_META.accentColor,
    colophon: 'VERIFIED CREDENTIALS',
    isSpecialEdition: true,
  },
];

// Shelved collector's hardcover dimensions matched to East-wall Bay 2 bookshelves
// (regular GLB books are 0.257 deep × 0.368 tall × 0.081 thick inside 0.098 gaps).
const BOOK_W = 0.29;
const BOOK_H = 0.43;
const BOOK_D = 0.084;
const COVER_THICK = 0.011;
const PAGE_W = BOOK_W - 0.022;
const PAGE_H = BOOK_H - 0.026;
const PAGE_D = BOOK_D - COVER_THICK * 2 - 0.004;

// Bay 2 shelf board top surfaces (after CenteredGlbLibrary normalization + library offset [0, 0, -2])
const SHELF_X_CENTER = 5.13; // Spine sits at x=4.985 (~0.05 proud of regular spines at x=5.034)
const TIER_4_FLOOR_Y = 2.269;
const TIER_3_FLOOR_Y = 1.547;

export interface BookSlotTransform {
  position: [number, number, number];
  rotationY: number;
  outwardNormal: [number, number, number];
}

// Six unobstructed slots directly inside Bay 2 (z = -4.30..-2.77, facing -X toward the library center)
const SHELF_BOOK_SLOTS: readonly BookSlotTransform[] = [
  // Vol. I — Tier 4, Top-Left outer natural gap (-4.064..-3.966)
  { position: [SHELF_X_CENTER, TIER_4_FLOOR_Y + BOOK_H / 2, -4.015], rotationY: 0, outwardNormal: [-1, 0, 0] },
  // Vol. II — Tier 4, Top-Left inner slot (-3.795..-3.697)
  { position: [SHELF_X_CENTER, TIER_4_FLOOR_Y + BOOK_H / 2, -3.746], rotationY: 0, outwardNormal: [-1, 0, 0] },
  // Vol. III — Tier 4, Top-Right natural gap (-3.295..-3.197)
  { position: [SHELF_X_CENTER, TIER_4_FLOOR_Y + BOOK_H / 2, -3.246], rotationY: 0, outwardNormal: [-1, 0, 0] },
  // Vol. IV — Tier 3, Bottom-Left natural gap (-3.974..-3.876)
  { position: [SHELF_X_CENTER, TIER_3_FLOOR_Y + BOOK_H / 2, -3.925], rotationY: 0, outwardNormal: [-1, 0, 0] },
  // Vol. V — Tier 3, Bottom-Right natural gap (-3.115..-3.017)
  { position: [SHELF_X_CENTER, TIER_3_FLOOR_Y + BOOK_H / 2, -3.066], rotationY: 0, outwardNormal: [-1, 0, 0] },
  // Vol. VI — Tier 3, Center Collector's Certifications Codex (proud 0.015m so antique-gold spine stands out)
  { position: [SHELF_X_CENTER - 0.015, TIER_3_FLOOR_Y + BOOK_H / 2, -3.5], rotationY: 0, outwardNormal: [-1, 0, 0] },
];

export const LIBRARY_SHELF_CAMERA = {
  desktop: {
    position: [2.5, 2.22, -3.35] as [number, number, number],
    target: [5.05, 2.12, -3.54] as [number, number, number],
  },
  mobile: {
    position: [1.65, 2.25, -3.45] as [number, number, number],
    target: [5.05, 2.12, -3.54] as [number, number, number],
  },
};

/**
 * Returns the exact shelf-slot world transform for one of the 5 interactive NotebookLM books
 * nestled among the surrounding library books inside East-wall Bay 2.
 */
export function getNotebookBookTransform(index: number): BookSlotTransform {
  const safeIdx = Math.max(0, Math.min(SHELF_BOOK_SLOTS.length - 1, index));
  return SHELF_BOOK_SLOTS[safeIdx];
}

function createFrontCoverTexture(entry: ShelfBookDescriptor, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 704;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich hardcover cloth gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 704);
    grad.addColorStop(0, entry.coverColor);
    grad.addColorStop(1, '#060a14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 704);

    // Subtle vertical cloth weave sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let x = 0; x < 512; x += 6) {
      ctx.fillRect(x, 0, 2, 704);
    }

    // Subtle spine crease groove near left edge
    const spineShadow = ctx.createLinearGradient(0, 0, 44, 0);
    spineShadow.addColorStop(0, 'rgba(0,0,0,0.55)');
    spineShadow.addColorStop(0.55, 'rgba(255,255,255,0.06)');
    spineShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spineShadow;
    ctx.fillRect(0, 0, 44, 704);

    // Outer & inner hairline foil frame
    ctx.strokeStyle = entry.accentColor;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.78;
    ctx.strokeRect(42, 34, 434, 636);
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.36;
    ctx.strokeRect(54, 46, 410, 612);
    ctx.globalAlpha = 1;

    // Top volume numeral
    ctx.fillStyle = entry.accentColor;
    ctx.font = '600 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`VOLUME ${entry.volumeNumber}`, 260, 108);

    // Delicate geometric emblem
    ctx.save();
    ctx.translate(260, 240);
    ctx.strokeStyle = entry.accentColor;
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-36, -36, 72, 72);
    ctx.restore();

    // Central crisp title (word-wrapped cleanly)
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 34px Georgia, serif';
    ctx.textAlign = 'center';
    const words = entry.shortTitle.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (ctx.measureText(candidate).width > 340 && current) {
        lines.push(current);
        current = w;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);

    const startY = 392 - ((lines.length - 1) * 44) / 2;
    lines.forEach((line, i) => {
      ctx.fillText(line, 260, startY + i * 44);
    });

    // Hairline divider
    ctx.strokeStyle = entry.accentColor;
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(180, 468);
    ctx.lineTo(340, 468);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Category subtitle
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 18px sans-serif';
    ctx.fillText(entry.category, 260, 510);

    // Bottom colophon
    ctx.fillStyle = entry.accentColor;
    ctx.globalAlpha = 0.85;
    ctx.font = '600 15px monospace';
    ctx.fillText(entry.colophon, 260, 622);
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createSpineTexture(entry: ShelfBookDescriptor, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich cloth base with subtle cylindrical spine shading along left/right edges
    const grad = ctx.createLinearGradient(0, 0, 160, 0);
    grad.addColorStop(0, '#070b14');
    grad.addColorStop(0.18, entry.coverColor);
    grad.addColorStop(0.5, entry.coverColor);
    grad.addColorStop(0.82, entry.coverColor);
    grad.addColorStop(1, '#070b14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 160, 640);

    // Luminous hairline vertical frame along spine edges
    ctx.strokeStyle = entry.accentColor;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.65;
    ctx.strokeRect(14, 24, 132, 592);
    ctx.globalAlpha = 1;

    // Top & bottom metallic foil bars
    ctx.fillStyle = entry.accentColor;
    ctx.fillRect(14, 58, 132, 9);
    ctx.fillRect(14, 134, 132, 4);
    ctx.fillRect(14, 542, 132, 4);
    ctx.fillRect(14, 574, 132, 9);

    // Bold Roman numeral badge near top for instant shelf readability
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(entry.volumeNumber, 80, 112);

    // High-contrast vertical spine title
    ctx.save();
    ctx.translate(80, 340);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(entry.shortTitle.slice(0, 22), 0, 9);
    ctx.restore();

    // Small glowing diamond emblem at spine foot
    ctx.save();
    ctx.translate(80, 560);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = entry.accentColor;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createInnerPageTexture(entry: ShelfBookDescriptor, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 352;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#f4ede0';
    ctx.fillRect(0, 0, 256, 352);

    ctx.fillStyle = '#1e293b';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText(`Vol. ${entry.volumeNumber}`, 26, 44);

    ctx.fillStyle = '#334155';
    ctx.fillRect(26, 56, 120, 2);

    ctx.fillStyle = 'rgba(30, 41, 59, 0.42)';
    for (let y = 80; y < 306; y += 16) {
      const w = y % 48 === 0 ? 150 : 196;
      ctx.fillRect(26, y, w, 4);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

interface BookTomeProps {
  entry: ShelfBookDescriptor;
  index: number;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (id: string) => void;
  maxAnisotropy: number;
  reducedMotion: boolean;
}

const BookTome: React.FC<BookTomeProps> = ({
  entry,
  index,
  isSelected,
  isDimmed,
  onSelect,
  maxAnisotropy,
  reducedMotion,
}) => {
  const [hovered, setHovered] = useState(false);
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverRef = useRef<THREE.Group>(null);
  const bandMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const slot = useMemo(() => getNotebookBookTransform(index), [index]);

  const textures = useMemo(() => {
    return {
      cover: createFrontCoverTexture(entry, maxAnisotropy),
      spine: createSpineTexture(entry, maxAnisotropy),
      innerPage: createInnerPageTexture(entry, maxAnisotropy),
    };
  }, [entry, maxAnisotropy]);

  useEffect(() => {
    return () => {
      textures.cover.dispose();
      textures.spine.dispose();
      textures.innerPage.dispose();
    };
  }, [textures]);

  useEffect(() => {
    window.dispatchEvent(new Event(hovered ? 'cursor-hover-start' : 'cursor-hover-end'));
    return () => {
      if (hovered) {
        window.dispatchEvent(new Event('cursor-hover-end'));
      }
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (rootRef.current) {
      // Pull smoothly out of the East bookshelf along outwardNormal (-X)
      const pullDist = isSelected ? 0.56 : hovered ? 0.16 : 0;
      const targetX = slot.position[0] + slot.outwardNormal[0] * pullDist;
      const targetY = slot.position[1] + (isSelected ? 0.04 : hovered ? 0.015 : 0);
      const targetZ = slot.position[2] + slot.outwardNormal[2] * pullDist;

      // Resting: spine faces -X (rotationY = 0). Selected: rotates -90° so embossed front cover faces -X.
      const targetRotY = isSelected ? -Math.PI / 2 : slot.rotationY;
      // Subtle top-forward tilt when hovered (as if a finger tips the spine out from the shelf)
      const targetRotZ = isSelected ? 0 : hovered ? 0.065 : 0;
      const targetRotX = isSelected ? -0.05 : 0;
      const targetScale = isSelected ? 1.42 : hovered ? 1.04 : isDimmed ? 0.98 : 1.0;

      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX, 7, dt);
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, targetY, 7, dt);
      rootRef.current.position.z = THREE.MathUtils.damp(rootRef.current.position.z, targetZ, 7, dt);
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 6, dt);
      rootRef.current.rotation.z = THREE.MathUtils.damp(rootRef.current.rotation.z, targetRotZ, 7, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX, 7, dt);

      const nextS = THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 7, dt);
      rootRef.current.scale.set(nextS, nextS, nextS);
    }

    if (frontCoverRef.current) {
      // Hinge open ~105° when selected, subtle peek when hovered
      const targetAngle = isSelected ? -1.82 : hovered ? -0.06 : 0;
      frontCoverRef.current.rotation.y = THREE.MathUtils.damp(
        frontCoverRef.current.rotation.y,
        targetAngle,
        7,
        dt
      );
    }

    // Gentle breathing metallic sheen on the spine bands so visitors easily spot the 5 volumes on the shelf
    const pulse = reducedMotion ? 0.55 : 0.45 + Math.sin(t * 1.9 + index * 1.1) * 0.2;
    const bandIntensity = isSelected ? 1.0 : hovered ? 0.95 : pulse;
    for (const mat of bandMatRefs.current) {
      if (mat) {
        mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, bandIntensity, 6, dt);
      }
    }
  });

  return (
    <group
      ref={rootRef}
      position={slot.position}
      rotation={[0, slot.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        playBookOpenSound();
        onSelect(entry.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        playSceneHoverSound('book');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
    >
      {/* 1. Back hardcover board */}
      <mesh position={[0, 0, -BOOK_D / 2 + COVER_THICK / 2]}>
        <boxGeometry args={[BOOK_W, BOOK_H, COVER_THICK]} />
        <meshStandardMaterial color={entry.coverColor} roughness={0.68} metalness={0.14} />
      </mesh>

      {/* 2. Spine along -X edge (faces straight out of the East bookshelf toward the room) */}
      <mesh position={[-BOOK_W / 2 - 0.001, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[BOOK_D - 0.004, BOOK_H - 0.004]} />
        <meshStandardMaterial
          map={textures.spine}
          emissiveMap={textures.spine}
          emissive={entry.accentColor}
          emissiveIntensity={isSelected ? 0.5 : hovered ? 0.48 : 0.24}
          roughness={0.5}
          metalness={0.18}
        />
      </mesh>
      <mesh position={[-BOOK_W / 2 + COVER_THICK / 2, 0, 0]}>
        <boxGeometry args={[COVER_THICK, BOOK_H, BOOK_D]} />
        <meshStandardMaterial color={entry.coverColor} roughness={0.62} metalness={0.16} />
      </mesh>

      {/* 3. Raised gilded/accent spine ribs that catch the shelf light */}
      {[-0.145, 0.145].map((bandY, bi) => (
        <mesh key={bi} position={[-BOOK_W / 2 - 0.0025, bandY, 0]}>
          <boxGeometry args={[0.007, 0.012, BOOK_D + 0.004]} />
          <meshStandardMaterial
            ref={(el) => {
              bandMatRefs.current[bi] = el;
            }}
            color={entry.accentColor}
            emissive={entry.accentColor}
            emissiveIntensity={0.5}
            metalness={0.86}
            roughness={0.22}
          />
        </mesh>
      ))}

      {/* 4. Archival cream page block */}
      <mesh position={[0.007, 0, 0]}>
        <boxGeometry args={[PAGE_W, PAGE_H, PAGE_D]} />
        <meshStandardMaterial color="#ece5d6" roughness={0.86} metalness={0.02} />
      </mesh>

      {/* 5. Inner printed page face (revealed as front cover swings open) */}
      <mesh position={[0.008, 0, PAGE_D / 2 + 0.0015]}>
        <planeGeometry args={[PAGE_W - 0.014, PAGE_H - 0.014]} />
        <meshStandardMaterial
          map={textures.innerPage}
          emissiveMap={textures.innerPage}
          emissive="#fffaf0"
          emissiveIntensity={isSelected ? 0.35 : 0.08}
          roughness={0.85}
          metalness={0.02}
        />
      </mesh>

      {/* 6. Hinged front cover group (pivoted cleanly at the left spine edge) */}
      <group ref={frontCoverRef} position={[-BOOK_W / 2, 0, BOOK_D / 2 - COVER_THICK / 2]}>
        <mesh position={[BOOK_W / 2, 0, 0]}>
          <boxGeometry args={[BOOK_W, BOOK_H, COVER_THICK]} />
          <meshStandardMaterial color={entry.coverColor} roughness={0.64} metalness={0.16} />
        </mesh>
        {/* Front embossed artwork plate */}
        <mesh position={[BOOK_W / 2, 0, COVER_THICK / 2 + 0.0012]}>
          <planeGeometry args={[BOOK_W - 0.008, BOOK_H - 0.008]} />
          <meshStandardMaterial
            map={textures.cover}
            emissiveMap={textures.cover}
            emissive={entry.accentColor}
            emissiveIntensity={hovered || isSelected ? 0.3 : 0.14}
            roughness={0.54}
            metalness={0.14}
          />
        </mesh>
        {/* Outer metallic corner clasps */}
        {[
          [BOOK_W - 0.022, BOOK_H / 2 - 0.022],
          [BOOK_W - 0.022, -BOOK_H / 2 + 0.022],
        ].map(([cx, cy], ci) => (
          <mesh key={ci} position={[cx, cy, COVER_THICK / 2 + 0.003]}>
            <boxGeometry args={[0.032, 0.032, 0.005]} />
            <meshStandardMaterial color={entry.accentColor} metalness={0.92} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* 7. Silk bookmark ribbon draping gently over the wooden shelf lip */}
      <mesh position={[-BOOK_W / 2 + 0.012, -BOOK_H / 2 - 0.02, 0]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.005, 0.055, 0.024]} />
        <meshStandardMaterial
          color={entry.accentColor}
          emissive={entry.accentColor}
          emissiveIntensity={hovered || isSelected ? 0.75 : 0.35}
          roughness={0.42}
          metalness={0.12}
        />
      </mesh>

      {/* Lightweight hover label positioned cleanly in front of the shelf (no backdrop-blur over WebGL) */}
      {hovered && !isSelected && (
        <Html
          position={[-BOOK_W / 2 - 0.08, BOOK_H / 2 + 0.11, 0]}
          center
          distanceFactor={4.8}
          style={{ pointerEvents: 'none' }}
        >
          <div className="pointer-events-none whitespace-nowrap rounded-lg border border-white/15 bg-[#070b14]/95 px-2.5 py-1 text-center shadow-[0_8px_24px_rgba(0,0,0,0.68)]">
            <div className="text-[10px] font-medium tracking-wide text-slate-400">
              Vol. {entry.volumeNumber} · {entry.category}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-white">
              {entry.shortTitle}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

interface InteractiveNotebookBooksProps {
  selectedBookId: string | null;
  onSelectBook: (bookId: string) => void;
  visible?: boolean;
}

export const InteractiveNotebookBooks: React.FC<InteractiveNotebookBooksProps> = ({
  selectedBookId,
  onSelectBook,
  visible = true,
}) => {
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => Math.min(gl.capabilities.getMaxAnisotropy(), 16), [gl]);
  const reducedMotion = usePrefersReducedMotion();

  if (!visible) return null;

  return (
    <group name="interactive-notebook-books">
      {/* Subtle dedicated museum shelf accent wash illuminating Bay 2 spines & surrounding volumes */}
      <pointLight
        position={[3.65, 2.45, -3.54]}
        color="#e0f2fe"
        intensity={2.4}
        distance={5.5}
        decay={1.8}
      />

      {SHELF_BOOKS.map((entry, index) => (
        <BookTome
          key={entry.id}
          entry={entry}
          index={index}
          isSelected={selectedBookId === entry.id}
          isDimmed={selectedBookId !== null && selectedBookId !== entry.id}
          onSelect={onSelectBook}
          maxAnisotropy={maxAnisotropy}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
};

export default InteractiveNotebookBooks;
