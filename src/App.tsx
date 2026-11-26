import { useCallback, useEffect, useRef, useState } from 'react';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { CaseStudyView } from './components/CaseStudyView';
import { ContactView } from './components/ContactView';
import { CursorRibbons } from './components/CursorRibbons';
import { CustomCursor } from './components/CustomCursor';
import { GlobalChrome } from './components/GlobalChrome';
import { HomeView } from './components/HomeView';
import { Preloader } from './components/Preloader';
import { WebGLStage } from './components/WebGLStage';
import { WorkView } from './components/WorkView';
import { CASE_STUDIES, ENVIRONMENTS } from './data/projects';
import type {
  EnvironmentId,
  ProjectCategory,
  ViewRoute,
  WorkViewMode,
} from './types';
import { getNextEnvironment } from './utils/portfolioLogic';
import { soundEngine } from './utils/soundEngine';

function parseLocation(): { route: ViewRoute; slug: string | null } {
  if (typeof window === 'undefined') return { route: 'home', slug: null };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/work') return { route: 'work', slug: null };
  if (path === '/contact') return { route: 'contact', slug: null };
  if (path.startsWith('/work/')) {
    const slug = path.slice('/work/'.length);
    if (CASE_STUDIES.some((p) => p.slug === slug)) {
      return { route: 'case-study', slug };
    }
    return { route: 'work', slug: null };
  }
  return { route: 'home', slug: null };
}

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const initialLoc = parseLocation();
  const [route, setRoute] = useState<ViewRoute>(initialLoc.route);
  const [activeSlug, setActiveSlug] = useState<string | null>(initialLoc.slug);
  const [environmentId, setEnvironmentId] = useState<EnvironmentId>(1);
  const [envToast, setEnvToast] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategory>('All');
  const [workViewMode, setWorkViewMode] = useState<WorkViewMode>('orbit');
  const [searchQuery, setSearchQuery] = useState('');

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [preloaderVisible, setPreloaderVisible] = useState(
    () => !shouldAutostart() && !reducedMotion,
  );

  // Scroll tracking refs for zero-re-render 60fps Three.js & pill nav physics
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const [homeScrollProgress, setHomeScrollProgress] = useState(0);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = parseLocation();
      setRoute(next.route);
      setActiveSlug(next.slug);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Scroll velocity & progress tracking
  useEffect(() => {
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let decayRaf = 0;

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.max(8, now - lastTime);
      const rawVel = (y - lastY) / dt;
      scrollVelocityRef.current = Math.max(-2.5, Math.min(2.5, rawVel * 1.4));
      lastY = y;
      lastTime = now;

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.max(0, Math.min(1, y / maxScroll));
      scrollProgressRef.current = progress;

      if (route === 'home') {
        setHomeScrollProgress((prev) =>
          Math.abs(prev - progress) > 0.025 ? progress : prev,
        );
      }
    };

    const decayLoop = () => {
      scrollVelocityRef.current *= 0.88;
      if (Math.abs(scrollVelocityRef.current) < 0.001) {
        scrollVelocityRef.current = 0;
      }
      decayRaf = requestAnimationFrame(decayLoop);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    decayRaf = requestAnimationFrame(decayLoop);
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(decayRaf);
    };
  }, [route]);

  const cycleEnvironment = useCallback(() => {
    setEnvironmentId((prev) => {
      const next = getNextEnvironment(prev);
      const preset = ENVIRONMENTS[next - 1] ?? ENVIRONMENTS[0];
      soundEngine.setEnvironmentTone(next);
      setEnvToast(`ENVIRONMENT ${preset.code} // ${preset.name}`);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setEnvToast(null), 2600);
      return next;
    });
  }, []);

  // Global keyboard shortcuts (Spacebar -> Switch Environment, Escape -> Close AI Drawer)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && aiOpen) {
        setAiOpen(false);
        return;
      }

      if (e.code === 'Space' && !e.repeat) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        const isEditable =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          tag === 'BUTTON' ||
          tag === 'A' ||
          target?.isContentEditable;
        if (isEditable) return;

        e.preventDefault();
        cycleEnvironment();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aiOpen, cycleEnvironment]);

  useEffect(() => {
    return () => {
      soundEngine.dispose();
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const navigateTo = useCallback(
    (nextRoute: ViewRoute, slug: string | null = null) => {
      setRoute(nextRoute);
      setActiveSlug(slug);
      scrollProgressRef.current = 0;
      setHomeScrollProgress(0);

      let path = '/';
      if (nextRoute === 'work') path = '/work';
      else if (nextRoute === 'contact') path = '/contact';
      else if (nextRoute === 'case-study' && slug) path = `/work/${slug}`;

      if (window.location.pathname !== path) {
        window.history.pushState({}, '', path);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [],
  );

  const handleSelectProject = useCallback(
    (slug: string) => {
      navigateTo('case-study', slug);
    },
    [navigateTo],
  );

  const handleExploreWork = useCallback(
    (category?: ProjectCategory) => {
      if (category) {
        setSelectedCategory(category);
      }
      navigateTo('work');
    },
    [navigateTo],
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => soundEngine.setEnabled(!prev));
  }, []);

  const handleTriggerAiPrompt = useCallback((prompt: string) => {
    setPendingAiPrompt(prompt);
    setAiOpen(true);
  }, []);

  const handleApplyWorkFilter = useCallback(
    (category: ProjectCategory) => {
      setSelectedCategory(category);
      setSearchQuery('');
      navigateTo('work');
    },
    [navigateTo],
  );

  const activeCaseStudy =
    CASE_STUDIES.find((p) => p.slug === activeSlug) ?? CASE_STUDIES[0];

  return (
    <div
      className="relative min-h-screen bg-[#0B0B0B] text-[#F5F5F7] selection:bg-[#A970FF]/35"
      data-route={route}
      data-env={environmentId}
    >
      {/* Persistent Full-Viewport 3D WebGL Stage */}
      <WebGLStage
        environmentId={environmentId}
        activeRoute={route}
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
        reducedMotion={reducedMotion}
      />

      {/* Interactive Networked Cursor-Ribbon Splines */}
      <CursorRibbons
        environmentId={environmentId}
        reducedMotion={reducedMotion}
      />

      {/* Desktop Custom Morphing Cursor Ring */}
      <CustomCursor reducedMotion={reducedMotion} />

      {/* Initial Boot Preloader */}
      <Preloader
        visible={preloaderVisible}
        onComplete={() => setPreloaderVisible(false)}
        reducedMotion={reducedMotion}
      />

      {/* Global Chrome: Top Brand/Utilities + Bottom Floating Pill Nav */}
      <GlobalChrome
        activeRoute={route}
        onNavigate={(next) => navigateTo(next)}
        environmentId={environmentId}
        onCycleEnvironment={cycleEnvironment}
        envToast={envToast}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        aiOpen={aiOpen}
        onToggleAi={() => setAiOpen((prev) => !prev)}
        scrollVelocityRef={scrollVelocityRef}
        reducedMotion={reducedMotion}
      />

      {/* Route Views */}
      {route === 'home' && (
        <HomeView
          onExploreWork={handleExploreWork}
          onSelectProject={handleSelectProject}
          scrollProgress={homeScrollProgress}
          reducedMotion={reducedMotion}
        />
      )}

      {route === 'work' && (
        <WorkView
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          viewMode={workViewMode}
          onViewModeChange={setWorkViewMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectProject={handleSelectProject}
          onTriggerAiPrompt={handleTriggerAiPrompt}
          reducedMotion={reducedMotion}
        />
      )}

      {route === 'case-study' && (
        <CaseStudyView
          project={activeCaseStudy}
          onBackToWork={() => navigateTo('work')}
          onSelectProject={handleSelectProject}
          reducedMotion={reducedMotion}
        />
      )}

      {route === 'contact' && <ContactView />}

      {/* Floating AI Portfolio Assistant Drawer */}
      <AiAssistantDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onSelectProject={handleSelectProject}
        onApplyWorkFilter={handleApplyWorkFilter}
        pendingPrompt={pendingAiPrompt}
        onConsumePendingPrompt={() => setPendingAiPrompt(null)}
      />
    </div>
  );
}
