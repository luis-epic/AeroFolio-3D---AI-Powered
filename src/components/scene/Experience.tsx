import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Box3, PerspectiveCamera, Vector3 } from 'three';
import { CameraControls, Environment, Lightformer, AdaptiveEvents } from '@react-three/drei';
import CameraControlsImpl from 'camera-controls';
import { Laptop, Brain, Smartphone, TechOrbit, ResumePaper, CoffeeMug } from './SceneElements';
import HoloVideo from './HoloVideo';
import StudioEnvironment from './StudioEnvironment';
import {
  CenteredGlbLibrary,
  GlbHologramProjector,
  GlbLaptopStation,
  GlbSmartphoneContact,
  useRoomGlbStatus,
} from './GlbRoomElements';
import { CAMERA_POSITIONS } from '../../config/constants';
import type { Section } from '../../types';
import { DEFAULT_ROOM_LAYOUT } from '../../utils/roomLayoutStore';
import {
  DEFAULT_TOUR_STOPS,
  setActiveTourSubLabel,
  type CameraBridge,
  type CameraPose,
} from '../../utils/cameraTourStore';
import { NOTEBOOK_VAULT } from '../../data/knowledgeVault';
import { CERTIFICATES_BOOK_ID } from '../../data/certificates';
import InteractiveNotebookBooks, {
  getNotebookBookTransform,
  LIBRARY_SHELF_CAMERA,
} from './InteractiveNotebookBooks';
import CustomGalleryFrames from './CustomGalleryFrames';
import { GALLERY_WALL_SLOTS, findSlotIdForArtwork } from '../../data/galleryArtworks';

const CyberLibrary = lazy(() => import('./CyberLibrary'));

interface ExperienceProps {
  activeSection: Section;
  setActiveSection: (section: Section) => void;
  selectedBookId: string | null;
  onSelectBook: (bookId: string) => void;
  selectedArtworkId: string | null;
  galleryAssignments: Record<string, string>;
  onSelectArtwork: (artworkId: string) => void;
  labels: {
    home: string;
    projects: string;
    about: string;
    library: string;
    contact: string;
  };
  videoPaused: boolean;
  soundOn: boolean;
  volume: number;
  onSoundEnd: () => void;
  onVideoEnded: () => void;
  cameraBridgeRef: React.MutableRefObject<CameraBridge | null>;
  tourActive: boolean;
  tourPlaying: boolean;
  tourLoop: boolean;
  tourStopIndex: number;
  onTourStopChange: (index: number) => void;
  onTourPlayingChange: (playing: boolean) => void;
  appReady: boolean;
  lowPerf?: boolean;
  onMounted?: () => void;
  onHoloMediaReady?: () => void;
}

class GlbStationBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

// Pre-allocated math helpers for zero-GC camera tour & pose capture
const _camPosTmp = new Vector3();
const _camTargetTmp = new Vector3();
const _tourStartPos = new Vector3();
const _tourStartTarget = new Vector3();
const _tourGoalPos = new Vector3();
const _tourGoalTarget = new Vector3();
const _tourLerpPos = new Vector3();
const _tourLerpTarget = new Vector3();
const _orbitOffset = new Vector3();

// Keeps camera position & target comfortably inside the 3D studio so scrolling/panning
// never leaves the room or shrinks the stations out of clear view.
const ROOM_CAMERA_BOUNDS = new Box3(
  new Vector3(-7.5, 0.8, -11.5),
  new Vector3(7.5, 9.2, 13.0)
);

const getSectionMaxDistance = (
  section: Section,
  hasSelectedBook: boolean,
  hasSelectedArtwork: boolean,
  isMobile: boolean
): number => {
  if (hasSelectedBook) return isMobile ? 5.5 : 4.8;
  if (hasSelectedArtwork) return isMobile ? 6.2 : 5.2;
  switch (section) {
    case 'home':
      return isMobile ? 16.0 : 14.5;
    case 'library':
      return isMobile ? 14.8 : 13.5;
    case 'projects':
      return isMobile ? 9.5 : 8.2;
    case 'about':
    case 'contact':
      return isMobile ? 10.5 : 9.2;
    default:
      return 14.5;
  }
};

const round2 = (n: number) => Math.round(n * 100) / 100;
const smootherstep = (t: number) => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
};

