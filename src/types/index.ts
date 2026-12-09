export type Section = 'home' | 'about' | 'projects' | 'library' | 'contact';

export type Language = 'en' | 'es' | 'zh';

export interface CameraTarget {
  position: [number, number, number];
  target: [number, number, number];
}

export interface ProjectData {
  id: number;
  title: string;
  tech: string;
  description: string;
  link?: string;
}

export interface LibraryItem {
  id: number;
  title: string;
  author: string;
  category: string;
  tag: string;
  year?: string;
  description: string;
  takeaway: string;
  link?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type ConversationTurn = ChatMessage;

export interface AIState {
  isLoading: boolean;
  response: string | null;
  error: string | null;
}

/**
 * Segregated domain controller contracts (Interface Segregation Principle)
 * shared between App state hooks and UI/3D consumers.
 */
export interface AudioController {
  soundOn: boolean;
  volume: number;
  heroEnded: boolean;
  heroPlaying: boolean;
  onToggleSound: () => void;
  onChangeVolume: (nextVolume: number) => void;
}

export interface TourController {
  active: boolean;
  playing: boolean;
  loop: boolean;
  stopIndex: number;
  onToggleActive: () => void;
  onTogglePlay: () => void;
  onToggleLoop: () => void;
  onSelectStop: (index: number) => void;
  onExit: () => void;
}

export interface LibraryController {
  selectedBookId: string | null;
  browse3D: boolean;
  onSelectBook: (bookId: string) => void;
  onCloseBook: () => void;
  onSetBrowse3D: (browse: boolean) => void;
}
