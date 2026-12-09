import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { playClickSound, playHoverSound } from '../../utils/soundEngine';
import {
  extendGlbLoaderWithPreDraco,
  glbLoadingManager,
  prewarmDracoDecompressor,
  subscribeGlbLoaderSettled,
} from '../../utils/preDracoDecompressor';
import SectionTitle3D from './SectionTitle3D';
import cuadroThroneSageUrl from '../../assets/images/cuadro_throne_sage_1796787881968.webp';
import cuadroLeonardoUrl from '../../assets/images/cuadro_leonardo_portrait_1796787884352.webp';
import cuadroCreationHandsUrl from '../../assets/images/cuadro_creation_hands_1796787885077.webp';
import cuadroMeltingClocksUrl from '../../assets/images/cuadro_melting_clocks_1796787884484.webp';
import cuadroCubistPortraitUrl from '../../assets/images/cuadro_cubist_portrait_1796787887410.webp';
import cuadroMozartPortraitUrl from '../../assets/images/cuadro_mozart_portrait_1796787887470.webp';
import laptopCodexScreenUrl from '../../assets/images/laptop_codex_blueprint_1796790065548.webp';
import iphoneCreationScreenUrl from '../../assets/images/iphone_creation_spark_1796790069352.webp';

export { glbLoadingManager };

export const LIBRARY_URL = './models/library_low_poly.glb';
export const PROJECTOR_URL = './models/hologram_projector_with_hologram.glb';
export const LAPTOP_URL = './models/laptop_and_mouse.glb';
export const IPHONE_URL = './models/iphone_15_pro_max_made_in_blender.glb';

const ROOM_GLB_URLS = [LIBRARY_URL, PROJECTOR_URL, LAPTOP_URL, IPHONE_URL] as const;

// High-definition artwork replacements for the 6 low-resolution (128px-256px) wall paintings
const HD_CUADRO_TEXTURES: Record<string, string> = {
  lambert30: cuadroThroneSageUrl,
  lambert21: cuadroLeonardoUrl,
  lambert22: cuadroCreationHandsUrl,
  lambert26: cuadroMeltingClocksUrl,
  lambert27: cuadroCubistPortraitUrl,
  lambert25: cuadroMozartPortraitUrl,
};

function configureCrispPaintingTexture(tex: THREE.Texture, maxAnisotropy: number): void {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
}

/**
 * Clones a flat display mesh's geometry and writes clean full-bleed planar UVs
 * from its local X/Y bounding box so custom artwork maps edge-to-edge upright
 * without inheriting UV-atlas crops from the original GLB.
 */
function applyPlanarScreenUvs(mesh: THREE.Mesh, facingSignOverride?: number): THREE.BufferGeometry {
  const geom = mesh.geometry.clone();
  geom.computeBoundingBox();
  const bb = geom.boundingBox;
  const posAttr = geom.attributes.position;
  if (!bb || !posAttr) {
    mesh.geometry = geom;
    return geom;
  }

  let facingSign = facingSignOverride ?? 1;
  if (facingSignOverride === undefined) {
    if (!geom.attributes.normal) {
      geom.computeVertexNormals();
    }
    const normAttr = geom.attributes.normal;
    if (normAttr && normAttr.count > 0) {
      let sumZ = 0;
      for (let i = 0; i < normAttr.count; i++) {
        sumZ += normAttr.getZ(i);
      }
      facingSign = sumZ >= 0 ? 1 : -1;
    }
  }

  const spanX = bb.max.x - bb.min.x || 1;
  const spanY = bb.max.y - bb.min.y || 1;
  const uvs = new Float32Array(posAttr.count * 2);

  for (let i = 0; i < posAttr.count; i++) {
    const rawU = (posAttr.getX(i) - bb.min.x) / spanX;
    const rawV = (posAttr.getY(i) - bb.min.y) / spanY;
    // Flip horizontal U when display front faces local -Z so artwork stays unmirrored
    uvs[i * 2] = facingSign < 0 ? 1 - rawU : rawU;
    uvs[i * 2 + 1] = rawV;
  }

  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  mesh.geometry = geom;
  return geom;
}

const TARGET_ROOM_SPAN = 22;
const FLOOR_Y = -0.58;

