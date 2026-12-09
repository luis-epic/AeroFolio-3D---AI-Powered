import { useCallback, useEffect, useState, type MutableRefObject } from 'react';
import type { TourController } from '../types';
import { DEFAULT_TOUR_STOPS, type CameraBridge } from '../utils/cameraTourStore';

interface UseCameraTourOptions {
  cameraBridgeRef: MutableRefObject<CameraBridge | null>;
  onTourStart?: () => void;
}

export interface UseCameraTourResult {
  controller: TourController;
  startTour: () => void;
  stopTour: () => void;
  setStopIndex: (index: number) => void;
  setPlaying: (playing: boolean) => void;
}

/**
 * Manages the 3D guided camera tour lifecycle, stop navigation, and Escape/Space shortcuts.
 */
export function useCameraTour({
  cameraBridgeRef,
  onTourStart,
}: UseCameraTourOptions): UseCameraTourResult {
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [stopIndex, setStopIndex] = useState(0);

  const startTour = useCallback(() => {
    setStopIndex(0);
    setActive(true);
    setPlaying(true);
  }, []);

  const stopTour = useCallback(() => {
    setActive(false);
    setPlaying(false);
  }, []);

  const onToggleActive = useCallback(() => {
    setActive((prev) => {
      const next = !prev;
      if (next) {
        onTourStart?.();
        setStopIndex(0);
        setPlaying(true);
      } else {
        setPlaying(false);
      }
      return next;
    });
  }, [onTourStart]);

  const onTogglePlay = useCallback(() => {
    setPlaying((p) => !p);
  }, []);

  const onToggleLoop = useCallback(() => {
    setLoop((l) => !l);
  }, []);

  const onSelectStop = useCallback(
    (idx: number) => {
      const count = DEFAULT_TOUR_STOPS.length;
      if (count === 0) return;
      const safe = ((idx % count) + count) % count;
      setStopIndex(safe);
      if (!playing) {
        const stop = DEFAULT_TOUR_STOPS[safe];
        if (stop) cameraBridgeRef.current?.flyToPose(stop, true);
      }
    },
    [cameraBridgeRef, playing]
  );

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape') {
        setActive(false);
        setPlaying(false);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);

  return {
    controller: {
      active,
      playing,
      loop,
      stopIndex,
      onToggleActive,
      onTogglePlay,
      onToggleLoop,
      onSelectStop,
      onExit: stopTour,
    },
    startTour,
    stopTour,
    setStopIndex,
    setPlaying,
  };
}
