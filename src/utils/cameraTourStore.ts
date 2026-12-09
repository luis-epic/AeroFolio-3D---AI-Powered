import type { Language } from '../types';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface CameraTourWaypoint extends CameraPose {
  label?: Record<Language, string>;
  duration: number;
  hold: number;
}

export interface CameraTourStop extends CameraPose {
  id: string;
  name: string;
  duration: number;
  hold: number;
  orbitSpeed: number;
  /** Optional multi-point dolly sequence played continuously during this stop. */
  waypoints?: CameraTourWaypoint[];
}

export interface CameraBridge {
  getCurrentPose: () => CameraPose | null;
  flyToPose: (pose: CameraPose, animate?: boolean) => void;
}

type TourSubLabel = Record<Language, string> | null;
type SubLabelListener = (label: TourSubLabel) => void;

let activeTourSubLabel: TourSubLabel = null;
const subLabelListeners = new Set<SubLabelListener>();

export function setActiveTourSubLabel(label: TourSubLabel): void {
  if (activeTourSubLabel === label) return;
  activeTourSubLabel = label;
  subLabelListeners.forEach((cb) => cb(activeTourSubLabel));
}

export function subscribeTourSubLabel(cb: SubLabelListener): () => void {
  subLabelListeners.add(cb);
  cb(activeTourSubLabel);
  return () => {
    subLabelListeners.delete(cb);
  };
}

export const DEFAULT_TOUR_STOPS: CameraTourStop[] = [
  {
    id: 'stop-overview',
    name: 'Anfiteatro Biblioteca',
    position: [0, 4.2, 10.6],
    target: [0, 2.5, -2.0],
    duration: 2.6,
    hold: 1.8,
    orbitSpeed: 5,
  },
  {
    id: 'stop-laptop',
    name: 'Estación Laptop',
    position: [1.95, 2.35, 8.25],
    target: [3.23, 1.55, 5.67],
    duration: 2.2,
    hold: 1.8,
    orbitSpeed: 7,
  },
  {
    id: 'stop-brain',
    name: 'Prisma IA',
    position: [-1.25, 2.35, 2.35],
    target: [-2.7, 1.85, -0.45],
    duration: 2.2,
    hold: 1.8,
    orbitSpeed: 8,
  },
  {
    id: 'stop-phone',
    name: 'Estación iPhone',
    position: [1.25, 2.35, 2.35],
    target: [2.7, 1.84, -0.51],
    duration: 2.2,
    hold: 1.8,
    orbitSpeed: -8,
  },
  {
    id: 'stop-books',
    name: 'Libros NotebookLM',
    position: [2.5, 2.22, -3.35],
    target: [5.05, 2.12, -3.54],
    duration: 2.3,
    hold: 2.2,
    orbitSpeed: 4,
  },
  {
    id: 'stop-gallery',
    name: 'Galería Cyber-Renaissance',
    position: [-2.15, 2.58, 4.75],
    target: [-5.6, 2.5, 4.45],
    duration: 2.2,
    hold: 1.5,
    orbitSpeed: 0,
    // Full unobstructed museum dolly sweep across all 17 paintings (4 gallery wings)
    waypoints: [
      {
        label: {
          en: 'West Wing · 1–2/17',
          es: 'Oeste · 1–2/17',
          zh: '西侧画廊 · 1–2/17',
        },
        position: [-2.15, 2.58, 4.75],
        target: [-5.6, 2.5, 4.45],
        duration: 2.2,
        hold: 1.5,
      },
      {
        label: {
          en: 'West Wing · 3–4/17',
          es: 'Oeste · 3–4/17',
          zh: '西侧画廊 · 3–4/17',
        },
        position: [-2.15, 2.58, 0.25],
        target: [-5.6, 2.5, 0.25],
        duration: 2.5,
        hold: 1.5,
      },
      {
        label: {
          en: 'West Wing · 5–6/17',
          es: 'Oeste · 5–6/17',
          zh: '西侧画廊 · 5–6/17',
        },
        position: [-2.15, 2.58, -3.95],
        target: [-5.6, 2.5, -3.95],
        duration: 2.5,
        hold: 1.5,
      },
      {
        label: {
          en: 'Ground Left · 7–9/17',
          es: 'Planta Baja Izq. · 7–9/17',
          zh: '一层左墙 · 7–9/17',
        },
        position: [-3.72, 2.52, -2.95],
        target: [-3.72, 2.48, -7.19],
        duration: 2.3,
        hold: 1.9,
      },
      {
        label: {
          en: 'Ground Right · 10–12/17',
          es: 'Planta Baja Der. · 10–12/17',
          zh: '一层右墙 · 10–12/17',
        },
        position: [3.72, 2.52, -2.95],
        target: [3.72, 2.48, -7.19],
        duration: 2.8,
        hold: 1.9,
      },
      {
        label: {
          en: 'East Niche · 13/17',
          es: 'Nicho Este · 13/17',
          zh: '东侧壁龛 · 13/17',
        },
        position: [4.65, 7.02, 2.79],
        target: [7.9, 7.02, 2.79],
        duration: 2.8,
        hold: 1.9,
      },
      {
        label: {
          en: 'Mezzanine Right · 14–15/17',
          es: 'Entrepiso Der. · 14–15/17',
          zh: '二层右侧 · 14–15/17',
        },
        position: [4.7, 7.05, -8.45],
        target: [4.7, 7.05, -12.57],
        duration: 2.8,
        hold: 1.9,
      },
      {
        label: {
          en: 'Mezzanine Left · 16–17/17',
          es: 'Entrepiso Izq. · 16–17/17',
          zh: '二层左侧 · 16–17/17',
        },
        position: [-4.95, 7.05, -8.45],
        target: [-4.97, 7.05, -12.57],
        duration: 3.0,
        hold: 2.0,
      },
    ],
  },
  {
    id: 'stop-holo',
    name: 'Proyector y Holograma',
    position: [1.75, 4.75, -1.6],
    target: [0.09, 5.1, -10.32],
    duration: 2.4,
    hold: 2.0,
    orbitSpeed: -5,
  },
];
