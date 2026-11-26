import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CASE_STUDIES } from '../data/projects';
import type { ProjectCategory } from '../types';
import { soundEngine } from '../utils/soundEngine';
import { ProjectVisualCanvas } from './ProjectVisualCanvas';

interface HomeViewProps {
  onExploreWork: (category?: ProjectCategory) => void;
  onSelectProject: (slug: string) => void;
  scrollProgress: number;
  reducedMotion: boolean;
}

const NARRATIVE_CHAPTERS = [
  {
    index: '01',
    lead: 'Founded in 2012.',
    body: 'Independent from day one, operating between Venice Beach and Amsterdam to craft real-time digital culture.',
    threshold: 0.14,
  },
  {
    index: '02',
    lead: 'We blend story, art & technology as an in-house team of passionate makers.',
    body: 'Designers, creative technologists, shader artists, and sound engineers collaborating under one roof without handoff friction.',
    threshold: 0.34,
  },
  {
    index: '03',
    lead: 'Our industry-leading web toolset consistently delivers award-winning work through quality & performance.',
    body: 'Powered by our proprietary Dreamwave Engine — engineered for 60fps WebGL storytelling across every device.',
    threshold: 0.54,
  },
];

const QUICK_FILTER_CHIPS: ProjectCategory[] = [
  'WebGL & 3D',
  'AI & Interactive',
  'Brand & Entertainment',
  'Installations',
];