const MOBILE_ADJUSTMENTS: Record<Section, { dy: number; dz: number; targetDy: number }> = {
  home: { dy: 0.45, dz: 3.2, targetDy: 1.3 },
  projects: { dy: 0.45, dz: 2.8, targetDy: 0.1 },
  about: { dy: 0.1, dz: 2.2, targetDy: 0.15 },
  library: { dy: 0.3, dz: 2.4, targetDy: 0.1 },
  contact: { dy: 0.1, dz: 2.2, targetDy: 0.15 },
};

const getCameraConfig = (section: Section, isMobile: boolean) => {
  const base = CAMERA_POSITIONS[section];
  const target: [number, number, number] = [base.target[0], base.target[1], base.target[2]];

  if (!isMobile) {
    return {
      position: [base.position[0], base.position[1], base.position[2]] as [number, number, number],
      target,
    };
  }

  if (section === 'home') {
    return {
      position: [0, 4.85, 3.6] as [number, number, number],
      target: [0.09, 6.45, -10.32] as [number, number, number],
    };
  }

  const { dy, dz, targetDy } = MOBILE_ADJUSTMENTS[section];
  return {
    position: [base.position[0], base.position[1] + dy, base.position[2] + dz] as [number, number, number],
    target: [target[0], target[1] + targetDy, target[2]] as [number, number, number],
  };
};

