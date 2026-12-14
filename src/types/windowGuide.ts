export type Language = 'en' | 'sv';

export type Currency = 'SEK' | 'USD' | 'EUR';

export type Difficulty = 'easy' | 'medium' | 'pro';

export type Impact = 'high' | 'medium' | 'low';

export type PhaseId = 1 | 2 | 3;

export type CategoryId =
  | 'diagnostics'
  | 'sealing'
  | 'glazing'
  | 'coverings'
  | 'frames'
  | 'surroundings'
  | 'outdoor'
  | 'habits';

export type SymptomId =
  | 'all'
  | 'drafts'
  | 'cold-glass'
  | 'renter'
  | 'old-wood'
  | 'zero-cost'
  | 'condensation'
  | 'summer-heat';

export type DiagramType =
  | 'diagnostic-smoke'
  | 'epdm-tape'
  | 'v-strip'
  | 'caulk-foam'
  | 'shrink-film'
  | 'secondary-acrylic'
  | 'curtain-pelmet'
  | 'hinge-adjust'
  | 'radiator-foil'
  | 'exterior-storm';

export interface BilingualText {
  en: string;
  sv: string;
}

export interface ResourceLink {
  title: string;
  source: string;
  kind: 'video' | 'diagram' | 'guide';
  url: string;
  durationOrFormat: string;
  description: string;
}

export interface WindowMethod {
  id: string;
  number: number;
  category: CategoryId;
  title: BilingualText;
  summary: BilingualText;
  costMinSek: number;
  costMaxSek: number;
  costUnit: BilingualText;
  difficulty: Difficulty;
  impact: Impact;
  phase: PhaseId;
  timeEstimate: BilingualText;
  renterFriendly: boolean;
  symptoms: Exclude<SymptomId, 'all'>[];
  tools: string[];
  materials: string[];
  steps: string[];
  proTip: string;
  safetyNote?: string;
  diagramType: DiagramType;
  diagramCaption: string;
  resources: ResourceLink[];
}

export interface CategoryMeta {
  id: CategoryId;
  number: string;
  title: BilingualText;
  subtitle: BilingualText;
  coreRule: BilingualText;
}

export interface DiagnosticOption {
  id: SymptomId;
  label: BilingualText;
  description: BilingualText;
  recommendedFirst: string;
}

export interface PhaseInfo {
  phase: PhaseId;
  label: BilingualText;
  timeframe: BilingualText;
  budgetSek: string;
  summary: BilingualText;
  why: BilingualText;
  includedIds: string[];
}

export interface FilterState {
  category: CategoryId | 'all';
  symptom: SymptomId;
  difficulty: Difficulty | 'all';
  renterOnly: boolean;
  maxCostSek: number | null;
  searchQuery: string;
}
