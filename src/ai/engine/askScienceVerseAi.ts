import type { ChatMessage } from '../types.ts';
import { detectQuestionLanguage } from './languageDetector.ts';
import { retrieveScienceKnowledge } from './knowledgeRetriever.ts';
import { composeScienceResponse, type ComposedAiResponse } from './responseComposer.ts';
import { classifyScienceScope } from './scienceScopeGuard.ts';
import { runSolverBridge } from './solverBridge.ts';

export interface AskScienceVerseOptions {
  prompt: string;
  history?: ChatMessage[];
  voiceHintLang?: string;
}

/**
 * Selects only recent prior user prompts that belong to the active subject thread,
 * stopping immediately at subject switches or prior self-contained topic anchors
 * so stale biology/chemistry/physics terms never leak across unrelated turns.
 */
function selectContextualUserPrompts(
  currentPrompt: string,
  history: ChatMessage[],
  activeSubject: ReturnType<typeof classifyScienceScope>['subject'],
): string[] {
  if (history.length === 0) return [];

  // Avoid duplicating the current turn if caller already appended it to history
  let endIdx = history.length - 1;
  if (
    endIdx >= 0 &&
    history[endIdx].role === 'user' &&
    history[endIdx].content.trim() === currentPrompt.trim()
  ) {
    endIdx -= 1;
  }

  const collected: string[] = [];
  for (let i = endIdx; i >= 0 && collected.length < 2; i--) {
    const msg = history[i];
    if (msg.role !== 'user') continue;

    // Look ahead to the paired assistant turn (if present) for resolved subject/scope metadata
    const pairedAssistant =
      i + 1 <= endIdx && history[i + 1]?.role === 'assistant' ? history[i + 1] : undefined;

    if (
      pairedAssistant &&
      (pairedAssistant.scopeKind === 'out-of-scope' || pairedAssistant.scopeKind === 'pure-math-redirect')
    ) {
      continue;
    }

    const standaloneScope = classifyScienceScope(msg.content, []);
    if (
      standaloneScope.kind === 'out-of-scope' ||
      standaloneScope.kind === 'pure-math-redirect' ||
      standaloneScope.unsupportedCapability
    ) {
      continue;
    }

    const turnSubject =
      pairedAssistant?.subjectScope && pairedAssistant.subjectScope !== 'interdisciplinary'
        ? pairedAssistant.subjectScope
        : standaloneScope.subject;

    // Stop cleanly at explicit subject change boundary
    if (
      activeSubject !== 'interdisciplinary' &&
      turnSubject !== 'interdisciplinary' &&
      turnSubject !== activeSubject
    ) {
      break;
    }

    collected.unshift(msg.content);

    // Stop once we have captured the self-contained anchor turn of the active topic
    const isSelfContainedAnchor =
      standaloneScope.subject !== 'interdisciplinary' &&
      !standaloneScope.usedConversationContext &&
      msg.content.trim().split(/\s+/).length >= 3;
    if (isSelfContainedAnchor) {
      break;
    }
  }

  return collected;
}

/**
 * Main Phase 2 deterministic orchestration entrypoint:
 * Language detection -> Scope guard -> Solver bridge + Local retrieval -> Provenance-tagged reply.
 * Zero paid external APIs; safe offline operation.
 */
export function askScienceVerseAi({
  prompt,
  history = [],
  voiceHintLang,
}: AskScienceVerseOptions): ComposedAiResponse {
  const language = detectQuestionLanguage(prompt, { voiceHintLang });
  const scope = classifyScienceScope(prompt, history);

  if (
    scope.kind === 'out-of-scope' ||
    scope.kind === 'pure-math-redirect' ||
    scope.kind === 'ambiguous' ||
    scope.unsupportedCapability
  ) {
    return composeScienceResponse({
      language,
      scope,
      solver: { status: 'none' },
      retrieved: [],
    });
  }

  const solver = runSolverBridge(prompt);
  const effectiveSubject = solver.status !== 'none' ? solver.subject : scope.subject;

  // Include strictly same-subject prior prompts when answering contextual follow-ups ("What about the formula?")
  let retrievalQuery = prompt;
  if (scope.usedConversationContext && history.length > 0) {
    const prevUserPrompts = selectContextualUserPrompts(prompt, history, effectiveSubject);
    if (prevUserPrompts.length > 0) {
      retrievalQuery = `${prompt} ${prevUserPrompts.join(' ')}`;
    }
  }

  const retrieved = retrieveScienceKnowledge(retrievalQuery, effectiveSubject, 4);

  return composeScienceResponse({
    language,
    scope,
    solver,
    retrieved,
  });
}
