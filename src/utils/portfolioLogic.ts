import type {
  CaseStudy,
  EnvironmentId,
  InquiryFormData,
  InquiryValidationErrors,
  ProjectCategory,
} from '../types';

export function getNextEnvironment(current: EnvironmentId): EnvironmentId {
  if (current === 1) return 2;
  if (current === 2) return 3;
  return 1;
}

export function cycleIndex(current: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return ((current + delta) % length + length) % length;
}

export function filterProjects(
  projects: CaseStudy[],
  category: ProjectCategory,
  searchQuery: string,
): CaseStudy[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory =
      category === 'All' || project.categories.includes(category);

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      project.title,
      project.client,
      project.year,
      project.summary,
      ...project.categories,
      ...project.awards,
      ...project.techStack,
      ...project.moodKeywords,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export interface OrbitCardTransform {
  x: number;
  y: number;
  z: number;
  rotateY: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isFront: boolean;
  normalizedDepth: number;
}

export function computeOrbitTransform(
  index: number,
  total: number,
  activeFloatIndex: number,
  radiusX: number,
  radiusZ: number,
): OrbitCardTransform {
  if (total <= 1) {
    return {
      x: 0,
      y: 0,
      z: radiusZ,
      rotateY: 0,
      scale: 1,
      opacity: 1,
      zIndex: 100,
      isFront: true,
      normalizedDepth: 1,
    };
  }

  const angleStep = (Math.PI * 2) / total;
  const rawAngle = (index - activeFloatIndex) * angleStep;

  const sinA = Math.sin(rawAngle);
  const cosA = Math.cos(rawAngle);

  const normalizedDepth = (cosA + 1) / 2; // 0 (back) -> 1 (front)
  const x = sinA * radiusX;
  const z = (cosA - 1) * radiusZ;
  const y = -sinA * 18 + (1 - normalizedDepth) * 14;
  const rotateY = -sinA * 34;
  const scale = 0.66 + normalizedDepth * 0.36;
  const opacity = Math.max(0.18, Math.pow(normalizedDepth, 1.35));
  const zIndex = Math.round(normalizedDepth * 100);
  const isFront = cosA > Math.cos(angleStep * 0.45);

  return {
    x,
    y,
    z,
    rotateY,
    scale,
    opacity,
    zIndex,
    isFront,
    normalizedDepth,
  };
}

export interface AiQueryResult {
  reply: string;
  matchedProjects: CaseStudy[];
  suggestedFilter?: ProjectCategory;
}

export function queryAiAssistant(
  rawPrompt: string,
  projects: CaseStudy[],
): AiQueryResult {
  const prompt = rawPrompt.trim().toLowerCase();

  if (!prompt) {
    return {
      reply:
        'Ask about our WebGL worlds, AI systems, physical installations, or award-winning launches — I will pull the closest matches from our studio archive.',
      matchedProjects: projects.slice(0, 2),
    };
  }

  if (prompt.includes('site of the month') || prompt.includes('sotm')) {
    const matched = projects.filter((p) =>
      p.awards.some((a) => a.toLowerCase().includes('sotm')),
    );
    return {
      reply:
        'Santioni Spirits earned Awwwards Site of the Month (Oct 2026) alongside a Developer Award — crafted with custom liquid refraction shaders and volumetric lighting.',
      matchedProjects: matched.length > 0 ? matched : projects.slice(0, 1),
      suggestedFilter: 'Brand & Entertainment',
    };
  }

  if (
    prompt.includes('installation') ||
    prompt.includes('physical') ||
    prompt.includes('gallery') ||
    prompt.includes('projection')
  ) {
    const matched = projects.filter((p) =>
      p.categories.includes('Installations'),
    );
    return {
      reply:
        'Our physical R&D brings Dreamwave out of the browser and into architecture. Dreamwave Spatial Wall turns real-time gallery visitor motion into an 8K generative particle monolith.',
      matchedProjects: matched,
      suggestedFilter: 'Installations',
    };
  }

  if (
    prompt.includes('fun') ||
    prompt.includes('playful') ||
    prompt.includes('game') ||
    prompt.includes('party') ||
    prompt.includes('music')
  ) {
    const slugs = ['spotify-wrapped-party', 'google-io', 'welcome-to-hogwarts'];
    const matched = slugs
      .map((slug) => projects.find((p) => p.slug === slug))
      .filter((p): p is CaseStudy => Boolean(p));
    return {
      reply:
        'For pure kinetic energy and play, start with Spotify Wrapped Party (multiplayer audio avatars) or Google I/O World (a persistent developer festival with spatial mini-games).',
      matchedProjects: matched,
      suggestedFilter: 'Brand & Entertainment',
    };
  }

  if (
    /\b(ai|artificial intelligence|neural|silicon|defense|hardware)\b/.test(prompt) ||
    prompt.includes('tech')
  ) {
    const matched = projects.filter((p) =>
      p.categories.includes('AI & Interactive'),
    );
    return {
      reply:
        'We build real-time WebGL narratives for frontier AI and hardware leaders. Explore Cyera AI Guardian, Anduril Industries, and MSI AI PC to see how we turn complex telemetry into tactile 3D interfaces.',
      matchedProjects: matched.slice(0, 3),
      suggestedFilter: 'AI & Interactive',
    };
  }

  if (/\b(ar|vr|xr|webxr|augmented|virtual reality)\b/.test(prompt)) {
    const matched = projects.filter((p) => p.categories.includes('AR / VR'));
    return {
      reply:
        'Google I/O World pairs a multiplayer WebGL festival campus with seamless WebXR companion portals bridging desktop and mobile AR.',
      matchedProjects: matched,
      suggestedFilter: 'AR / VR',
    };
  }

  if (prompt.includes('award') || prompt.includes('sotd') || prompt.includes('fwa')) {
    const matched = projects.filter((p) => p.awards.length > 0).slice(0, 3);
    return {
      reply:
        'Our studio archive spans Awwwards Site of the Month, multiple SOTD & Developer Awards, and FWA honors. Here are three signature honorees:',
      matchedProjects: matched,
    };
  }

  // General token-scoring fallback across all project fields
  const tokens = prompt
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 2 && !['me', 'the', 'show', 'have', 'you', 'done', 'any', 'projects', 'project', 'for', 'with', 'about', 'can'].includes(token));

  const scored = projects
    .map((project) => {
      const searchable = [
        project.title,
        project.client,
        project.year,
        project.summary,
        project.challenge,
        project.solution,
        ...project.categories,
        ...project.awards,
        ...project.techStack,
        ...project.moodKeywords,
      ]
        .join(' ')
        .toLowerCase();

      let score = 0;
      for (const token of tokens) {
        if (project.title.toLowerCase().includes(token)) score += 6;
        if (project.client.toLowerCase().includes(token)) score += 6;
        if (project.moodKeywords.some((k) => k.includes(token))) score += 4;
        if (searchable.includes(token)) score += 2;
      }
      return { project, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    const top = scored.slice(0, 3).map((s) => s.project);
    const names = top.map((p) => p.title).join(', ');
    return {
      reply: `From our studio archive, ${names} align closest with "${rawPrompt.trim()}". Select any card below to inspect the full case study.`,
      matchedProjects: top,
    };
  }

  return {
    reply: `We did not find an exact tag match for "${rawPrompt.trim()}", so here are three flagship Dreamwave experiences spanning AI visualization, luxury refraction, and multiplayer WebGL.`,
    matchedProjects: projects.slice(0, 3),
    suggestedFilter: 'All',
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateInquiryForm(
  data: InquiryFormData,
): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!data.email.trim() || !EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Please provide a valid work email address.';
  }

  if (!data.scopes || data.scopes.length === 0) {
    errors.scopes = 'Select at least one project scope so we can route your brief.';
  }

  if (!data.brief.trim() || data.brief.trim().length < 15) {
    errors.brief = 'Share a brief overview of your goals (at least 15 characters).';
  }

  return errors;
}

export function formatProjectCount(count: number): string {
  return String(count).padStart(2, '0');
}
