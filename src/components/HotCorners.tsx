import { useEffect, useRef, useState } from 'react';
import type { HotCornerAction, HotCornersConfig } from '../types/desktop';

type CornerKey = keyof HotCornersConfig;

interface HotCornersProps {
  config: HotCornersConfig;
  disabled?: boolean;
  onTrigger: (action: HotCornerAction, corner: CornerKey) => void;
}

const ACTION_LABELS: Record<HotCornerAction, string> = {
  off: 'Off',
  'show-desktop': 'Show Desktop',
  'quick-search': 'Quick Search',
  'start-menu': 'Start Menu',
  'all-windows': 'All Windows',
  clipboard: 'Clipboard',
};

const CORNER_META: { key: CornerKey; className: string; badgeClass: string }[] = [
  {
    key: 'topLeft',
    className: 'top-0 left-0',
    badgeClass: 'top-3 left-3',
  },
  {
    key: 'topRight',
    className: 'top-0 right-0',
    badgeClass: 'top-3 right-3',
  },
  {
    key: 'bottomLeft',
    className: 'bottom-0 left-0',
    badgeClass: 'bottom-3 left-3',
  },
  {
    key: 'bottomRight',
    className: 'bottom-0 right-0',
    badgeClass: 'bottom-3 right-3',
  },
];

export function HotCorners({ config, disabled = false, onTrigger }: HotCornersProps) {
  const [activeCorner, setActiveCorner] = useState<CornerKey | null>(null);
  const timerRef = useRef<number | null>(null);
  const hasPointerMovedRef = useRef(false);
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;

  const clearDwell = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setActiveCorner(null);
  };

  useEffect(() => {
    const onMove = () => {
      hasPointerMovedRef.current = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      clearDwell();
    };
  }, []);

  if (disabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[45]">
      {CORNER_META.map(({ key, className, badgeClass }) => {
        const action = config[key];
        if (action === 'off') return null;

        const isDwelling = activeCorner === key;

        return (
          <div key={key}>
            <div
              role="presentation"
              aria-hidden="true"
              data-hot-corner={key}
              data-hot-action={action}
              onMouseEnter={() => {
                if (!hasPointerMovedRef.current) return;
                clearDwell();
                setActiveCorner(key);
                timerRef.current = window.setTimeout(() => {
                  onTriggerRef.current(action, key);
                  setActiveCorner(null);
                  timerRef.current = null;
                }, 420);
              }}
              onMouseLeave={clearDwell}
              className={`pointer-events-auto fixed h-2.5 w-2.5 ${className}`}
            />
            {/* Gentle visual feedback label while dwelling in a corner */}
            {isDwelling && (
              <div
                aria-hidden="true"
                className={`glass-popover animate-overlay-in fixed z-[58] rounded-lg px-2 py-1 text-[11px] font-medium whitespace-nowrap text-slate-900 dark:text-slate-100 ${badgeClass}`}
              >
                {ACTION_LABELS[action]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
