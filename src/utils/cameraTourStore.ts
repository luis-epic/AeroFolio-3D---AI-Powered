export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface CameraTourStop extends CameraPose {
  id: string;
  name: string;
  duration: number;
  hold: number;
  orbitSpeed: number;
}

export interface CameraBridge {
  getCurrentPose: () => CameraPose | null;
  flyToPose: (pose: CameraPose, animate?: boolean) => void;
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
    id: 'stop-holo',
    name: 'Proyector y Holograma',
    position: [1.75, 4.75, -1.6],
    target: [0.09, 5.1, -10.32],
    duration: 2.4,
    hold: 2.0,
    orbitSpeed: -5,
  },
];
