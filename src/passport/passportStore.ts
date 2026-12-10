export interface PassportExperimentLog {
  id: string;
  labName: string;
  summary: string;
  timestamp: string;
}

export interface PassportQuizLog {
  id: string;
  title: string;
  score: number;
  total: number;
  timestamp: string;
}

export interface DiscoveryBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  requirement: string;
}

export interface SciencePassportState {
  completedTopicSlugs: string[];
  exploredModelIds: string[];
  exploredScales: string[];
  experiments: PassportExperimentLog[];
  quizzes: PassportQuizLog[];
  dailyChallengesSolvedDates: string[];
  streaksEnabled: boolean;
  currentStreakDays: number;
  lastActiveDate: string | null;
}

const PASSPORT_KEY = 'scienceverse.passport.v1';

const DEFAULT_PASSPORT: SciencePassportState = {
  completedTopicSlugs: [],
  exploredModelIds: [],
  exploredScales: [],
  experiments: [],
  quizzes: [],
  dailyChallengesSolvedDates: [],
  streaksEnabled: false,
  currentStreakDays: 0,
  lastActiveDate: null,
};

export function readPassport(): SciencePassportState {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_PASSPORT };
    const raw = localStorage.getItem(PASSPORT_KEY);
    if (!raw) return { ...DEFAULT_PASSPORT };
    const parsed = JSON.parse(raw) as Partial<SciencePassportState>;
    return {
      ...DEFAULT_PASSPORT,
      ...parsed,
      completedTopicSlugs: Array.isArray(parsed.completedTopicSlugs) ? parsed.completedTopicSlugs : [],
      exploredModelIds: Array.isArray(parsed.exploredModelIds) ? parsed.exploredModelIds : [],
      exploredScales: Array.isArray(parsed.exploredScales) ? parsed.exploredScales : [],
      experiments: Array.isArray(parsed.experiments) ? parsed.experiments : [],
      quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes : [],
      dailyChallengesSolvedDates: Array.isArray(parsed.dailyChallengesSolvedDates)
        ? parsed.dailyChallengesSolvedDates
        : [],
    };
  } catch {
    return { ...DEFAULT_PASSPORT };
  }
}

export function writePassport(next: SciencePassportState): SciencePassportState {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PASSPORT_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
  return next;
}

function touchActivity(state: SciencePassportState, todayIso: string): SciencePassportState {
  if (!state.streaksEnabled) {
    return { ...state, lastActiveDate: todayIso };
  }
  if (state.lastActiveDate === todayIso) {
    return state;
  }
  if (!state.lastActiveDate) {
    return { ...state, currentStreakDays: 1, lastActiveDate: todayIso };
  }
  const prevMs = Date.parse(state.lastActiveDate);
  const currMs = Date.parse(todayIso);
  const diffDays = Math.round((currMs - prevMs) / 86_400_000);
  const nextStreak = diffDays === 1 ? state.currentStreakDays + 1 : 1;
  return {
    ...state,
    currentStreakDays: nextStreak,
    lastActiveDate: todayIso,
  };
}

export function recordModelExplored(modelId: string, todayIso = new Date().toISOString().slice(0, 10)): SciencePassportState {
  const cur = touchActivity(readPassport(), todayIso);
  if (cur.exploredModelIds.includes(modelId)) {
    return writePassport(cur);
  }
  return writePassport({
    ...cur,
    exploredModelIds: [...cur.exploredModelIds, modelId],
  });
}

export function recordScaleExplored(scaleId: string, todayIso = new Date().toISOString().slice(0, 10)): SciencePassportState {
  const cur = touchActivity(readPassport(), todayIso);
  if (cur.exploredScales.includes(scaleId)) {
    return writePassport(cur);
  }
  return writePassport({
    ...cur,
    exploredScales: [...cur.exploredScales, scaleId],
  });
}