// Pre-allocated colors for zero-GC cyber LED animation inside useFrame
const _ledCyan = new THREE.Color('#00f0ff');
const _ledBlue = new THREE.Color('#3b82f6');
const _ledPink = new THREE.Color('#ec4899');
const _ledViolet = new THREE.Color('#a855f7');
const _ledWorkPrimary = new THREE.Color();
const _ledWorkSecondary = new THREE.Color();

const settledUrls = new Set<string>();
const loadedUrls = new Set<string>();
const failedUrls = new Set<string>();
const glbListeners = new Set<(loaded: number, total: number) => void>();
const statusListeners = new Set<() => void>();
let preloadedAll = false;

export interface RoomGlbStatus {
  libraryLoaded: boolean;
  libraryFailed: boolean;
  projectorLoaded: boolean;
  projectorFailed: boolean;
  laptopLoaded: boolean;
  laptopFailed: boolean;
  phoneLoaded: boolean;
  phoneFailed: boolean;
}

function readRoomGlbStatus(): RoomGlbStatus {
  return {
    libraryLoaded: loadedUrls.has(LIBRARY_URL),
    libraryFailed: failedUrls.has(LIBRARY_URL),
    projectorLoaded: loadedUrls.has(PROJECTOR_URL),
    projectorFailed: failedUrls.has(PROJECTOR_URL),
    laptopLoaded: loadedUrls.has(LAPTOP_URL),
    laptopFailed: failedUrls.has(LAPTOP_URL),
    phoneLoaded: loadedUrls.has(IPHONE_URL),
    phoneFailed: failedUrls.has(IPHONE_URL),
  };
}

subscribeGlbLoaderSettled((url, ok) => {
  if ((ROOM_GLB_URLS as readonly string[]).includes(url) && !settledUrls.has(url)) {
    settledUrls.add(url);
    if (ok) loadedUrls.add(url);
    else failedUrls.add(url);
    const current = getGlbLoadProgress();
    glbListeners.forEach((cb) => cb(current.loaded, current.total));
    statusListeners.forEach((cb) => cb());
  }
});

export function getGlbLoadProgress(): { loaded: number; total: number } {
  return { loaded: settledUrls.size, total: ROOM_GLB_URLS.length };
}

export function subscribeGlbProgress(cb: (loaded: number, total: number) => void): () => void {
  glbListeners.add(cb);
  const current = getGlbLoadProgress();
  cb(current.loaded, current.total);
  return () => {
    glbListeners.delete(cb);
  };
}

/**
 * Pre-warms the local Draco WASM decompressor and kicks off parallel `useGLTF.preload`
 * fetches for all room GLB assets so they decode concurrently before render.
 */
export function preloadAllRoomGlbs(): void {
  if (preloadedAll) return;
  preloadedAll = true;
  prewarmDracoDecompressor();
  for (const url of ROOM_GLB_URLS) {
    useGLTF.preload(url, false, true, extendGlbLoaderWithPreDraco);
  }
}

function useRoomGltf(url: string) {
  return useGLTF(url, false, true, extendGlbLoaderWithPreDraco);
}

/**
 * Reactive non-suspending hook tracking which Draco GLBs have loaded or failed,
 * allowing Experience to stream each GLB progressively in its own Suspense boundary.
 */
export function useRoomGlbStatus(): RoomGlbStatus {
  const [status, setStatus] = useState<RoomGlbStatus>(readRoomGlbStatus);

  useEffect(() => {
    preloadAllRoomGlbs();
    const update = () => setStatus(readRoomGlbStatus());
    statusListeners.add(update);
    update();
    return () => {
      statusListeners.delete(update);
    };
  }, []);

  return status;
}

const disposeClonedMaterials = (root: THREE.Object3D | null): void => {
  if (!root) return;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    const mat = mesh.material;
    if (mat) {
      const mats = Array.isArray(mat) ? mat : [mat];
      for (const m of mats) {
        if (m) m.dispose();
      }
    }
  });
};

interface HdPaintingSlot {
  mat: THREE.MeshStandardMaterial;
  url: string;
}