export function HomeView({
  onExploreWork,
  onSelectProject,
  scrollProgress,
  reducedMotion,
}: HomeViewProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const teaserProjects = CASE_STUDIES.slice(0, 6);

  return (
    <main className="relative z-10 w-full">
      {/* SECTION A: Hero Stage (100vh) */}
      <section
        aria-label="Active Theory Hero Stage"
        className="relative min-h-screen flex flex-col justify-between px-6 sm:px-10 pt-24 pb-28 sm:pb-24"
      >
        {/* Top subtle spatial subtitle */}
        <div className="max-w-[1440px] w-full mx-auto flex justify-between items-start pt-4">
          <p className="font-mono-tech text-[11px] text-[#A1A6B3] max-w-[260px] leading-relaxed">
            Venice / Amsterdam — Real-Time WebGL &amp; Interactive Studio
          </p>
          <p className="hidden md:block font-mono-tech text-[11px] text-[#A1A6B3] text-right">
            Press Spacebar to shift atmosphere
          </p>
        </div>

        {/* Center Hero Headline anchored cleanly below the elevated 3D sculptural orb */}
        <div className="relative max-w-[1040px] mx-auto text-center mt-auto mb-6 pt-56 sm:pt-60 px-4 py-6 rounded-3xl bg-radial from-[#05070C]/80 via-[#05070C]/45 to-transparent">
          <h1
            className={`font-display font-semibold text-[#F5F5F7] leading-[0.96] tracking-[-0.035em] drop-shadow-[0_6px_28px_rgba(5,7,12,0.9)] transition-all duration-700 ${
              mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{ fontSize: 'clamp(2.45rem, 6.4vw, 5.85rem)' }}
          >
            Digital Experiences
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F7] via-[#E5C17B] to-[#2DD4BF]">
              Shaped in Real Time
            </span>
          </h1>
          <p className="mt-4 text-[15px] sm:text-[17px] text-[#C4C9D4] max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_12px_rgba(5,7,12,0.95)]">
            An independent creative studio engineering bespoke WebGL worlds, AI
            interfaces, and tactile spatial installations.
          </p>
        </div>

        {/* Minimal Centered Bottom Cue */}
        <div className="flex flex-col items-center gap-3 pb-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              const el = document.getElementById('studio-narrative');
              el?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
            }}
            className="flex flex-col items-center gap-3 group"
            aria-label="Scroll down to Studio Narrative"
          >
            <span className="font-mono-tech text-[11px] text-[#A1A6B3] group-hover:text-[#F5F5F7] transition-colors">
              SCROLL DOWN
            </span>
            <span className="w-px h-10 bg-white/15 overflow-hidden relative">
              <span className="block w-full h-full bg-gradient-to-b from-[#2DD4BF] to-[#A970FF] animate-scroll-line" />
            </span>
          </button>
        </div>
      </section>

      {/* SECTION B: Deep-Dive Studio Narrative (Scroll Chapter 1–2) */}
      <section
        id="studio-narrative"
        aria-label="Studio Narrative"
        className="relative max-w-[1200px] mx-auto px-6 sm:px-10 py-24 sm:py-36 space-y-28 sm:space-y-44"
      >
        {NARRATIVE_CHAPTERS.map((chapter, idx) => {
          const revealed =
            reducedMotion || scrollProgress >= chapter.threshold - 0.14;
          const alignRight = idx === 1;
          return (
            <article
              key={chapter.index}
              className={`max-w-3xl transition-all duration-700 ease-out ${
                alignRight ? 'ml-auto md:text-right' : 'mr-auto'
              }`}
              style={{
                opacity: revealed ? 1 : 0.32,
                filter: revealed ? 'blur(0px)' : 'blur(4px)',
                transform: revealed ? 'translateY(0)' : 'translateY(18px)',
              }}
            >
              <div
                className={`font-mono-tech text-[11px] text-[#2DD4BF] mb-4 flex items-center gap-3 ${
                  alignRight ? 'md:justify-end' : ''
                }`}
              >
                <span className="tabular-nums">{chapter.index}</span>
                <span className="w-8 h-px bg-white/20" aria-hidden="true" />
                <span className="text-[#A1A6B3]">Studio Ethos</span>
              </div>
              <h2
                className="font-display font-medium text-[#F5F5F7] leading-[1.06] tracking-[-0.03em]"
                style={{ fontSize: 'clamp(1.85rem, 4.1vw, 3.65rem)' }}
              >
                {chapter.lead}
              </h2>
              <p
                className={`mt-5 text-[15px] sm:text-[17px] text-[#A1A6B3] leading-relaxed max-w-xl ${
                  alignRight ? 'md:ml-auto' : ''
                }`}
              >
                {chapter.body}
              </p>
            </article>
          );
        })}
      </section>

      {/* SECTION C: Orbital Teaser & Transition to Work (Scroll Chapter 3) */}
      <section
        aria-label="Orbital Portfolio Teaser"
        className="relative max-w-[1380px] mx-auto px-6 sm:px-10 pt-16 pb-36 sm:pb-44"
      >
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="font-mono-tech text-[11px] text-[#E5C17B] mb-3">
            Selected Archive — 2023–2026
          </p>
          <h2
            className="font-display font-semibold text-[#F5F5F7] leading-[1.02]"
            style={{ fontSize: 'clamp(2rem, 4.6vw, 4rem)' }}
          >
            Entering the Orbital Showcase
          </h2>
          <p className="mt-4 text-[15px] sm:text-[16px] text-[#A1A6B3]">
            Six flagship real-time launches circling the Dreamwave core. Select
            any project to step inside, or enter the full 3D orbital archive.
          </p>
        </div>

        {/* Controlled Helix / Orbital Arc of Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {teaserProjects.map((project, index) => {
            const isHovered = hoveredSlug === project.slug;
            const someHovered = hoveredSlug !== null;
            const verticalHelixOffset =
              index % 3 === 1 ? 'lg:translate-y-8' : index % 3 === 2 ? 'lg:-translate-y-4' : '';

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
                className={`group text-left rounded-xl overflow-hidden border transition-all duration-300 ease-out ${verticalHelixOffset} ${
                  isHovered
                    ? 'border-[#A970FF]/60 bg-[#101218]/90 shadow-[0_0_32px_rgba(169,112,255,0.16)]'
                    : 'border-white/10 bg-[#0B0E14]/82 hover:border-white/25'
                }`}
                style={{
                  opacity: someHovered && !isHovered ? 0.55 : 1,
                  transform:
                    someHovered && !isHovered ? 'translateY(3px)' : undefined,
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
                  <span className="absolute top-3.5 left-4 font-mono-tech text-[10px] text-[#F5F5F7]/80 tabular-nums">
                    {String(index + 1).padStart(2, '0')} / {project.year}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-tech text-[11px] text-[#A1A6B3]">
                      {project.client}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[#2DD4BF]">
                      {project.awards[0]}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F5F7] group-hover:text-white transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#A1A6B3] line-clamp-2 leading-relaxed">
                    {project.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Centered Oversized CTA Pill + Quick-Filter Preview Chips */}
        <div className="mt-20 flex flex-col items-center gap-6">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTransition();
              onExploreWork('All');
            }}
            onMouseEnter={() => soundEngine.playHover()}
            data-cursor="EXPLORE"
            className="at-cta-glow group inline-flex items-center gap-3.5 px-8 sm:px-10 py-4 sm:py-5 rounded-full bg-[#A970FF] hover:bg-[#b887ff] text-[#0B0B0B] font-mono-tech text-xs sm:text-sm font-semibold tracking-[0.14em] transition-all duration-200 whitespace-nowrap"
          >
            <span>EXPLORE ALL WORK</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>

          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="Quick filter work categories"
          >
            {QUICK_FILTER_CHIPS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onExploreWork(cat);
                }}
                onMouseEnter={() => soundEngine.playHover()}
                className="at-glass px-4 py-2 rounded-full font-mono-tech text-[11px] text-[#A1A6B3] hover:text-[#F5F5F7] hover:border-[#A970FF]/50 transition-colors whitespace-nowrap"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