export function recordExperimentRun(
  labName: string,
  summary: string,
  todayIso = new Date().toISOString().slice(0, 10),
): SciencePassportState {
  const cur = touchActivity(readPassport(), todayIso);
  const entry: PassportExperimentLog = {
    id: `exp-${Date.now()}`,
    labName,
    summary,
    timestamp: new Date().toISOString(),
  };
  return writePassport({
    ...cur,
    experiments: [entry, ...cur.experiments].slice(0, 30),
  });
}

export function recordTopicCompleted(slug: string, todayIso = new Date().toISOString().slice(0, 10)): SciencePassportState {
  const cur = touchActivity(readPassport(), todayIso);
  if (cur.completedTopicSlugs.includes(slug)) {
    return writePassport(cur);
  }
  return writePassport({
    ...cur,
    completedTopicSlugs: [...cur.completedTopicSlugs, slug],
  });
}

export function recordPassportQuiz(
  title: string,
  score: number,
  total: number,
  todayIso = new Date().toISOString().slice(0, 10),
): SciencePassportState {
  const cur = touchActivity(readPassport(), todayIso);
  const entry: PassportQuizLog = {
    id: `quiz-${Date.now()}`,
    title,
    score,
    total,
    timestamp: new Date().toISOString(),
  };
  return writePassport({
    ...cur,
    quizzes: [entry, ...cur.quizzes].slice(0, 25),
  });
}

export function recordDailyChallengeSolved(todayIso = new Date().toISOString().slice(0, 10)): SciencePassportState {
  const cur = touchActivity(readPassport(), todayIso);
  if (cur.dailyChallengesSolvedDates.includes(todayIso)) {
    return writePassport(cur);
  }
  return writePassport({
    ...cur,
    dailyChallengesSolvedDates: [todayIso, ...cur.dailyChallengesSolvedDates].slice(0, 60),
  });
}

export function toggleStreaksPreference(enabled: boolean): SciencePassportState {
  const cur = readPassport();
  return writePassport({
    ...cur,
    streaksEnabled: enabled,
  });
}

export function computeEarnedBadges(state: SciencePassportState): DiscoveryBadge[] {
  return [
    {
      id: 'badge-first-model',
      title: '3D Artifact Inspector',
      description: 'Inspected your first interactive 3D scientific exhibit in Explore Mode.',
      unlocked: state.exploredModelIds.length >= 1,
      requirement: 'Explore 1 interactive 3D model',
    },
    {
      id: 'badge-museum-curator',
      title: 'Museum Curator',
      description: 'Explored 5 or more interactive 3D models across disciplines.',
      unlocked: state.exploredModelIds.length >= 5,
      requirement: 'Explore 5 interactive 3D models',
    },
    {
      id: 'badge-scale-navigator',
      title: 'Multi-Scale Thinker',
      description: 'Traveled across 4 or more scientific length scales in Inside the Science.',
      unlocked: state.exploredScales.length >= 4,
      requirement: 'Visit 4 scale levels',
    },
    {
      id: 'badge-bench-scientist',
      title: 'Bench Scientist',
      description: 'Recorded simulated experimental observations from the Virtual Experiment Studio.',
      unlocked: state.experiments.length >= 1,
      requirement: 'Log 1 simulated lab run',
    },
    {
      id: 'badge-daily-discoverer',
      title: 'Daily Discoverer',
      description: 'Solved a Daily Discovery scientific challenge accurately.',
      unlocked: state.dailyChallengesSolvedDates.length >= 1,
      requirement: 'Solve 1 Daily Challenge',
    },
    {
      id: 'badge-scholar',
      title: 'Knowledge Navigator',
      description: 'Completed topics or quizzes saved to your Science Passport.',
      unlocked: state.completedTopicSlugs.length >= 1 || state.quizzes.length >= 1,
      requirement: 'Complete 1 topic or quiz',
    },
  ];
}

