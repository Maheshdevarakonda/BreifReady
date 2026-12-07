import { invokeStructuredAI } from './llmClient.js';
import { QuestionGenerationSchema } from './schemas.js';

export async function generateClarificationQuestions({
  projectName,
  projectCategory,
  originalClientRequest,
  requirements,
  existingQuestions,
}) {
  const systemPrompt = `You are BriefReady's clarification strategist.
Generate high-value, non-redundant clarification questions targeting ONLY the unclear or missing requirements provided.
Prioritize by impact on core functionality, scope, cost, security, delivery, and UX:
- critical: blocks architecture, payments, core data model, security, or launch
- high: strongly affects user flow, roles, or deliverables
- medium: affects filtering, layout, or secondary workflows
- low: stylistic preferences or minor details

Return JSON matching:
{
  "questions": [
    {
      "relatedRequirementId": "REQ-XXX",
      "questionText": "Clear, polite, direct question for the client",
      "priority": "critical | high | medium | low",
      "reason": "Why this answer matters before coding",
      "impactArea": "core_functionality | scope | cost | security | delivery | ux"
    }
  ]
}`;

  const unresolvedReqs = requirements.filter((r) => r.status !== 'confirmed');
  const targetList = unresolvedReqs.length > 0 ? unresolvedReqs : requirements;

  const userPrompt = `Project: ${projectName} (${projectCategory})
Original Client Request: ${originalClientRequest}

Requirements needing clarification:
${targetList
  .map(
    (r) =>
      `- ${r.requirementId} [${r.status.toUpperCase()} | ${r.priority}]: ${r.title} — ${r.description}`
  )
  .join('\n')}

Existing questions (do NOT duplicate these):
${existingQuestions.map((q) => `- [${q.requirementId}] ${q.questionText}`).join('\n') || 'None'}`;

  const result = await invokeStructuredAI({
    taskName: 'generate_clarification_questions',
    systemPrompt,
    userPrompt,
    schema: QuestionGenerationSchema,
    temperature: 0.2,
  });

  const validIds = new Set(requirements.map((r) => r.requirementId));
  return result.questions.map((q) => ({
    requirementId: validIds.has(q.relatedRequirementId)
      ? q.relatedRequirementId
      : targetList[0]?.requirementId || 'GENERAL',
    questionText: q.questionText,
    priority: q.priority,
    reason: q.reason || '',
    impactArea: q.impactArea || 'scope',
  }));
}