function styleLibraryMaterial(
  mat: THREE.Material,
  primaryLedMats: THREE.MeshStandardMaterial[],
  secondaryLedMats: THREE.MeshStandardMaterial[],
  hdPaintingSlots: HdPaintingSlot[],
  maxAnisotropy: number
): THREE.Material {
  const cloned = mat.clone();
  if (!(cloned instanceof THREE.MeshStandardMaterial)) return cloned;

  const name = (cloned.name || '').toLowerCase();

  // Cyber architectural LED luminaires
  if (name.includes('lumin')) {
    cloned.color.set('#e0ffff');
    cloned.emissive.set('#00f0ff');
    cloned.emissiveIntensity = 2.1;
    cloned.roughness = 0.2;
    cloned.metalness = 0.1;
    cloned.toneMapped = false;
    primaryLedMats.push(cloned);
    return cloned;
  }

  // Translucent cyan cyber glass
  if (name.includes('vidro')) {
    cloned.color.set('#38bdf8');
    cloned.emissive.set('#00f0ff');
    cloned.emissiveIntensity = 1.45;
    cloned.roughness = 0.12;
    cloned.metalness = 0.2;
    cloned.transparent = true;
    cloned.opacity = 0.64;
    cloned.toneMapped = false;
    primaryLedMats.push(cloned);
    return cloned;
  }

  // Magenta/pink cyber accent trim
  if (name.includes('rosinha')) {
    cloned.color.set('#f472b6');
    cloned.emissive.set('#ec4899');
    cloned.emissiveIntensity = 1.6;
    cloned.roughness = 0.25;
    cloned.metalness = 0.28;
    cloned.toneMapped = false;
    secondaryLedMats.push(cloned);
    return cloned;
  }

  // Keep textured book covers and wall cuadros crisp and clearly illuminated
  if (cloned.map) {
    configureCrispPaintingTexture(cloned.map, maxAnisotropy);
    cloned.color.set('#ffffff');
    cloned.emissiveMap = cloned.map;
    cloned.emissive.set('#f8fafc');
    cloned.emissiveIntensity = 0.24;
    cloned.roughness = 0.52;
    cloned.metalness = 0.05;

    const hdUrl = HD_CUADRO_TEXTURES[name];
    if (hdUrl) {
      hdPaintingSlots.push({ mat: cloned, url: hdUrl });
    }
    return cloned;
  }

  // Lifted cyber-slate tones so floor, stairs, tables, and shelves read clearly under light
  if (name === 'madeira') {
    cloned.color.set('#22324a');
    cloned.roughness = 0.54;
    cloned.metalness = 0.22;
  } else if (name.includes('madeira_clara')) {
    // Distinct cool steel-slate for reading tables, stair treads & trim
    cloned.color.set('#385175');
    cloned.roughness = 0.44;
    cloned.metalness = 0.26;
  } else if (name.includes('vinho')) {
    cloned.color.set('#39215b');
    cloned.emissive.set('#7c3aed');
    cloned.emissiveIntensity = 0.22;
    cloned.roughness = 0.48;
    cloned.metalness = 0.22;
  } else if (name.includes('azul_esc')) {
    cloned.color.set('#1a3d6e');
    cloned.emissive.set('#0ea5e9');
    cloned.emissiveIntensity = 0.14;
    cloned.roughness = 0.42;
    cloned.metalness = 0.32;
  } else if (name.includes('preto')) {
    // Dark gunmetal slate (shows bevels & shape without crushing to pure black)
    cloned.color.set('#1b2436');
    cloned.roughness = 0.4;
    cloned.metalness = 0.42;
  } else if (name.includes('pastel_escuro')) {
    cloned.color.set('#293b59');
    cloned.roughness = 0.48;
    cloned.metalness = 0.24;
  } else if (name.includes('pastel')) {
    cloned.color.set('#3e5478');
    cloned.roughness = 0.46;
    cloned.metalness = 0.2;
  } else {
    cloned.color.set('#2e4363');
    cloned.roughness = 0.46;
    cloned.metalness = 0.24;
  }

  return cloned;
}

