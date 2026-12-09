export type RoomItemId =
  | 'library'
  | 'projector'
  | 'holoVideo'
  | 'laptop'
  | 'brain'
  | 'smartphone'
  | 'coffee'
  | 'resume';

export interface RoomItemTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}

export type RoomLayoutState = Record<RoomItemId, RoomItemTransform>;

export const DEFAULT_ROOM_LAYOUT: RoomLayoutState = {
  library: { position: [0, 0, -2], rotation: [0, 0, 0], scale: 1 },
  projector: { position: [0.06, 2.59, -10.54], rotation: [0, 0, 0], scale: 0.85 },
  holoVideo: { position: [0.09, 2.95, -10.32], rotation: [0, 0, 0], scale: 0.88 },
  laptop: { position: [3.23, 1.12, 5.67], rotation: [0, 0, 0], scale: 0.92 },
  brain: { position: [-2.7, 1.85, -0.45], rotation: [0, 0.35, 0], scale: 0.92 },
  smartphone: { position: [2.7, 1.84, -0.51], rotation: [0, 2.36, 0], scale: 0.92 },
  coffee: { position: [-1.62, 1.25, 5.32], rotation: [0, 0.45, 0], scale: 0.55 },
  resume: { position: [1.79, 1.18, -0.94], rotation: [0, -0.35, 0], scale: 1 },
};
