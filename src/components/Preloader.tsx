import { useEffect, useState } from 'react';

interface PreloaderProps {
  visible: boolean;
  onComplete: () => void;
  reducedMotion: boolean;
}

export function Preloader({
  visible,
  onComplete,
  reducedMotion,
}: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 1150;
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out progression
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setExiting(true);
        window.setTimeout(onComplete, 320);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [visible, onComplete, reducedMotion]);

  if (!visible) return null;

  const formatted = String(progress).padStart(3, '0');
  const dashOffset = 320 - (progress / 100) * 320;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Active Theory experience"
      onClick={onComplete}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0B] cursor-pointer transition-all duration-300 ease-out ${
        exiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <div className="flex flex-col items-center gap-7">
        {/* Geometric Active Theory Monogram */}
        <svg
          viewBox="0 0 120 120"
          className="w-24 h-24 text-[#F5F5F7]"
          aria-hidden="true"
        >
          {/* Outer equilateral triangle */}
          <polygon
            points="60,14 106,96 14,96"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1.5"
          />
          <polygon
            points="60,14 106,96 14,96"
            fill="none"
            stroke="#F5F5F7"
            strokeWidth="2"
            strokeDasharray="320"
            strokeDashoffset={dashOffset}
          />
          {/* Inner precision delta core */}
          <polygon
            points="60,36 86,84 34,84"
            fill="none"
            stroke="#A970FF"
            strokeWidth="1.6"
            strokeDasharray="220"
            strokeDashoffset={Math.max(0, 220 - (progress / 100) * 220)}
          />
          <circle
            cx="60"
            cy="68"
            r="4.5"
            fill="#2DD4BF"
            opacity={progress / 100}
          />
        </svg>

        <div className="flex flex-col items-center gap-2">
          <div className="font-mono-tech text-sm text-[#F5F5F7] tabular-nums tracking-[0.22em]">
            {formatted}%
          </div>
          <div className="w-40 h-px bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#2DD4BF] via-[#A970FF] to-[#E5C17B] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
          className="mt-2 font-mono-tech text-[11px] text-[#A1A6B3] hover:text-[#F5F5F7] transition-colors px-4 py-2 rounded-full border border-white/10 hover:border-white/25"
        >
          Skip Intro
        </button>
      </div>
    </div>
  );
}