export const CenteredGlbLibrary: React.FC = () => {
  const gltf = useRoomGltf(LIBRARY_URL);
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => Math.min(gl.capabilities.getMaxAnisotropy(), 16), [gl]);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const crownStripMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const baseStripMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const cyanLedLightRef = useRef<THREE.PointLight>(null);
  const violetLedLightRef = useRef<THREE.PointLight>(null);

  const prepared = useMemo(() => {
    if (!gltf?.scene) return null;

    const primaryLedMats: THREE.MeshStandardMaterial[] = [];
    const secondaryLedMats: THREE.MeshStandardMaterial[] = [];
    const hdPaintingSlots: HdPaintingSlot[] = [];
    const clonedScene = gltf.scene.clone(true);

    const wrapper = new THREE.Group();
    wrapper.add(clonedScene);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const horizSpan = Math.max(size.x, size.z) || 1;
    const scaleFactor = TARGET_ROOM_SPAN / horizSpan;

    wrapper.scale.multiplyScalar(scaleFactor);
    wrapper.position.set(
      -center.x * scaleFactor,
      FLOOR_Y - box.min.y * scaleFactor,
      -center.z * scaleFactor
    );
    wrapper.updateMatrixWorld(true);

    const normBox = new THREE.Box3().setFromObject(wrapper);
    const normSize = new THREE.Vector3();
    normBox.getSize(normSize);

    // Hide the single static book replaced by Interactive NotebookLM Volume II on Bay 2 Tier 4
    const REPLACED_STATIC_BOOK_NODES = new Set(['polySurface115_Madeira_0']);

    wrapper.traverse((obj) => {
      if (REPLACED_STATIC_BOOK_NODES.has(obj.name)) {
        obj.visible = false;
        return;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.receiveShadow = true;
        mesh.castShadow = false;
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) =>
            styleLibraryMaterial(m, primaryLedMats, secondaryLedMats, hdPaintingSlots, maxAnisotropy)
          );
        } else if (mesh.material) {
          mesh.material = styleLibraryMaterial(
            mesh.material,
            primaryLedMats,
            secondaryLedMats,
            hdPaintingSlots,
            maxAnisotropy
          );
        }
      }
    });

    return {
      wrapper,
      animations: gltf.animations ?? [],
      primaryLedMats,
      secondaryLedMats,
      hdPaintingSlots,
      bounds: {
        minX: normBox.min.x,
        maxX: normBox.max.x,
        minY: normBox.min.y,
        maxY: normBox.max.y,
        minZ: normBox.min.z,
        maxZ: normBox.max.z,
        width: normSize.x,
        depth: normSize.z,
      },
    };
  }, [gltf, maxAnisotropy]);

  useEffect(() => {
    if (!prepared || prepared.hdPaintingSlots.length === 0) return;

    let cancelled = false;
    const loader = new THREE.TextureLoader(glbLoadingManager);
    const loadedTextures: THREE.Texture[] = [];

    for (const slot of prepared.hdPaintingSlots) {
      loader.load(
        slot.url,
        (tex) => {
          if (cancelled) {
            tex.dispose();
            return;
          }
          // Embedded GLB artwork was stored vertically flipped for glTF flipY=false;
          // upright HD JPGs use flipY=true to align right-side up on the frame UVs.
          tex.flipY = true;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          configureCrispPaintingTexture(tex, maxAnisotropy);
          loadedTextures.push(tex);
          slot.mat.map = tex;
          slot.mat.emissiveMap = tex;
          slot.mat.needsUpdate = true;
        },
        undefined,
        () => {
          // Keep original GLB texture as graceful fallback if an HD image fails to load
        }
      );
    }

    return () => {
      cancelled = true;
      for (const tex of loadedTextures) {
        tex.dispose();
      }
    };
  }, [prepared, maxAnisotropy]);

  useEffect(() => {
    if (!prepared) return;
    return () => {
      disposeClonedMaterials(prepared.wrapper);
    };
  }, [prepared]);

  useEffect(() => {
    mixerRef.current?.stopAllAction();
    mixerRef.current = null;
    if (prepared && prepared.animations.length > 0) {
      const mixer = new THREE.AnimationMixer(prepared.wrapper);
      prepared.animations.forEach((clip) => {
        mixer.clipAction(clip).play();
      });
      mixerRef.current = mixer;
    }
    return () => {
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
    };
  }, [prepared]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (mixerRef.current) {
      mixerRef.current.update(dt);
    }
    if (!prepared) return;

    const t = prefersReducedMotion ? 0 : state.clock.getElapsedTime();
    const wave1 = (Math.sin(t * 0.85) + 1) * 0.5;
    const wave2 = (Math.cos(t * 0.72) + 1) * 0.5;

    _ledWorkPrimary.copy(_ledCyan).lerp(_ledBlue, wave1 * 0.55);
    _ledWorkSecondary.copy(_ledPink).lerp(_ledViolet, wave2 * 0.65);

    const primaryPulse = 2.0 + Math.sin(t * 1.4) * 0.4;
    const secondaryPulse = 1.65 + Math.cos(t * 1.2) * 0.3;

    for (const mat of prepared.primaryLedMats) {
      mat.emissive.copy(_ledWorkPrimary);
      mat.emissiveIntensity = primaryPulse;
    }
    for (const mat of prepared.secondaryLedMats) {
      mat.emissive.copy(_ledWorkSecondary);
      mat.emissiveIntensity = secondaryPulse;
    }

    if (crownStripMatRef.current) {
      crownStripMatRef.current.color.copy(_ledWorkPrimary).multiplyScalar(1.85);
    }
    if (baseStripMatRef.current) {
      baseStripMatRef.current.color.copy(_ledWorkSecondary).multiplyScalar(1.65);
    }
    if (cyanLedLightRef.current) {
      cyanLedLightRef.current.color.set('#bae6fd');
      cyanLedLightRef.current.intensity = 4.4 + Math.sin(t * 1.4) * 0.45;
    }
    if (violetLedLightRef.current) {
      violetLedLightRef.current.color.set('#e0e7ff');
      violetLedLightRef.current.intensity = 4.4 + Math.cos(t * 1.2) * 0.45;
    }
  });

  if (!prepared) return null;

  const { bounds } = prepared;
  const backZ = bounds.minZ + 0.14;
  const stripWidth = bounds.width * 0.94;
  const upperLedY = bounds.maxY - 0.28;
  const floorTrimY = bounds.minY + 0.02;
  const upperLightY = bounds.maxY - 1.3;

  return (
    <group name="centered-glb-library">
      <primitive object={prepared.wrapper} />

      {/* Upper & back-base horizontal cyber LED bars + balanced interior illumination */}
      <group>
        <mesh position={[0, upperLedY, backZ]}>
          <boxGeometry args={[stripWidth, 0.045, 0.045]} />
          <meshBasicMaterial ref={crownStripMatRef} color={[0, 1.85, 2.0]} toneMapped={false} />
        </mesh>
        <mesh position={[0, floorTrimY, backZ]}>
          <boxGeometry args={[stripWidth, 0.03, 0.04]} />
          <meshBasicMaterial ref={baseStripMatRef} color={[1.6, 0.55, 1.75]} toneMapped={false} />
        </mesh>

        {/* Clean interior architectural fill lighting bookshelves, stairs, tables & cuadros */}
        <pointLight
          ref={cyanLedLightRef}
          position={[-4.5, upperLightY, -1.8]}
          color="#bae6fd"
          intensity={4.4}
          distance={28}
          decay={1.35}
        />
        <pointLight
          ref={violetLedLightRef}
          position={[4.5, upperLightY, -1.8]}
          color="#e0e7ff"
          intensity={4.4}
          distance={28}
          decay={1.35}
        />
        <pointLight
          position={[0, upperLightY - 0.6, 2.2]}
          color="#e0f2fe"
          intensity={3.6}
          distance={26}
          decay={1.35}
        />
      </group>
    </group>
  );
};

