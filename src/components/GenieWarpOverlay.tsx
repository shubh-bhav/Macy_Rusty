import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  NoteItem,
  ProcessItem,
  SampleFile,
  TrashItem,
  WindowId,
} from '../types/desktop';
import { computeGenieSliceTransform, type RectBox } from '../utils/desktopLogic';
import { WindowMiniCard } from './WindowMiniCard';

export interface GenieJob {
  id: string;
  windowId: WindowId;
  title: string;
  direction: 'minimize' | 'restore';
  winRect: RectBox;
  targetRect: RectBox;
  durationMs: number;
}

interface GenieWarpOverlayProps {
  job: GenieJob;
  files: SampleFile[];
  notes: NoteItem[];
  processes: ProcessItem[];
  trashItems: TrashItem[];
  themePresetLabel?: string;
  onComplete: (job: GenieJob) => void;
}

const SLICE_COUNT = 44;

export function GenieWarpOverlay({
  job,
  files,
  notes,
  processes,
  trashItems,
  themePresetLabel,
  onComplete,
}: GenieWarpOverlayProps) {
  const [progress, setProgress] = useState(job.direction === 'minimize' ? 0 : 1);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const slices = useMemo(
    () => Array.from({ length: SLICE_COUNT }, (_, idx) => idx),
    []
  );

  useEffect(() => {
    completedRef.current = false;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const tid = window.setTimeout(() => {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current(job);
        }
      }, 30);
      return () => window.clearTimeout(tid);
    }

    let rafId = 0;
    const startTime = performance.now();
    const duration = Math.max(220, job.durationMs);

    const tick = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration);
      // Slight gentle ease so the motion feels silky like macOS CoreAnimation
      const nextP = job.direction === 'minimize' ? raw : 1 - raw;
      setProgress(nextP);

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current(job);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [job]);

  return (
    <div
      aria-hidden="true"
      data-genie-active="true"
      data-genie-direction={job.direction}
      data-genie-window={job.windowId}
      data-genie-progress={progress.toFixed(2)}
      className="pointer-events-none fixed inset-0 z-[55] overflow-hidden"
    >
      {/* Subtle dock beacon ring where the window pours in / out */}
      <div
        className="fixed rounded-2xl bg-blue-500/25 blur-md"
        style={{
          left: job.targetRect.left - 6,
          top: job.targetRect.top - 4,
          width: job.targetRect.width + 12,
          height: job.targetRect.height + 8,
          opacity: Math.sin(progress * Math.PI) * 0.85,
        }}
      />

      {slices.map((sliceIndex) => {
        const topPct = (sliceIndex / SLICE_COUNT) * 100;
        const bottomPct = 100 - ((sliceIndex + 1) / SLICE_COUNT) * 100;
        const rowFrac = (sliceIndex + 0.5) / SLICE_COUNT;
        const tr = computeGenieSliceTransform(
          sliceIndex,
          SLICE_COUNT,
          progress,
          job.winRect,
          job.targetRect
        );

        return (
          <div
            key={sliceIndex}
            className="fixed will-change-transform"
            style={{
              left: job.winRect.left,
              top: job.winRect.top,
              width: job.winRect.width,
              height: job.winRect.height,
              clipPath: `inset(${topPct}% 0% ${bottomPct}% 0%)`,
              transformOrigin: `50% ${rowFrac * 100}%`,
              transform: `translate3d(${tr.translateX}px, ${tr.translateY}px, 0) scale(${tr.scaleX}, ${tr.scaleY})`,
              opacity: tr.opacity,
            }}
          >
            <WindowMiniCard
              windowId={job.windowId}
              title={job.title}
              files={files}
              notes={notes}
              processes={processes}
              trashItems={trashItems}
              themePresetLabel={themePresetLabel}
              solid
            />
          </div>
        );
      })}
    </div>
  );
}