export interface DailyDiscoveryItem {
  id: string;
  title: string;
  subject: 'biology' | 'chemistry' | 'physics';
  fact: string;
  exploreRoute: string;
  challengeQuestion: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const DAILY_DISCOVERIES: DailyDiscoveryItem[] = [
  {
    id: 'disc-enzyme-lock',
    title: 'Induced Fit in Enzyme Catalysis',
    subject: 'biology',
    fact: 'Enzymes lower the activation energy (Eₐ) barrier without altering the overall thermodynamic ΔG of a biochemical reaction.',
    exploreRoute: '/explorer-3d?model=bio-enzyme-3d',
    challengeQuestion: 'How does an enzyme speed up a biochemical reaction inside a cell?',
    options: [
      'By increasing the temperature of the cytosol',
      'By lowering the activation energy of the transition state',
      'By turning an endergonic reaction permanently exergonic',
      'By being consumed stoichiometrically in the products',
    ],
    correctIndex: 1,
    explanation: 'An enzyme stabilizes the transition state, lowering activation energy while remaining unconsumed.',
  },
  {
    id: 'disc-aromatic-benzene',
    title: 'Delocalized π Electrons in Benzene',
    subject: 'chemistry',
    fact: 'All six C–C bonds in planar C₆H₆ have equal length (~139 pm)—intermediate between single and double bonds—due to resonance.',
    exploreRoute: '/explorer-3d?model=mol-benzene',
    challengeQuestion: 'Why do all six carbon–carbon bonds in benzene measure the exact same length?',
    options: [
      'Because benzene has alternating rigid single and double bonds',
      'Because sp² carbons share 6 delocalized π electrons evenly around the ring',
      'Because hydrogen atoms pull carbons inward unevenly',
      'Because benzene adopts a tetrahedral puckered conformation',
    ],
    correctIndex: 1,
    explanation: 'Six p-orbitals overlap continuously above and below the ring, creating equal bond order 1.5 everywhere.',
  },
  {
    id: 'disc-em-orthogonal',
    title: 'Perpendicular E & B Fields in Light',
    subject: 'physics',
    fact: 'In vacuum, an electromagnetic wave propagates with oscillating electric (E) and magnetic (B) fields mutually perpendicular to wave velocity (c ≈ 3.0 × 10⁸ m/s).',
    exploreRoute: '/explorer-3d?model=phys-em-wave-3d',
    challengeQuestion: 'What is the spatial angle between the electric field E, magnetic field B, and propagation direction in a vacuum EM wave?',
    options: [
      '0° (all parallel)',
      '45° between E and B',
      '90° (all three mutually orthogonal)',
      '180° (opposite phases)',
    ],
    correctIndex: 2,
    explanation: 'Transverse electromagnetic waves satisfy E ⟂ B ⟂ direction of propagation.',
  },
  {
    id: 'disc-atp-synthase',
    title: 'Proton-Motive Rotational ATP Synthesis',
    subject: 'biology',
    fact: 'ATP synthase harnesses an electrochemical H⁺ gradient across the inner mitochondrial membrane to synthesize roughly 26–28 ATP per glucose in oxidative phosphorylation.',
    exploreRoute: '/simulations/pathways',
    challengeQuestion: 'Which gradient directly turns the F₀ rotor of mitochondrial ATP synthase?',
    options: [
      'Glucose diffusion from nucleus to cytosol',
      'Electrochemical proton (H⁺) gradient across the inner membrane',
      'Sodium-potassium exchange across the plasma membrane',
      'Nitrogen gas diffusion into cristae',
    ],
    correctIndex: 1,
    explanation: 'Chemiosmotic H⁺ flow back into the mitochondrial matrix drives conformational ATP synthesis at F₁.',
  },
];

export function getDailyDiscoveryForDate(dateIso = new Date().toISOString().slice(0, 10)): DailyDiscoveryItem {
  let hash = 0;
  for (let i = 0; i < dateIso.length; i++) {
    hash = (hash * 31 + dateIso.charCodeAt(i)) >>> 0;
  }
  return DAILY_DISCOVERIES[hash % DAILY_DISCOVERIES.length];
}
