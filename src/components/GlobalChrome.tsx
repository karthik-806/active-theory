import { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { ENVIRONMENTS } from '../data/projects';
import type { EnvironmentId, ViewRoute } from '../types';
import { soundEngine } from '../utils/soundEngine';

interface GlobalChromeProps {
  activeRoute: ViewRoute;
  onNavigate: (route: ViewRoute) => void;
  environmentId: EnvironmentId;
  onCycleEnvironment: () => void;
  envToast: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  aiOpen: boolean;
  onToggleAi: () => void;
  scrollVelocityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

export function GlobalChrome({
  activeRoute,
  onNavigate,
  environmentId,
  onCycleEnvironment,
  envToast,
  soundEnabled,
  onToggleSound,
  aiOpen,
  onToggleAi,
  scrollVelocityRef,
  reducedMotion,
}: GlobalChromeProps) {
  const navPillRef = useRef<HTMLDivElement | null>(null);
  const activePreset = ENVIRONMENTS[environmentId - 1] ?? ENVIRONMENTS[0];

  // Scroll-velocity spring physics for the floating pill nav
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let currentScaleX = 1;
    let currentShiftY = 0;

    const tick = () => {
      const vel = scrollVelocityRef.current;
      const targetScaleX = 1 + Math.min(Math.abs(vel) * 0.045, 0.09);
      const targetShiftY = Math.max(-7, Math.min(7, vel * 3.2));

      currentScaleX += (targetScaleX - currentScaleX) * 0.14;
      currentShiftY += (targetShiftY - currentShiftY) * 0.14;

      if (navPillRef.current) {
        navPillRef.current.style.transform = `translate3d(0, ${currentShiftY.toFixed(2)}px, 0) scaleX(${currentScaleX.toFixed(4)})`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [scrollVelocityRef, reducedMotion]);

  const handleMagneticMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMagneticLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = 'translate3d(0, 0, 0)';
  };

  const isWorkActive = activeRoute === 'work' || activeRoute === 'case-study';

  return (
    <>
      {/* Top Persistent Chrome */}
      <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-4 sm:px-7 py-4 sm:py-5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Top-Left Brand Mark */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigate('home');
            }}
            onMouseEnter={() => soundEngine.playHover()}
            data-cursor="HOME"
            aria-label="Active Theory Home"
            className="pointer-events-auto group flex items-center gap-3 py-2 px-1 text-[#F5F5F7] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 36 36"
              className="w-7 h-7 shrink-0 transition-transform duration-300 group-hover:rotate-12"
              aria-hidden="true"
            >
              <polygon
                points="18,4 32,29 4,29"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <polygon
                points="18,12 25,25 11,25"
                fill="none"
                stroke="#A970FF"
                strokeWidth="1.5"
              />
              <circle cx="18" cy="20.5" r="1.8" fill="#2DD4BF" />
            </svg>
            <span className="font-mono-tech text-[11px] sm:text-xs font-medium tracking-[0.18em] text-[#F5F5F7]">
              ACTIVE THEORY
            </span>
          </button>

          {/* Top-Right Utility Cluster */}
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Live Presence Indicator */}
            <div
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full at-glass text-[11px] font-mono-tech text-[#A1A6B3] whitespace-nowrap shrink-0"
              title="Simulated networked cursor presence layer"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                {!reducedMotion && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E5FF] opacity-60" />
                )}
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00E5FF]" />
              </span>
              <span>3 MAKERS ONLINE</span>
            </div>

            {/* Environment Switcher Pill */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onCycleEnvironment();
              }}
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
              onMouseEnter={() => soundEngine.playHover()}
              data-cursor="SWITCH"
              aria-label={`Switch 3D environment (current: Environment ${activePreset.code} ${activePreset.name})`}
              className="at-glass flex items-center gap-2 h-10 px-3.5 sm:px-4 rounded-full text-[11px] font-mono-tech text-[#F5F5F7] hover:border-[#A970FF]/60 transition-[border-color,transform] duration-200 whitespace-nowrap shrink-0"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: activePreset.primaryHex }}
                aria-hidden="true"
              />
              <span className="tabular-nums">ENV: {activePreset.code}</span>
            </button>

            {/* Sound Toggle Button with Equalizer Bars */}
            <button
              type="button"
              onClick={onToggleSound}
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticLeave}
              aria-label={soundEnabled ? 'Mute soundscape' : 'Enable soundscape'}
              aria-pressed={soundEnabled}
              className={`at-glass flex items-center gap-2 h-10 px-3.5 rounded-full text-[11px] font-mono-tech transition-[border-color,color,transform] duration-200 whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'text-[#2DD4BF] border-[#2DD4BF]/45'
                  : 'text-[#A1A6B3] hover:text-[#F5F5F7] hover:border-white/25'
              }`}
            >
              <span
                className="flex items-end gap-[2.5px] h-3.5 w-4 justify-center"
                aria-hidden="true"
              >
                <span
                  className={`w-[2px] h-full rounded-full bg-current origin-bottom ${
                    soundEnabled ? 'animate-eq-1' : 'scale-y-[0.25]'
                  }`}
                />
                <span
                  className={`w-[2px] h-full rounded-full bg-current origin-bottom ${
                    soundEnabled ? 'animate-eq-2' : 'scale-y-[0.45]'
                  }`}
                />
                <span
                  className={`w-[2px] h-full rounded-full bg-current origin-bottom ${
                    soundEnabled ? 'animate-eq-3' : 'scale-y-[0.3]'
                  }`}
                />
                <span
                  className={`w-[2px] h-full rounded-full bg-current origin-bottom ${
                    soundEnabled ? 'animate-eq-4' : 'scale-y-[0.2]'
                  }`}
                />
              </span>
              <span className="hidden sm:inline">
                {soundEnabled ? 'SOUND ON' : 'SOUND OFF'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Environment Switch HUD Toast */}
      <div
        aria-live="polite"
        className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none transition-all duration-300 ease-out ${
          envToast
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-3'
        }`}
      >
        {envToast && (
          <div className="at-glass px-5 py-2 rounded-full border border-[#A970FF]/40 font-mono-tech text-[11px] text-[#F5F5F7] whitespace-nowrap shadow-[0_0_24px_rgba(169,112,255,0.22)]">
            {envToast}
          </div>
        )}
      </div>

      {/* Floating Pill Navigation Bar (Bottom-Center) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-20px)] max-w-[372px] sm:w-auto sm:max-w-none"
      >
        <div
          ref={navPillRef}
          className="at-glass flex items-center justify-between sm:justify-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded-full shadow-[0_12px_40px_rgba(0,0,0,0.48)] will-change-transform overflow-hidden"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigate('home');
            }}
            onMouseEnter={() => soundEngine.playHover()}
            aria-current={activeRoute === 'home' ? 'page' : undefined}
            className={`h-10 px-3 sm:px-5 rounded-full font-mono-tech text-[10px] sm:text-[11px] transition-all duration-200 whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 ${
              activeRoute === 'home'
                ? 'bg-white/12 text-[#F5F5F7] border border-white/18'
                : 'text-[#A1A6B3] hover:text-[#F5F5F7] hover:bg-white/5 border border-transparent'
            }`}
          >
            {activeRoute === 'home' && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
            )}
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigate('work');
            }}
            onMouseEnter={() => soundEngine.playHover()}
            aria-current={isWorkActive ? 'page' : undefined}
            className={`h-10 px-3 sm:px-5 rounded-full font-mono-tech text-[10px] sm:text-[11px] transition-all duration-200 whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 ${
              isWorkActive
                ? 'bg-white/12 text-[#F5F5F7] border border-white/18'
                : 'text-[#A1A6B3] hover:text-[#F5F5F7] hover:bg-white/5 border border-transparent'
            }`}
          >
            {isWorkActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#A970FF]" aria-hidden="true" />
            )}
            <span>Work</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigate('contact');
            }}
            onMouseEnter={() => soundEngine.playHover()}
            aria-current={activeRoute === 'contact' ? 'page' : undefined}
            className={`h-10 px-3 sm:px-5 rounded-full font-mono-tech text-[10px] sm:text-[11px] transition-all duration-200 whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 sm:gap-2 ${
              activeRoute === 'contact'
                ? 'bg-white/12 text-[#F5F5F7] border border-white/18'
                : 'text-[#A1A6B3] hover:text-[#F5F5F7] hover:bg-white/5 border border-transparent'
            }`}
          >
            {activeRoute === 'contact' && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#E5C17B]" aria-hidden="true" />
            )}
            <span>Contact</span>
          </button>

          <span className="w-px h-5 bg-white/12 mx-0.5 hidden sm:block" aria-hidden="true" />

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleAi();
            }}
            onMouseEnter={() => soundEngine.playHover()}
            aria-expanded={aiOpen}
            aria-label="Toggle AI Guide"
            className={`h-10 px-3 sm:px-4 rounded-full font-mono-tech text-[10px] sm:text-[11px] transition-all duration-200 whitespace-nowrap shrink-0 flex items-center justify-center gap-1.5 ${
              aiOpen
                ? 'bg-[#A970FF] text-[#0B0B0B] font-semibold at-cta-glow'
                : 'bg-[#A970FF]/18 text-[#E5D4FF] border border-[#A970FF]/45 hover:bg-[#A970FF]/30'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>AI Guide</span>
          </button>
        </div>
      </nav>
    </>
  );
}