export const GlbHologramProjector: React.FC = () => {
  const gltf = useRoomGltf(PROJECTOR_URL);
  const projectorRef = useRef<THREE.Group>(null);

  const root = useMemo(() => {
    if (!gltf?.scene) return null;
    const wrapper = new THREE.Group();
    const cloned = gltf.scene.clone(true);
    wrapper.add(cloned);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const horizSpan = Math.max(size.x, size.z) || 1;
    const scaleFactor = 2.6 / horizSpan;

    wrapper.scale.multiplyScalar(scaleFactor);
    wrapper.position.set(
      -center.x * scaleFactor,
      -box.min.y * scaleFactor,
      -center.z * scaleFactor
    );

    wrapper.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = true;
      }
    });

    return wrapper;
  }, [gltf]);

  useFrame((state) => {
    if (projectorRef.current) {
      projectorRef.current.rotation.y = state.clock.getElapsedTime() * 0.18;
    }
  });

  if (!root) return null;

  return (
    <group name="glb-hologram-projector">
      <group ref={projectorRef}>
        <primitive object={root} />
      </group>
    </group>
  );
};

interface GlbLaptopStationProps {
  active: boolean;
  onClick: () => void;
  label: string;
  onHoverChange?: (hovering: boolean) => void;
}

interface PreparedDisplayModel {
  wrapper: THREE.Group;
  screenMat: THREE.MeshStandardMaterial | null;
  screenGeom: THREE.BufferGeometry | null;
}