const Experience: React.FC<ExperienceProps> = ({
  activeSection,
  setActiveSection,
  selectedBookId,
  onSelectBook,
  selectedArtworkId,
  galleryAssignments,
  onSelectArtwork,
  labels,
  videoPaused,
  soundOn,
  volume,
  onSoundEnd,
  onVideoEnded,
  cameraBridgeRef,
  tourActive,
  tourPlaying,
  tourLoop,
  tourStopIndex,
  onTourStopChange,
  onTourPlayingChange,
  appReady,
  lowPerf = false,
  onMounted,
  onHoloMediaReady,
}) => {
  const controlsRef = useRef<CameraControls>(null);
  const screenWidth = useThree((state) => state.size.width);
  const screenHeight = useThree((state) => state.size.height);
  const camera = useThree((state) => state.camera);
  const isMobile = screenWidth < 768;
  const isPortrait = screenWidth < screenHeight * 0.85;

  // Widen FOV slightly on tall portrait phones so 3D stations stay well framed horizontally
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const targetFov = isPortrait ? 54 : 45;
    if (camera.fov !== targetFov) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, isPortrait]);

  const {
    libraryLoaded: glbLibraryLoaded,
    libraryFailed: glbLibraryFailed,
    projectorLoaded: glbProjectorLoaded,
    laptopFailed: glbLaptopFailed,
    phoneFailed: glbPhoneFailed,
  } = useRoomGlbStatus();

  useEffect(() => {
    onMounted?.();
  }, [onMounted]);

  const [isLaptopHovered, setIsLaptopHovered] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);

  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    ctrl.minPolarAngle = 0.28;
    ctrl.maxPolarAngle = Math.PI / 2 - 0.03;
    ctrl.minDistance = 1.6;
    ctrl.maxDistance = getSectionMaxDistance(
      activeSection,
      selectedBookId !== null,
      selectedArtworkId !== null,
      isMobile
    );
    ctrl.dollySpeed = 0.7;
    ctrl.boundaryEnclosesCamera = true;
    ctrl.setBoundary(ROOM_CAMERA_BOUNDS);
    ctrl.touches.one = CameraControlsImpl.ACTION.TOUCH_ROTATE;
    ctrl.touches.two = CameraControlsImpl.ACTION.TOUCH_DOLLY_TRUCK;
  }, [activeSection, selectedBookId, selectedArtworkId, isMobile]);

  useEffect(() => {
    cameraBridgeRef.current = {
      getCurrentPose: (): CameraPose | null => {
        const ctrl = controlsRef.current;
        if (!ctrl) return null;
        ctrl.getPosition(_camPosTmp);
        ctrl.getTarget(_camTargetTmp);
        return {
          position: [round2(_camPosTmp.x), round2(_camPosTmp.y), round2(_camPosTmp.z)],
          target: [round2(_camTargetTmp.x), round2(_camTargetTmp.y), round2(_camTargetTmp.z)],
        };
      },
      flyToPose: (pose: CameraPose, animate = true) => {
        const ctrl = controlsRef.current;
        if (!ctrl) return;
        ctrl.setLookAt(
          pose.position[0],
          pose.position[1],
          pose.position[2],
          pose.target[0],
          pose.target[1],
          pose.target[2],
          animate
        );
      },
    };
    return () => {
      cameraBridgeRef.current = null;
    };
  }, [cameraBridgeRef]);

  // Pause automated tour immediately when user drags/zooms manually
  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const handleControlStart = () => {
      if (tourPlaying) {
        onTourPlayingChange(false);
      }
    };
    ctrl.addEventListener('controlstart', handleControlStart);
    return () => {
      ctrl.removeEventListener('controlstart', handleControlStart);
    };
  }, [tourPlaying, onTourPlayingChange]);

  useEffect(() => {
    const handleReset = () => {
      if (controlsRef.current) {
        const homePose = getCameraConfig('home', isMobile);
        controlsRef.current.setLookAt(
          homePose.position[0],
          homePose.position[1],
          homePose.position[2],
          homePose.target[0],
          homePose.target[1],
          homePose.target[2],
          true
        );
      }
    };

    window.addEventListener('reset-camera', handleReset);
    return () => window.removeEventListener('reset-camera', handleReset);
  }, [isMobile]);

  // Intro camera sweep once assets finish loading
  useEffect(() => {
    if (!controlsRef.current || introFinished || tourActive) return;

    controlsRef.current.setPosition(0, 8.2, 11.8, false);
    if (!appReady) return;

    const { position, target } = getCameraConfig('home', isMobile);
    controlsRef.current
      .setLookAt(position[0], position[1], position[2], target[0], target[1], target[2], true)
      .then(() => {
        setIntroFinished(true);
      });
  }, [appReady, introFinished, tourActive, isMobile]);

  // Camera movement based on active section or selected 3D notebook book
  useEffect(() => {
    if (!controlsRef.current || !introFinished || tourActive) return;

    if (selectedBookId) {
      const idx =
        selectedBookId === CERTIFICATES_BOOK_ID
          ? NOTEBOOK_VAULT.length
          : NOTEBOOK_VAULT.findIndex((b) => b.id === selectedBookId);
      if (idx >= 0) {
        const slot = getNotebookBookTransform(idx);
        const [bx, by, bz] = slot.position;
        const [nx, , nz] = slot.outwardNormal;
        const pullOffset = 0.54;
        const camDist = isMobile ? 2.55 : 2.05;
        controlsRef.current.setLookAt(
          bx + nx * camDist,
          by + 0.12,
          bz + nz * camDist + 0.2,
          bx + nx * pullOffset,
          by + 0.04,
          bz + nz * pullOffset,
          true
        );
        return;
      }
    }

    if (selectedArtworkId) {
      const slotId = findSlotIdForArtwork(galleryAssignments, selectedArtworkId);
      const slot = slotId ? GALLERY_WALL_SLOTS.find((s) => s.id === slotId) : undefined;
      if (slot) {
        const [ax, ay, az] = slot.position;
        const nx = Math.sin(slot.rotationY);
        const nz = Math.cos(slot.rotationY);
        const camDist = isMobile ? 2.95 : 2.35;
        const targetX = Math.max(-7.3, Math.min(7.3, ax + nx * 0.15));
        const targetZ = Math.max(-11.35, Math.min(12.5, az + nz * 0.15));
        controlsRef.current.setLookAt(
          ax + nx * camDist,
          ay,
          az + nz * camDist,
          targetX,
          ay,
          targetZ,
          true
        );
        return;
      }
    }

    const baseConfig =
      activeSection === 'library' && glbLibraryLoaded
        ? isMobile
          ? LIBRARY_SHELF_CAMERA.mobile
          : LIBRARY_SHELF_CAMERA.desktop
        : getCameraConfig(activeSection, isMobile);

    controlsRef.current.setLookAt(
      baseConfig.position[0],
      baseConfig.position[1],
      baseConfig.position[2],
      baseConfig.target[0],
      baseConfig.target[1],
      baseConfig.target[2],
      true
    );
  }, [
    activeSection,
    selectedBookId,
    selectedArtworkId,
    galleryAssignments,
    introFinished,
    isMobile,
    glbLibraryLoaded,
    tourActive,
  ]);

  // --- CINEMATIC TOUR SEQUENCER (supports single-pose & multi-waypoint gallery dolly sweeps) ---
  const tourRuntimeRef = useRef<{
    stopIdx: number;
    waypointIdx: number;
    phase: 'fly' | 'hold';
    elapsed: number;
    initialized: boolean;
  }>({ stopIdx: -1, waypointIdx: 0, phase: 'fly', elapsed: 0, initialized: false });

  useEffect(() => {
    if (!tourActive) {
      setActiveTourSubLabel(null);
    }
  }, [tourActive]);

  useEffect(() => {
    if (!tourPlaying || DEFAULT_TOUR_STOPS.length === 0) {
      tourRuntimeRef.current.initialized = false;
      const stop = DEFAULT_TOUR_STOPS[tourStopIndex];
      setActiveTourSubLabel(
        tourActive && stop?.waypoints?.length ? stop.waypoints[0].label ?? null : null
      );
      return;
    }
    const ctrl = controlsRef.current;
    const clampedIdx =
      ((tourStopIndex % DEFAULT_TOUR_STOPS.length) + DEFAULT_TOUR_STOPS.length) %
      DEFAULT_TOUR_STOPS.length;
    if (tourRuntimeRef.current.initialized && tourRuntimeRef.current.stopIdx === clampedIdx) {
      return;
    }
    const targetStop = DEFAULT_TOUR_STOPS[clampedIdx];
    const firstLeg = targetStop.waypoints?.[0] ?? targetStop;
    if (ctrl) {
      ctrl.getPosition(_tourStartPos);
      ctrl.getTarget(_tourStartTarget);
    } else {
      _tourStartPos.set(...firstLeg.position);
      _tourStartTarget.set(...firstLeg.target);
    }
    _tourGoalPos.set(...firstLeg.position);
    _tourGoalTarget.set(...firstLeg.target);
    setActiveTourSubLabel(targetStop.waypoints?.[0]?.label ?? null);
    tourRuntimeRef.current = {
      stopIdx: clampedIdx,
      waypointIdx: 0,
      phase: 'fly',
      elapsed: 0,
      initialized: true,
    };
  }, [tourActive, tourPlaying, tourStopIndex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!tourPlaying || !controlsRef.current) return;
    if (DEFAULT_TOUR_STOPS.length === 0) return;

    const rt = tourRuntimeRef.current;
    if (!rt.initialized) return;

    rt.elapsed += dt;

    const stop = DEFAULT_TOUR_STOPS[rt.stopIdx] ?? DEFAULT_TOUR_STOPS[0];
    const waypoints = stop.waypoints;
    const hasWaypoints = Boolean(waypoints && waypoints.length > 0);
    const activeLeg = hasWaypoints ? waypoints![rt.waypointIdx] ?? waypoints![0] : stop;

    if (rt.phase === 'fly') {
      const dur = Math.max(0.25, activeLeg.duration);
      const u = smootherstep(rt.elapsed / dur);
      _tourLerpPos.lerpVectors(_tourStartPos, _tourGoalPos, u);
      _tourLerpTarget.lerpVectors(_tourStartTarget, _tourGoalTarget, u);
      controlsRef.current.setLookAt(
        _tourLerpPos.x,
        _tourLerpPos.y,
        _tourLerpPos.z,
        _tourLerpTarget.x,
        _tourLerpTarget.y,
        _tourLerpTarget.z,
        false
      );

      if (rt.elapsed >= dur) {
        rt.phase = 'hold';
        rt.elapsed = 0;
      }
      return;
    }

    const holdDur = Math.max(0, activeLeg.hold);
    if (!hasWaypoints && stop.orbitSpeed !== 0) {
      const angleRad = ((stop.orbitSpeed * Math.PI) / 180) * rt.elapsed;
      const cosA = Math.cos(angleRad);
      const sinA = Math.sin(angleRad);
      const dx = stop.position[0] - stop.target[0];
      const dz = stop.position[2] - stop.target[2];
      _orbitOffset.set(
        stop.target[0] + dx * cosA - dz * sinA,
        stop.position[1],
        stop.target[2] + dx * sinA + dz * cosA
      );
      controlsRef.current.setLookAt(
        _orbitOffset.x,
        _orbitOffset.y,
        _orbitOffset.z,
        stop.target[0],
        stop.target[1],
        stop.target[2],
        false
      );
    }

    if (rt.elapsed >= holdDur) {
      // Advance to next waypoint inside multi-leg stops (e.g. Galería Cyber-Renaissance 17 paintings)
      if (hasWaypoints && rt.waypointIdx < waypoints!.length - 1) {
        const nextWpIdx = rt.waypointIdx + 1;
        const nextLeg = waypoints![nextWpIdx];
        controlsRef.current.getPosition(_tourStartPos);
        controlsRef.current.getTarget(_tourStartTarget);
        _tourGoalPos.set(...nextLeg.position);
        _tourGoalTarget.set(...nextLeg.target);
        rt.waypointIdx = nextWpIdx;
        rt.phase = 'fly';
        rt.elapsed = 0;
        setActiveTourSubLabel(nextLeg.label ?? null);
        return;
      }

      const isLast = rt.stopIdx >= DEFAULT_TOUR_STOPS.length - 1;
      if (isLast && !tourLoop) {
        onTourPlayingChange(false);
        return;
      }
      const nextIdx = (rt.stopIdx + 1) % DEFAULT_TOUR_STOPS.length;
      controlsRef.current.getPosition(_tourStartPos);
      controlsRef.current.getTarget(_tourStartTarget);
      const nextStop = DEFAULT_TOUR_STOPS[nextIdx];
      const nextFirstLeg = nextStop.waypoints?.[0] ?? nextStop;
      _tourGoalPos.set(...nextFirstLeg.position);
      _tourGoalTarget.set(...nextFirstLeg.target);
      rt.stopIdx = nextIdx;
      rt.waypointIdx = 0;
      rt.phase = 'fly';
      rt.elapsed = 0;
      setActiveTourSubLabel(nextStop.waypoints?.[0]?.label ?? null);
      onTourStopChange(nextIdx);
    }
  });

  return (
    <>
      <color attach="background" args={['#02050d']} />
      <fog attach="fog" args={['#030712', 18, 78]} />

      <Environment resolution={64} frames={1} environmentIntensity={0.78}>
        <Lightformer form="rect" intensity={2.6} color="#e0f2fe" position={[0, 9, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[16, 8, 1]} />
        <Lightformer form="rect" intensity={1.7} color="#00f0ff" position={[-8, 3.5, -3]} rotation={[0, Math.PI / 3, 0]} scale={[9, 5, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#a855f7" position={[8, 3.5, -3]} rotation={[0, -Math.PI / 3, 0]} scale={[9, 5, 1]} />
      </Environment>
      <StudioEnvironment />

      <AdaptiveEvents />

      {/* Balanced Cyber Studio Lighting Rig */}
      <ambientLight intensity={1.35} color="#dbeafe" />
      <hemisphereLight args={['#bae6fd', '#1e293b', 1.05]} />
      <spotLight
        position={[8, 16, 11]}
        angle={0.44}
        penumbra={1}
        intensity={2.6}
        color="#f0f9ff"
      />
      <pointLight position={[-10, 5.5, -9]} intensity={7.0} color="#3b82f6" distance={24} />
      <pointLight position={[10, 5.5, -9]} intensity={7.0} color="#ec4899" distance={24} />
      <pointLight position={[0, 5.5, 9]} intensity={2.4} color="#f1f5f9" distance={32} decay={1.4} />
      {glbLibraryLoaded && (
        <pointLight position={[0, 6.4, -1.8]} intensity={2.8} color="#e0f2fe" distance={30} decay={1.4} />
      )}

      <CameraControls ref={controlsRef} makeDefault />

      {/* Illuminated dark cyber-slate studio floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.51, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#162033" metalness={0.38} roughness={0.42} />
      </mesh>

      {/* Holographic Presentation Video */}
      <group
        position={DEFAULT_ROOM_LAYOUT.holoVideo.position}
        rotation={DEFAULT_ROOM_LAYOUT.holoVideo.rotation}
        scale={DEFAULT_ROOM_LAYOUT.holoVideo.scale}
      >
        <HoloVideo
          paused={videoPaused}
          soundOn={soundOn}
          volume={volume}
          onSoundEnd={onSoundEnd}
          onEnded={onVideoEnded}
          hideBase={glbProjectorLoaded}
          onMediaReady={onHoloMediaReady}
        />
      </group>

      {/* GLB Hologram Projector */}
      <group
        position={DEFAULT_ROOM_LAYOUT.projector.position}
        rotation={DEFAULT_ROOM_LAYOUT.projector.rotation}
        scale={DEFAULT_ROOM_LAYOUT.projector.scale}
      >
        <GlbStationBoundary>
          <Suspense fallback={null}>
            <GlbHologramProjector />
          </Suspense>
        </GlbStationBoundary>
      </group>

      {/* Tech Orbit */}
      <group
        position={[
          DEFAULT_ROOM_LAYOUT.laptop.position[0],
          DEFAULT_ROOM_LAYOUT.laptop.position[1] + 0.45,
          DEFAULT_ROOM_LAYOUT.laptop.position[2],
        ]}
      >
        <TechOrbit active={activeSection === 'projects'} hovered={isLaptopHovered} />
      </group>

      {/* Laptop Station */}
      <group
        position={DEFAULT_ROOM_LAYOUT.laptop.position}
        rotation={DEFAULT_ROOM_LAYOUT.laptop.rotation}
        scale={DEFAULT_ROOM_LAYOUT.laptop.scale}
      >
        <GlbStationBoundary>
          <Suspense fallback={null}>
            <GlbLaptopStation
              active={activeSection === 'projects'}
              onClick={() => setActiveSection('projects')}
              label={labels.projects}
              onHoverChange={setIsLaptopHovered}
            />
          </Suspense>
        </GlbStationBoundary>
        {glbLaptopFailed && (
          <Laptop
            active={activeSection === 'projects'}
            onClick={() => setActiveSection('projects')}
            label={labels.projects}
            onHoverChange={setIsLaptopHovered}
          />
        )}
      </group>

      {/* AI Prism */}
      <group
        position={DEFAULT_ROOM_LAYOUT.brain.position}
        rotation={DEFAULT_ROOM_LAYOUT.brain.rotation}
        scale={DEFAULT_ROOM_LAYOUT.brain.scale}
      >
        <Brain
          active={activeSection === 'about'}
          onClick={() => setActiveSection('about')}
          label={labels.about}
          visible={activeSection === 'home' || activeSection === 'about'}
          lowPerf={lowPerf}
        />
      </group>

      {/* Contact Smartphone */}
      <group
        position={DEFAULT_ROOM_LAYOUT.smartphone.position}
        rotation={DEFAULT_ROOM_LAYOUT.smartphone.rotation}
        scale={DEFAULT_ROOM_LAYOUT.smartphone.scale}
      >
        <GlbStationBoundary>
          <Suspense fallback={null}>
            <GlbSmartphoneContact
              active={activeSection === 'contact'}
              onClick={() => setActiveSection('contact')}
              label={labels.contact}
              visible={activeSection === 'home' || activeSection === 'contact'}
            />
          </Suspense>
        </GlbStationBoundary>
        {glbPhoneFailed && (
          <Smartphone
            active={activeSection === 'contact'}
            onClick={() => setActiveSection('contact')}
            label={labels.contact}
            visible={activeSection === 'home' || activeSection === 'contact'}
          />
        )}
      </group>

      {/* Centered GLB Library */}
      <group
        position={DEFAULT_ROOM_LAYOUT.library.position}
        rotation={DEFAULT_ROOM_LAYOUT.library.rotation}
        scale={DEFAULT_ROOM_LAYOUT.library.scale}
      >
        <GlbStationBoundary>
          <Suspense fallback={null}>
            <CenteredGlbLibrary />
          </Suspense>
        </GlbStationBoundary>
      </group>

      {/* Interactive 3D NotebookLM Books shelved inside East-wall Bay 2 among the library books */}
      <InteractiveNotebookBooks
        selectedBookId={selectedBookId}
        onSelectBook={onSelectBook}
        visible={glbLibraryLoaded}
      />

      {/* Unified 10-painting Cyber-Renaissance museum gallery distributed across unobstructed walls */}
      <CustomGalleryFrames
        assignments={galleryAssignments}
        selectedArtworkId={selectedArtworkId}
        onSelectArtwork={onSelectArtwork}
        visible={glbLibraryLoaded}
      />

      {/* Lazy fallback Cyber Library only if GLB fails to load */}
      {glbLibraryFailed && (
        <Suspense fallback={null}>
          <CyberLibrary
            active={activeSection === 'library'}
            onClick={() => setActiveSection('library')}
            label={labels.library}
            visible={activeSection === 'home' || activeSection === 'library'}
          />
        </Suspense>
      )}

      {/* Coffee & Resume Desk Props */}
      <group
        position={DEFAULT_ROOM_LAYOUT.coffee.position}
        rotation={DEFAULT_ROOM_LAYOUT.coffee.rotation}
        scale={DEFAULT_ROOM_LAYOUT.coffee.scale}
      >
        <CoffeeMug />
      </group>
      <group
        position={DEFAULT_ROOM_LAYOUT.resume.position}
        rotation={DEFAULT_ROOM_LAYOUT.resume.rotation}
        scale={DEFAULT_ROOM_LAYOUT.resume.scale}
      >
        <ResumePaper />
      </group>
    </>
  );
};

export default Experience;
