import { invokeStructuredAI } from './llmClient.js';
import { AnswerAnalysisSchema } from './schemas.js';

export async function analyzeClientAnswer({
  projectName,
  projectCategory,
  originalClientRequest,
  requirement,
  question,
  clientAnswer,
  allRequirements,
  previousHistory,
  maxFollowUpRounds,
}) {
  const systemPrompt = `You are BriefReady's answer validation and contradiction detection analyst.
Analyze a client's answer to a clarification question carefully.

Rules:
1. Determine if the answer is:
   - "complete": gives concrete, actionable engineering details with no ambiguity left for this question.
   - "partially_clarified": gives partial direction (e.g., "Next week" instead of an exact date) and needs a focused follow-up.
   - "ambiguous": still uses vague wording (e.g., "Any popular gateway", "Just make it nice").
   - "incomplete": does not actually answer the core question.
   - "contradictory": conflicts with the original client request or previously confirmed requirements (e.g., original says "guest checkout", new answer says "every user must register before checkout").
2. NEVER silently resolve a contradiction in favor of one statement. Flag it explicitly in "contradictions" and provide a resolutionQuestion.
3. Only set "updatedRequirementStatus" to "confirmed" if classification is "complete" AND there are no unresolved contradictions for this requirement. Otherwise keep it "unclear" (or "missing" if still absent).
4. If classification is NOT "complete" and roundNumber < maxFollowUpRounds, set followUpQuestion.needed = true with a sharper follow-up question.

Return JSON matching:
{
  "classification": "complete | incomplete | ambiguous | contradictory | partially_clarified",
  "reasoning": "Clear explanation of what was resolved and what remains unclear or conflicting",
  "updatedRequirementStatus": "confirmed | unclear | missing",
  "clarifiedRequirementText": "Updated factual requirement text incorporating the client's answer (only if helpful/confirmed)",
  "contradictions": [
    {
      "originalStatement": "Prior statement from request or history",
      "newResponse": "Conflicting statement from this client answer",
      "explanation": "Why these two conflict",
      "resolutionQuestion": "Direct question asking the client which behavior they want"
    }
  ],
  "newlyIntroducedRequirements": [
    {
      "title": "New requirement title if the client introduced one",
      "description": "Factual description",
      "category": "functional | non_functional | feature | constraint | design | technical | user_role | deadline",
      "priority": "critical | high | medium | low",
      "evidenceQuote": "Exact quote from clientAnswer"
    }
  ],
  "additionalMissingDecisions": ["Any new missing detail surfaced by this answer"],
  "followUpQuestion": {
    "needed": true,
    "questionText": "Focused follow-up question if needed, else empty string",
    "priority": "critical | high | medium | low",
    "reason": "Why follow-up is required"
  }
}`;

  const currentRound = question.roundNumber || 1;
  const canFollowUp = currentRound < maxFollowUpRounds;

  const userPrompt = `Project: ${projectName} (${projectCategory})
Current Follow-Up Round: ${currentRound} of max ${maxFollowUpRounds} (Follow-up allowed: ${canFollowUp})

Original Client Request:
${originalClientRequest}

Related Requirement (${requirement?.requirementId || question.requirementId}):
Title: ${requirement?.title || 'General'}
Status: ${requirement?.status || 'unclear'}
Description: ${requirement?.description || ''}

All Current Requirements (check for contradictions against these):
${allRequirements
  .map((r) => `- ${r.requirementId} [${r.status}]: ${r.title} — ${r.description}`)
  .join('\n')}

Previous Clarification History for this Requirement:
${
  previousHistory.length > 0
    ? previousHistory
        .map(
          (h) =>
            `Round ${h.roundNumber}: Q: "${h.originalQuestion}" -> A: "${h.clientAnswer}" (${h.AIAnalysis?.classification})`
        )
        .join('\n')
    : 'None'
}

Question Asked (${question.questionId}):
"${question.questionText}"

Client Answer Submitted:
"${clientAnswer}"`;

  const result = await invokeStructuredAI({
    taskName: 'analyze_client_answer',
    systemPrompt,
    userPrompt,
    schema: AnswerAnalysisSchema,
    temperature: 0.1,
  });

  // Enforce deterministic safeguards
  const hasContradictions = (result.contradictions || []).length > 0;
  let safeStatus = result.updatedRequirementStatus;
  if (hasContradictions || result.classification !== 'complete') {
    if (safeStatus === 'confirmed') {
      safeStatus = 'unclear';
    }
  }

  let followUp = result.followUpQuestion;
  if (!canFollowUp && followUp?.needed) {
    followUp = {
      needed: false,
      questionText: '',
      priority: followUp.priority || question.priority,
      reason: `Maximum follow-up rounds (${maxFollowUpRounds}) reached. Marked for manual review.`,
    };
  }

  return {
    ...result,
    updatedRequirementStatus: safeStatus,
    followUpQuestion: followUp,
    maxRoundsReached: !canFollowUp,
  };
}
