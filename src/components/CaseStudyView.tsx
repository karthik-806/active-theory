import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CASE_STUDIES } from '../data/projects';
import type { CaseStudy } from '../types';
import { cycleIndex } from '../utils/portfolioLogic';
import { soundEngine } from '../utils/soundEngine';
import { ProjectVisualCanvas } from './ProjectVisualCanvas';

interface CaseStudyViewProps {
  project: CaseStudy;
  onBackToWork: () => void;
  onSelectProject: (slug: string) => void;
  reducedMotion: boolean;
}

export function CaseStudyView({
  project,
  onBackToWork,
  onSelectProject,
  reducedMotion,
}: CaseStudyViewProps) {
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewVariant, setPreviewVariant] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setGalleryIdx(0);
    setPreviewOpen(false);
    setPreviewVariant(0);
  }, [project.slug]);

  const currentIdx = CASE_STUDIES.findIndex((p) => p.slug === project.slug);
  const nextProject =
    CASE_STUDIES[cycleIndex(currentIdx, 1, CASE_STUDIES.length)] ??
    CASE_STUDIES[0];

  const activeFrame = project.gallery[galleryIdx] ?? project.gallery[0];

  return (
    <main className="relative z-10 min-h-screen pt-24 pb-32 px-4 sm:px-8 animate-wipe-in">
      <div className="max-w-[1260px] mx-auto">
        {/* Top Case Study Navigation Strip */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToWork();
            }}
            className="at-glass inline-flex items-center gap-2 h-10 px-4 rounded-full font-mono-tech text-[11px] text-[#F5F5F7] hover:border-[#A970FF]/60 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Work</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTransition();
              onSelectProject(nextProject.slug);
            }}
            className="at-glass inline-flex items-center gap-2 h-10 px-4 rounded-full font-mono-tech text-[11px] text-[#F5F5F7] hover:border-[#A970FF]/60 transition-colors whitespace-nowrap"
          >
            <span className="hidden sm:inline">Next: {nextProject.title}</span>
            <span className="sm:hidden">Next Project</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Hero Interactive Visual Header */}
        <section className="rounded-2xl overflow-hidden border border-white/12 bg-[#090B10]/90">
          <div className="relative aspect-[16/9] max-h-[540px] w-full overflow-hidden bg-[#05070C]">
            <ProjectVisualCanvas
              slug={project.slug}
              palette={project.palette}
              variant={0}
              active
              reducedMotion={reducedMotion}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/35 to-transparent pointer-events-none" />

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11px] text-[#2DD4BF] mb-3">
                  <span>{project.client}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#A1A6B3]">
                    {project.categories.join(' / ')}
                  </span>
                </div>
                <h1
                  className="font-display font-semibold text-[#F5F5F7] leading-[0.98]"
                  style={{ fontSize: 'clamp(2.25rem, 5.2vw, 4.5rem)' }}
                >
                  {project.title}
                </h1>
                <p className="mt-4 text-[15px] sm:text-[17px] text-[#D1D5DB] max-w-2xl leading-relaxed">
                  {project.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTransition();
                  setPreviewOpen(true);
                }}
                data-cursor="LAUNCH"
                className="at-cta-glow inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#A970FF] hover:bg-[#b887ff] text-[#0B0B0B] font-mono-tech text-xs font-semibold transition-all whitespace-nowrap shrink-0 self-start lg:self-end"
              >
                <span>Launch Experience</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Metadata Strip: Tech Stack & Awards */}
          <div className="px-6 sm:px-10 py-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="font-mono-tech text-[11px] text-[#6B7280] mb-2.5">
                Services &amp; Architecture
              </h2>
              <p className="font-mono-tech text-xs text-[#F5F5F7] leading-relaxed">
                {project.techStack.join('  ·  ')}
              </p>
            </div>
            <div>
              <h2 className="font-mono-tech text-[11px] text-[#6B7280] mb-2.5">
                Recognition
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                {project.awards.map((award) => (
                  <span
                    key={award}
                    className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[#E5C17B]"
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{award}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Metrics Strip */}
        <section
          aria-label="Project impact metrics"
          className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6"
        >
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="at-glass rounded-xl p-6 flex flex-col justify-between"
            >
              <span className="font-mono-tech text-[11px] text-[#A1A6B3]">
                {metric.label}
              </span>
              <div className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#F5F5F7] tabular-nums">
                {metric.value}
              </div>
              <p className="mt-2 text-xs text-[#A1A6B3]">{metric.context}</p>
            </div>
          ))}
        </section>

        {/* Editorial Challenge / Solution Narrative */}
        <section
          aria-label="Project narrative"
          className="mt-10 at-glass rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12"
        >
          <div>
            <span className="font-mono-tech text-[11px] text-[#2DD4BF] block mb-3">
              01. The Challenge
            </span>
            <p className="text-[15px] sm:text-[16px] text-[#D1D5DB] leading-relaxed">
              {project.challenge}
            </p>
          </div>
          <div>
            <span className="font-mono-tech text-[11px] text-[#A970FF] block mb-3">
              02. Dreamwave Solution
            </span>
            <p className="text-[15px] sm:text-[16px] text-[#D1D5DB] leading-relaxed">
              {project.solution}
            </p>
          </div>
        </section>

        {/* Interactive Media Gallery Carousel */}
        <section aria-label="Interactive media gallery" className="mt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <span className="font-mono-tech text-[11px] text-[#E5C17B] block mb-1.5">
                Interactive Reel Stills
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F5F7]">
                {activeFrame.title}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setGalleryIdx((prev) =>
                    cycleIndex(prev, -1, project.gallery.length),
                  );
                }}
                aria-label="Previous gallery frame"
                className="at-glass w-10 h-10 rounded-full flex items-center justify-center text-[#F5F5F7] hover:border-[#A970FF]/60"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono-tech text-xs text-[#A1A6B3] tabular-nums px-2">
                0{galleryIdx + 1} / 0{project.gallery.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setGalleryIdx((prev) =>
                    cycleIndex(prev, 1, project.gallery.length),
                  );
                }}
                aria-label="Next gallery frame"
                className="at-glass w-10 h-10 rounded-full flex items-center justify-center text-[#F5F5F7] hover:border-[#A970FF]/60"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/12 bg-[#080A10]">
            <div className="aspect-[16/9] max-h-[480px] w-full bg-[#05070C]">
              <ProjectVisualCanvas
                slug={project.slug}
                palette={project.palette}
                variant={activeFrame.variant}
                active
                reducedMotion={reducedMotion}
              />
            </div>
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
              <p className="text-sm text-[#A1A6B3]">{activeFrame.caption}</p>
              <div className="flex items-center gap-2 shrink-0">
                {project.gallery.map((frame, i) => (
                  <button
                    key={frame.title}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setGalleryIdx(i);
                    }}
                    aria-pressed={i === galleryIdx}
                    className={`px-3 py-1.5 rounded-full font-mono-tech text-[10px] transition-colors whitespace-nowrap ${
                      i === galleryIdx
                        ? 'bg-[#A970FF] text-[#0B0B0B] font-semibold'
                        : 'bg-white/5 text-[#A1A6B3] hover:text-[#F5F5F7]'
                    }`}
                  >
                    0{i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Next Project Banner */}
        <section className="mt-12 at-glass rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span className="font-mono-tech text-[11px] text-[#A1A6B3]">
              Continue Exploring
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#F5F5F7]">
              {nextProject.title}
            </h2>
            <p className="mt-1 text-sm text-[#A1A6B3]">
              {nextProject.client} · {nextProject.year}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToWork();
              }}
              className="h-11 px-5 rounded-full border border-white/15 hover:border-white/35 font-mono-tech text-xs text-[#F5F5F7] transition-colors whitespace-nowrap"
            >
              All Work
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTransition();
                onSelectProject(nextProject.slug);
              }}
              className="at-cta-glow inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#A970FF] hover:bg-[#b887ff] text-[#0B0B0B] font-mono-tech text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Next Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>

      {/* Simulated Live Interactive Experience Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Live interactive preview for ${project.title}`}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8 bg-black/82"
        >
          <div className="w-full max-w-5xl rounded-2xl overflow-hidden border border-white/15 bg-[#090C12] shadow-2xl">
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <SlidersHorizontal
                  className="w-4 h-4 text-[#2DD4BF] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono-tech text-xs text-[#F5F5F7] truncate">
                  {project.liveUrlLabel} — Interactive Sandbox
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPreviewOpen(false);
                }}
                aria-label="Close live preview"
                className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-[#F5F5F7]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/9] max-h-[66vh] w-full bg-[#05070C]">
              <ProjectVisualCanvas
                slug={project.slug}
                palette={project.palette}
                variant={previewVariant}
                active
                reducedMotion={reducedMotion}
              />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
                <div className="at-glass px-4 py-2 rounded-full font-mono-tech text-[11px] text-[#F5F5F7]">
                  {project.title} · Scene 0{previewVariant + 1}
                </div>
                <div className="flex items-center gap-2">
                  {([0, 1, 2] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setPreviewVariant(v);
                      }}
                      className={`h-9 px-3.5 rounded-full font-mono-tech text-[11px] transition-colors ${
                        previewVariant === v
                          ? 'bg-[#A970FF] text-[#0B0B0B] font-semibold'
                          : 'at-glass text-[#A1A6B3] hover:text-[#F5F5F7]'
                      }`}
                    >
                      Stage 0{v + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
