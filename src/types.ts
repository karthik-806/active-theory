export type ViewRoute = 'home' | 'work' | 'case-study' | 'contact';

export type EnvironmentId = 1 | 2 | 3;

export type WorkViewMode = 'orbit' | 'grid';

export type ProjectCategory =
  | 'All'
  | 'WebGL & 3D'
  | 'AI & Interactive'
  | 'Brand & Entertainment'
  | 'Installations'
  | 'AR / VR';

export interface EnvironmentPreset {
  id: EnvironmentId;
  code: string;
  name: string;
  subtitle: string;
  bgHex: string;
  fogHex: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  wireframe: boolean;
  latticeMode: boolean;
}

export interface CaseStudyMetric {
  label: string;
  value: string;
  context: string;
}

export interface GalleryFrame {
  title: string;
  caption: string;
  variant: 0 | 1 | 2;
}

export interface CaseStudy {
  slug: string;
  title: string;
  client: string;
  year: string;
  categories: Exclude<ProjectCategory, 'All'>[];
  awards: string[];
  summary: string;
  challenge: string;
  solution: string;
  techStack: string[];
  metrics: CaseStudyMetric[];
  gallery: GalleryFrame[];
  palette: [string, string, string];
  liveUrlLabel: string;
  moodKeywords: string[];
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  recommendedSlugs?: string[];
  suggestedFilter?: ProjectCategory;
  timestamp: string;
}

export interface StudioLocation {
  id: 'la' | 'ams';
  label: string;
  city: string;
  address: string;
  phone?: string;
  timezone: string;
  coordinates: string;
  statusNote: string;
}

export interface InquiryFormData {
  name: string;
  email: string;
  company: string;
  scopes: string[];
  budget: string;
  brief: string;
}

export interface InquiryValidationErrors {
  name?: string;
  email?: string;
  scopes?: string;
  brief?: string;
}
