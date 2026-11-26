import { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  reducedMotion: boolean;
}

export function CustomCursor({ reducedMotion }: CustomCursorProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string>('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let active = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        curX = targetX;
        curY = targetY;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const cursorHost = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cursorHost?.getAttribute('data-cursor') ?? '';
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => {
      active = false;
      setVisible(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const loop = () => {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion || !visible) return null;

  const expanded = Boolean(label);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-[90] pointer-events-none hidden md:flex items-center justify-center transition-[width,height,background-color,border-color] duration-200 ease-out"
      style={{
        width: expanded ? 76 : 26,
        height: expanded ? 30 : 26,
        borderRadius: 9999,
        border: expanded
          ? '1px solid rgba(169, 112, 255, 0.75)'
          : '1px solid rgba(255, 255, 255, 0.35)',
        backgroundColor: expanded
          ? 'rgba(16, 18, 24, 0.88)'
          : 'transparent',
      }}
    >
      {expanded && (
        <span className="font-mono-tech text-[10px] text-[#F5F5F7] leading-none">
          {label}
        </span>
      )}
    </div>
  );
}