export const GlbLaptopStation: React.FC<GlbLaptopStationProps> = ({
  active,
  onClick,
  label,
  onHoverChange,
}) => {
  const gltf = useRoomGltf(LAPTOP_URL);
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => Math.min(gl.capabilities.getMaxAnisotropy(), 16), [gl]);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const scaleTarget = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    window.dispatchEvent(new Event(hovered ? 'cursor-hover-start' : 'cursor-hover-end'));
  }, [hovered]);

  const prepared = useMemo<PreparedDisplayModel | null>(() => {
    if (!gltf?.scene) return null;
    const wrapper = new THREE.Group();
    const cloned = gltf.scene.clone(true);
    wrapper.add(cloned);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const horizSpan = Math.max(size.x, size.z) || 1;
    const scaleFactor = 2.15 / horizSpan;

    wrapper.scale.multiplyScalar(scaleFactor);
    wrapper.position.set(
      -center.x * scaleFactor,
      -box.min.y * scaleFactor,
      -center.z * scaleFactor
    );

    let screenMat: THREE.MeshStandardMaterial | null = null;
    let screenGeom: THREE.BufferGeometry | null = null;

    wrapper.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = true;

        if (mesh.name === 'LaptopLid_LaptopScreen_0') {
          // Laptop screen faces local -Z toward the keyboard; assign dedicated OLED display material
          screenGeom = applyPlanarScreenUvs(mesh, -1);
          screenMat = new THREE.MeshStandardMaterial({
            color: '#070d1a',
            emissive: '#ffffff',
            emissiveIntensity: 0.88,
            roughness: 0.22,
            metalness: 0.08,
          });
          mesh.material = screenMat;
        }
      }
    });

    return { wrapper, screenMat, screenGeom };
  }, [gltf]);

  useEffect(() => {
    if (!prepared) return;
    let cancelled = false;
    let loadedTex: THREE.Texture | null = null;

    if (prepared.screenMat) {
      const mat = prepared.screenMat;
      const loader = new THREE.TextureLoader(glbLoadingManager);
      loader.load(laptopCodexScreenUrl, (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.flipY = true;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        configureCrispPaintingTexture(tex, maxAnisotropy);
        loadedTex = tex;
        mat.color.set('#ffffff');
        mat.map = tex;
        mat.emissiveMap = tex;
        mat.needsUpdate = true;
      });
    }

    return () => {
      cancelled = true;
      loadedTex?.dispose();
    };
  }, [prepared, maxAnisotropy]);

  useEffect(() => {
    if (!prepared) return;
    return () => {
      prepared.screenMat?.dispose();
      prepared.screenGeom?.dispose();
    };
  }, [prepared]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = Math.sin(t * 0.5) * 0.008;
    const s = hovered && !active ? 1.06 : 1;
    groupRef.current.scale.lerp(scaleTarget.set(s, s, s), 0.12);
  });

  if (!prepared) return null;

  return (
    <group
      ref={groupRef}
      name="glb-laptop-station"
      onClick={(e) => {
        e.stopPropagation();
        playClickSound();
        onClick();
      }}
      onPointerOver={() => {
        setHovered(true);
        playHoverSound();
        onHoverChange?.(true);
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverChange?.(false);
      }}
    >
      <primitive object={prepared.wrapper} />
      <SectionTitle3D
        label={label}
        theme="projects"
        position={[0, 1.54, 0.28]}
        hovered={hovered}
        active={active}
        visible={!active}
      />
    </group>
  );
};

