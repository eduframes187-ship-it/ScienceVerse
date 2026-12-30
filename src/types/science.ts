export type SubjectId = 'biology' | 'chemistry' | 'physics';

export type DifficultyLevel = 'Foundational' | 'Higher Secondary' | 'University';

export interface CategoryInfo {
  id: string;
  subject: SubjectId;
  name: string;
  description: string;
  highlights: string[];
}

export interface KeyDefinition {
  term: string;
  definition: string;
}

export interface EquationEntry {
  label: string;
  formula: string;
  formulaTex?: string;
  units: string;
  note?: string;
}

export interface TopicWorkedExample {
  title: string;
  problem: string;
  steps: string[];
  answer: string;
}

export interface TopicMisconception {
  myth: string;
  reality: string;
}

export interface TopicRelatedResource {
  title: string;
  route: string;
  kind: 'Calculator' | 'Simulation' | '3D Model' | 'Lab' | 'Pathway' | 'Reference';
}

export type TopicDiagramId =
  | 'eukaryotic-cell'
  | 'dna-central-dogma'
  | 'cellular-respiration-flow'
  | 'photosynthesis-calvin'
  | 'atomic-orbitals'
  | 'acid-base-ph-scale'
  | 'free-body-forces'
  | 'wave-refraction';

export interface TopicMiniQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TopicSummary {
  id: string;
  slug: string;
  subject: SubjectId;
  categoryId: string;
  categoryName: string;
  title: string;
  summary: string;
  difficulty: DifficultyLevel;
  readingMinutes: number;
  popular?: boolean;
}

export interface TopicItem extends TopicSummary {
  prerequisites?: string[];
  explanation: string[];
  learningObjectives: string[];
  keyDefinitions: KeyDefinition[];
  equations: EquationEntry[];
  workedExamples?: TopicWorkedExample[];
  realWorldApplications?: string[];
  commonMisconceptions?: TopicMisconception[];
  keyTakeaways: string[];
  diagramId?: TopicDiagramId;
  diagramCaption?: string;
  checkQuiz?: TopicMiniQuestion[];
  modelNote?: string;
  relatedSlugs: string[];
  relatedResources?: TopicRelatedResource[];
  popular?: boolean;
}

export interface CalculatorPreview {
  id: string;
  name: string;
  subject: SubjectId;
  formula: string;
  units: string;
  description: string;
  targetVersion: string;
}

export interface ToolModule {
  id: string;
  name: string;
  subject: SubjectId | 'interdisciplinary';
  kind: string;
  description: string;
  route: string;
  status:
    | 'Live in V2.0'
    | 'Interactive Preview'
    | 'Foundation Ready'
    | 'Planned V2.0'
    | 'Planned V3.0'
    | 'Planned V4.0'
    | 'Planned V5.0'
    | 'Planned V6.0';
  highlights: string[];
}

export interface StudyResource {
  id: string;
  title: string;
  subject: SubjectId;
  kind: 'Notes' | 'Formula Sheet' | 'Cheat Sheet' | 'Summary' | 'Exam Guide';
  summary: string;
  route: string;
  addedLabel: string;
  readTime: string;
}

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  subject: SubjectId | 'interdisciplinary';
  kind: 'Topic' | 'Category' | 'Tool' | 'Resource' | '3D Model' | 'Pathway' | 'Experiment';
  route: string;
  keywords: string;
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  tagline: string;
  description: string;
  route: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  accentBadge: string;
  gradientFrom: string;
  gradientTo: string;
  topicCountLabel: string;
  toolsCountLabel: string;
}
