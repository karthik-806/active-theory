import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  LayoutGrid,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AI_STARTER_PROMPTS, CASE_STUDIES, PROJECT_CATEGORIES } from '../data/projects';
import type { CaseStudy, ProjectCategory, WorkViewMode } from '../types';
import {
  computeOrbitTransform,
  cycleIndex,
  filterProjects,
  formatProjectCount,
} from '../utils/portfolioLogic';
import { soundEngine } from '../utils/soundEngine';
import { ProjectVisualCanvas } from './ProjectVisualCanvas';

interface WorkViewProps {
  selectedCategory: ProjectCategory;
  onCategoryChange: (cat: ProjectCategory) => void;
  viewMode: WorkViewMode;
  onViewModeChange: (mode: WorkViewMode) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProject: (slug: string) => void;
  onTriggerAiPrompt: (prompt: string) => void;
  reducedMotion: boolean;
}

export function WorkView({
  selectedCategory,
  onCategoryChange,
  viewMode,
  onViewModeChange,
  searchQuery,
  onSearchChange,
  onSelectProject,
  onTriggerAiPrompt,
  reducedMotion,
}: WorkViewProps) {
  const [orbitIndex, setOrbitIndex] = useState(0);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [orbitWidth, setOrbitWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280,
  );
  const dragStartRef = useRef<{ x: number; active: boolean }>({
    x: 0,
    active: false,
  });
  const wheelLockRef = useRef<number>(0);

  const filteredProjects = useMemo(
    () => filterProjects(CASE_STUDIES, selectedCategory, searchQuery),
    [selectedCategory, searchQuery],
  );

  // Keep orbit index in bounds when filters change
  useEffect(() => {
    setOrbitIndex((prev) =>
      filteredProjects.length === 0 ? 0 : prev % filteredProjects.length,
    );
  }, [filteredProjects.length]);

  useEffect(() => {
    const onResize = () => setOrbitWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Keyboard arrow rotation in 3D Orbit mode
  useEffect(() => {
    if (viewMode !== 'orbit' || filteredProjects.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        soundEngine.playClick();
        setOrbitIndex((prev) => cycleIndex(prev, 1, filteredProjects.length));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        soundEngine.playClick();
        setOrbitIndex((prev) => cycleIndex(prev, -1, filteredProjects.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, filteredProjects.length]);

  const handleOrbitStep = (delta: number) => {
    if (filteredProjects.length <= 1) return;
    soundEngine.playClick();
    setOrbitIndex((prev) => cycleIndex(prev, delta, filteredProjects.length));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, active: true };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active) return;
    const dx = e.clientX - dragStartRef.current.x;
    dragStartRef.current.active = false;
    if (Math.abs(dx) > 42) {
      handleOrbitStep(dx < 0 ? 1 : -1);
    }
  };

  const handleOrbitWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (filteredProjects.length <= 1) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 260) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) > 18) {
      wheelLockRef.current = now;
      handleOrbitStep(delta > 0 ? 1 : -1);
    }
  };

  const activeOrbitProject: CaseStudy | undefined =
    filteredProjects[orbitIndex] ?? filteredProjects[0];

  const radiusX = orbitWidth < 640 ? 175 : orbitWidth < 1024 ? 300 : 410;
  const radiusZ = orbitWidth < 640 ? 140 : 250;

  return (
    <main className="relative z-10 min-h-screen pt-20 pb-36 px-4 sm:px-8">
      <div className="max-w-[1400px] mx-auto">
        {/* Sticky Work Header */}
        <section
          aria-label="Work archive controls"
          className="sticky top-[68px] z-30 rounded-2xl at-glass p-4 sm:p-4 mb-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex items-baseline gap-3.5">
              <h1
                className="font-display font-semibold text-[#F5F5F7] leading-none"
                style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3.25rem)' }}
              >
                SELECTED WORK
              </h1>
              <span
                data-testid="work-count"
                className="font-mono-tech text-xs sm:text-sm text-[#2DD4BF] tabular-nums"
              >
                {formatProjectCount(filteredProjects.length)}
              </span>
            </div>

            {/* View Mode Toggle & Search */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {/* Search input */}
              <div className="relative flex-1 min-w-[200px] sm:w-64">
                <Search
                  className="w-4 h-4 text-[#A1A6B3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search client, tech, award..."
                  aria-label="Search portfolio projects"
                  className="w-full h-10 pl-10 pr-9 rounded-full bg-white/[0.05] border border-white/12 text-sm text-[#F5F5F7] placeholder:text-[#6B7280] focus:border-[#A970FF]/70 focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A1A6B3] hover:text-[#F5F5F7]"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* 3D Orbit vs Grid Segmented Control */}
              <div
                role="group"
                aria-label="Work gallery layout mode"
                className="inline-flex items-center p-1 rounded-full bg-white/[0.04] border border-white/12 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onViewModeChange('orbit');
                  }}
                  aria-pressed={viewMode === 'orbit'}
                  className={`flex items-center gap-1.5 h-8 px-3.5 rounded-full font-mono-tech text-[11px] transition-all whitespace-nowrap ${
                    viewMode === 'orbit'
                      ? 'bg-[#A970FF] text-[#0B0B0B] font-semibold'
                      : 'text-[#A1A6B3] hover:text-[#F5F5F7]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>3D ORBIT</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onViewModeChange('grid');
                  }}
                  aria-pressed={viewMode === 'grid'}
                  className={`flex items-center gap-1.5 h-8 px-3.5 rounded-full font-mono-tech text-[11px] transition-all whitespace-nowrap ${
                    viewMode === 'grid'
                      ? 'bg-[#A970FF] text-[#0B0B0B] font-semibold'
                      : 'text-[#A1A6B3] hover:text-[#F5F5F7]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>GRID</span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Filter Pills + AI Quick-Prompt Row */}
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0"
            >
              {PROJECT_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onCategoryChange(category);
                    }}
                    onMouseEnter={() => soundEngine.playHover()}
                    aria-pressed={isActive}
                    className={`h-9 px-3.5 rounded-full font-mono-tech text-[11px] transition-all whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-white/14 text-[#F5F5F7] border-[#A970FF]/65 shadow-[0_0_16px_rgba(169,112,255,0.22)]'
                        : 'bg-transparent text-[#A1A6B3] border-white/10 hover:border-white/25 hover:text-[#F5F5F7]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* AI Quick-Prompt Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0">
              <span className="font-mono-tech text-[10px] text-[#A970FF] flex items-center gap-1 shrink-0">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>ASK AI:</span>
              </span>
              {AI_STARTER_PROMPTS.slice(0, 2).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onTriggerAiPrompt(prompt);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#A970FF]/10 hover:bg-[#A970FF]/22 border border-[#A970FF]/30 text-[11px] text-[#E5D4FF] transition-colors whitespace-nowrap shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Empty State */}
        {filteredProjects.length === 0 ? (
          <div className="at-glass rounded-2xl p-12 text-center max-w-lg mx-auto my-16">
            <p className="font-mono-tech text-xs text-[#E5C17B] mb-2">
              00 PROJECTS MATCHED
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
              No projects match those criteria.
            </h2>
            <p className="mt-2 text-sm text-[#A1A6B3]">
              Try resetting your category filter or clearing the keyword query.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onCategoryChange('All');
                onSearchChange('');
              }}
              className="mt-6 px-6 py-2.5 rounded-full bg-[#A970FF] text-[#0B0B0B] font-mono-tech text-xs font-semibold hover:bg-[#b887ff] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'orbit' ? (
          /* 3D ORBIT GALLERY MODE */
          <section
            aria-label="3D Orbital Project Gallery"
            className="relative pt-1 pb-6"
          >
            <div
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onWheel={handleOrbitWheel}
              data-cursor="DRAG"
              className="relative h-[400px] sm:h-[430px] w-full flex items-center justify-center overflow-hidden select-none touch-pan-y"
              style={{ perspective: '1250px' }}
            >
              {filteredProjects.map((project, idx) => {
                const t = computeOrbitTransform(
                  idx,
                  filteredProjects.length,
                  orbitIndex,
                  radiusX,
                  radiusZ,
                );
                const isCurrent = idx === orbitIndex;

                return (
                  <div
                    key={project.slug}
                    className="absolute w-[290px] sm:w-[410px] md:w-[450px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      transform: `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, ${t.z.toFixed(1)}px) rotateY(${t.rotateY.toFixed(1)}deg) scale(${t.scale.toFixed(3)})`,
                      opacity: t.opacity,
                      zIndex: t.zIndex,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (isCurrent) {
                          soundEngine.playTransition();
                          onSelectProject(project.slug);
                        } else {
                          soundEngine.playClick();
                          setOrbitIndex(idx);
                        }
                      }}
                      onMouseEnter={() => soundEngine.playHover()}
                      data-cursor={isCurrent ? 'VIEW' : 'FOCUS'}
                      aria-label={
                        isCurrent
                          ? `Open ${project.title} case study`
                          : `Focus ${project.title} in 3D orbit`
                      }
                      className={`group w-full text-left rounded-xl overflow-hidden border transition-all duration-300 ${
                        isCurrent
                          ? 'border-[#A970FF]/70 bg-[#0D1018]/92 shadow-[0_0_48px_rgba(169,112,255,0.22)]'
                          : 'border-white/12 bg-[#0B0E14]/82 hover:border-white/30'
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#05070C]">
                        <div
                          className={`w-full h-full transition-transform duration-500 ${
                            isCurrent ? 'group-hover:scale-[1.04]' : ''
                          }`}
                        >
                          <ProjectVisualCanvas
                            slug={project.slug}
                            palette={project.palette}
                            active={isCurrent}
                            reducedMotion={reducedMotion}
                          />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/85 via-black/15 to-transparent pointer-events-none" />
                        <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between font-mono-tech text-[10px] text-[#F5F5F7]/85">
                          <span>{project.client}</span>
                          <span className="tabular-nums">{project.year}</span>
                        </div>
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-[#2DD4BF]">
                          <span className="truncate">{project.categories.join(' · ')}</span>
                          <span className="text-[#E5C17B] shrink-0">{project.awards[0]}</span>
                        </div>
                        <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F5F7]">
                          {project.title}
                        </h2>
                        <p className="mt-1.5 text-sm text-[#A1A6B3] line-clamp-2 leading-relaxed">
                          {project.summary}
                        </p>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* 3D Orbit Controls Bar */}
            {activeOrbitProject && (
              <div className="mt-2 at-glass rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 max-w-[760px] mx-auto">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOrbitStep(-1)}
                    aria-label="Previous project in orbit"
                    className="at-glass w-11 h-11 rounded-full flex items-center justify-center text-[#F5F5F7] hover:border-[#A970FF]/60 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span
                    data-testid="orbit-position"
                    className="font-mono-tech text-xs text-[#A1A6B3] tabular-nums min-w-[74px] text-center"
                  >
                    {formatProjectCount(orbitIndex + 1)} /{' '}
                    {formatProjectCount(filteredProjects.length)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOrbitStep(1)}
                    aria-label="Next project in orbit"
                    className="at-glass w-11 h-11 rounded-full flex items-center justify-center text-[#F5F5F7] hover:border-[#A970FF]/60 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="text-center sm:text-left">
                  <span className="font-mono-tech text-[10px] text-[#6B7280] block">
                    DRAG, SCROLL, OR USE ARROW KEYS
                  </span>
                  <span className="text-sm text-[#F5F5F7] font-medium">
                    {activeOrbitProject.title} — {activeOrbitProject.client}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTransition();
                    onSelectProject(activeOrbitProject.slug);
                  }}
                  className="at-cta-glow px-6 py-2.5 rounded-full bg-[#A970FF] hover:bg-[#b887ff] text-[#0B0B0B] font-mono-tech text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Open Case Study
                </button>
              </div>
            )}
          </section>
        ) : (
          /* ASYMMETRIC 12-COLUMN EDITORIAL GRID MODE WITH RACK-FOCUS HOVER */
          <section
            aria-label="Project Showcase Grid"
            className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-7"
          >
            {filteredProjects.map((project, index) => {
              const isHovered = hoveredSlug === project.slug;
              const someHovered = hoveredSlug !== null;
              // Editorial asymmetric 12-column spans on desktop
              const rowPair = Math.floor(index / 2) % 2;
              const isFirstInPair = index % 2 === 0;
              const desktopSpan =
                rowPair === 0
                  ? isFirstInPair
                    ? 'md:col-span-7'
                    : 'md:col-span-5'
                  : isFirstInPair
                    ? 'md:col-span-5'
                    : 'md:col-span-7';

              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => {
                    soundEngine.playTransition();
                    onSelectProject(project.slug);
                  }}
                  onMouseEnter={() => {
                    setHoveredSlug(project.slug);
                    soundEngine.playHover();
                  }}
                  onMouseLeave={() => setHoveredSlug(null)}
                  data-cursor="VIEW"
                  className={`group col-span-1 ${desktopSpan} text-left rounded-xl overflow-hidden border transition-all duration-300 ease-out flex flex-col ${
                    isHovered
                      ? 'border-[#A970FF]/65 bg-[#101218]/92 shadow-[0_0_36px_rgba(169,112,255,0.18)]'
                      : 'border-white/10 bg-[#0B0E14]/82 hover:border-white/25'
                  }`}
                  style={{
                    opacity: someHovered && !isHovered ? 0.55 : 1,
                    transform:
                      someHovered && !isHovered
                        ? 'translateY(2px)'
                        : 'translateY(0)',
                  }}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#05070C]">
                    <div
                      className={`w-full h-full transition-transform duration-500 ease-out ${
                        isHovered ? 'scale-[1.04]' : 'scale-100'
                      }`}
                    >
                      <ProjectVisualCanvas
                        slug={project.slug}
                        palette={project.palette}
                        active={isHovered}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/80 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between font-mono-tech text-[10px] text-[#F5F5F7]/85">
                      <span>{project.client}</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech">
                        <span className="text-[#2DD4BF]">
                          {project.categories.join(' · ')}
                        </span>
                        <span className="text-[#E5C17B]">{project.awards[0]}</span>
                      </div>
                      <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F5F7]">
                        {project.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#A1A6B3] leading-relaxed">
                        {project.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between font-mono-tech text-[11px] text-[#A1A6B3]">
                      <span className="truncate">
                        {project.techStack.slice(0, 3).join(' · ')}
                      </span>
                      <span className="text-[#F5F5F7] group-hover:text-[#A970FF] transition-colors shrink-0 ml-2">
                        Explore →
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