interface GlbSmartphoneContactProps {
  active: boolean;
  onClick: () => void;
  label: string;
  visible?: boolean;
}

export const GlbSmartphoneContact: React.FC<GlbSmartphoneContactProps> = ({
  active,
  onClick,
  label,
  visible = true,
}) => {
  const gltf = useRoomGltf(IPHONE_URL);
  const gl = useThree((state) => state.gl);
  const maxAnisotropy = useMemo(() => Math.min(gl.capabilities.getMaxAnisotropy(), 16), [gl]);
  const rootRef = useRef<THREE.Group>(null);
  const floatRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const scaleTarget = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    window.dispatchEvent(new Event(hovered ? 'cursor-hover-start' : 'cursor-hover-end'));
  }, [hovered]);

  const prepared = useMemo<PreparedDisplayModel | null>(() => {
    if (!gltf?.scene) return null;
    const wrapper = new THREE.Group();
    const cloned = gltf.scene.clone(true);
    wrapper.add(cloned);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const targetHeight = 1.55;
    const scaleFactor = targetHeight / (size.y || 1);

    wrapper.scale.multiplyScalar(scaleFactor);
    wrapper.position.set(
      -center.x * scaleFactor,
      -center.y * scaleFactor,
      -center.z * scaleFactor
    );

    let screenMat: THREE.MeshStandardMaterial | null = null;
    let screenGeom: THREE.BufferGeometry | null = null;

    wrapper.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = true;

        const matName = Array.isArray(mesh.material)
          ? mesh.material.map((m) => m.name).join(' ')
          : mesh.material?.name || '';
        if (matName.includes('Natural_Titanium_Screen') || mesh.name === 'Object_7') {
          screenGeom = applyPlanarScreenUvs(mesh);
          screenMat = new THREE.MeshStandardMaterial({
            color: '#060a14',
            emissive: '#ffffff',
            emissiveIntensity: 0.92,
            roughness: 0.18,
            metalness: 0.08,
          });
          mesh.material = screenMat;
        }
      }
    });

    return { wrapper, screenMat, screenGeom };
  }, [gltf]);

  useEffect(() => {
    if (!prepared) return;
    let cancelled = false;
    let loadedTex: THREE.Texture | null = null;

    if (prepared.screenMat) {
      const mat = prepared.screenMat;
      const loader = new THREE.TextureLoader(glbLoadingManager);
      loader.load(iphoneCreationScreenUrl, (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.flipY = true;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        configureCrispPaintingTexture(tex, maxAnisotropy);
        loadedTex = tex;
        mat.color.set('#ffffff');
        mat.map = tex;
        mat.emissiveMap = tex;
        mat.needsUpdate = true;
      });
    }

    return () => {
      cancelled = true;
      loadedTex?.dispose();
    };
  }, [prepared, maxAnisotropy]);

  useEffect(() => {
    if (!prepared) return;
    return () => {
      prepared.screenMat?.dispose();
      prepared.screenGeom?.dispose();
    };
  }, [prepared]);

  useFrame((state) => {
    if (floatRef.current) {
      const t = state.clock.getElapsedTime();
      floatRef.current.rotation.y = -0.22 + Math.sin(t * 0.35) * 0.14;
    }
    if (rootRef.current) {
      const s = visible ? (hovered && !active ? 1.1 : 1) : 0;
      rootRef.current.scale.lerp(scaleTarget.set(s, s, s), 0.1);
    }
  });

  if (!prepared) return null;

  return (
    <group
      ref={rootRef}
      name="glb-iphone-contact"
      onClick={(e) => {
        e.stopPropagation();
        playClickSound();
        onClick();
      }}
      onPointerOver={() => {
        setHovered(true);
        playHoverSound();
      }}
      onPointerOut={() => setHovered(false)}
    >
      <Float speed={1.8} rotationIntensity={0.18} floatIntensity={0.35}>
        <group ref={floatRef}>
          <primitive object={prepared.wrapper} />
        </group>
      </Float>
      <SectionTitle3D
        label={label}
        theme="contact"
        position={[0, 1.26, 0]}
        hovered={hovered}
        active={active}
        visible={visible && !active}
      />
    </group>
  );
};
