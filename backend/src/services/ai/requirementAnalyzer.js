import { invokeStructuredAI } from './llmClient.js';
import {
  ExtractionResultSchema,
  ElaborationResultSchema,
} from './schemas.js';
import {
  verifyRequirementEvidence,
  verifyAmbiguityLocation,
  formatRequirementId,
  formatQuestionId,
} from './evidenceValidator.js';

const EXTRACTION_SYSTEM_PROMPT = `You are BriefReady, an expert software requirements engineering analyst.
Your core rule: NEVER convert an AI assumption into a client-confirmed requirement.

Analyze the provided client request carefully and return a single valid JSON object matching this exact structure:
{
  "projectOverview": "Short 1-2 sentence factual summary strictly based on what the client wrote",
  "projectObjectives": ["explicitly stated objective 1", "..."],
  "requirements": [
    {
      "id": "REQ-001",
      "title": "Short requirement title",
      "description": "Factual requirement description without inventing details",
      "status": "confirmed | unclear | missing",
      "category": "objective | scope | functional | non_functional | feature | deliverable | deadline | constraint | client_responsibility | developer_responsibility | design | technical | user_role | acceptance_criteria",
      "priority": "critical | high | medium | low",
      "evidence": [{ "quote": "EXACT verbatim substring from originalClientRequest" }],
      "explanation": "Why it has this status",
      "ambiguityExplanation": "If unclear, explain what is ambiguous; else null",
      "suggestedClarification": "Specific question to clarify if unclear/missing; else null",
      "elaboratedDescription": "If confirmed, a clear non-assumptive expansion; else null",
      "suggestions": [{ "text": "Optional helpful suggestion", "rationale": "Why a freelancer might ask about this" }]
    }
  ],
  "ambiguities": [
    {
      "phrase": "EXACT vague word or phrase from originalClientRequest (e.g. modern, fast, ASAP, simple, attractive, secure, user-friendly)",
      "location": "Where in the text it appears",
      "whyAmbiguous": "Why this phrase cannot be implemented without clarification",
      "missingInfo": "Specific concrete details that are missing",
      "possibleInterpretations": ["Interpretation A", "Interpretation B"],
      "recommendedQuestion": "Concrete question for the client",
      "relatedRequirementId": "REQ-001"
    }
  ],
  "clarificationQuestions": [
    {
      "relatedRequirementId": "REQ-001",
      "questionText": "Context-specific clarification question",
      "priority": "critical | high | medium | low",
      "reason": "Impact on scope, cost, security, or delivery",
      "impactArea": "core_functionality | scope | cost | security | delivery | ux"
    }
  ]
}

STRICT RULES:
1. "confirmed" = explicitly stated in originalClientRequest. MUST include exact verbatim "quote" substrings from originalClientRequest.
2. "unclear" = mentioned in originalClientRequest using vague/underspecified language (e.g., "modern", "fast", "ASAP", "admin panel" without roles/permissions). Include exact verbatim "quote".
3. "missing" = essential project information NOT present in originalClientRequest (e.g., payment gateway, authentication rules, delivery tracking, hosting, deadline, budget, acceptance criteria, user roles). Set "evidence": [] (NEVER invent a quote for missing items).
4. Keep "suggestions" strictly separate from confirmed scope.
5. Generate prioritized, project-specific clarification questions for all unclear and missing items.`;

export async function analyzeClientRequest({
  projectName,
  projectCategory,
  originalClientRequest,
  projectContext = '',
  expectedDeadline = '',
  budgetInfo = '',
}) {
  const userPrompt = `Analyze this project request:
Project Name: ${projectName}
Project Category: ${projectCategory}
Optional Context Provided by Freelancer: ${projectContext || 'None'}
Optional Deadline Provided: ${expectedDeadline || 'Not specified'}
Optional Budget Provided: ${budgetInfo || 'Not specified'}

ORIGINAL CLIENT REQUEST (quote verbatim from inside these markers only):
<<<CLIENT_REQUEST_START>>>
${originalClientRequest}
<<<CLIENT_REQUEST_END>>>`;

  const rawResult = await invokeStructuredAI({
    taskName: 'extract_and_classify_requirements',
    systemPrompt: EXTRACTION_SYSTEM_PROMPT,
    userPrompt,
    schema: ExtractionResultSchema,
    temperature: 0.1,
  });

  // Map AI-assigned IDs to deterministic unique IDs (REQ-001, REQ-002...)
  const idMap = new Map();
  const normalizedRequirements = rawResult.requirements.map((req, idx) => {
    const deterministicId = formatRequirementId(idx);
    if (req.id) {
      idMap.set(req.id, deterministicId);
    }

    const { sourceEvidence, hasVerifiedEvidence } = verifyRequirementEvidence(
      originalClientRequest,
      req
    );

    // Core rule: never allow an unverified confirmed claim
    let finalStatus = req.status;
    let explanation = req.explanation || '';
    if (finalStatus === 'confirmed' && !hasVerifiedEvidence) {
      finalStatus = 'unclear';
      explanation = `${explanation} [Auto-adjusted to Unclear: source quotation could not be verified verbatim against the original client request.]`.trim();
    }

    const suggestions = (req.suggestions || []).map((s, sIdx) => ({
      suggestionId: `${deterministicId}-SUG-${sIdx + 1}`,
      text: s.text,
      rationale: s.rationale || '',
      status: 'pending',
    }));

    return {
      requirementId: deterministicId,
      title: req.title,
      description: req.description,
      category: req.category,
      status: finalStatus,
      priority: req.priority,
      sourceEvidence,
      explanation,
      suggestedClarification: req.suggestedClarification || '',
      elaboratedDescription:
        finalStatus === 'confirmed' ? req.elaboratedDescription || '' : '',
      suggestions,
      ambiguities: [],
      clarificationStatus:
        finalStatus === 'confirmed' ? 'not_needed' : 'pending_question',
      userModified: false,
    };
  });

  // Verify ambiguities and attach to matching requirements
  const reqById = new Map(
    normalizedRequirements.map((r) => [r.requirementId, r])
  );

  (rawResult.ambiguities || []).forEach((amb, idx) => {
    const verifiedLoc = verifyAmbiguityLocation(originalClientRequest, amb);
    const mappedReqId =
      (amb.relatedRequirementId && idMap.get(amb.relatedRequirementId)) ||
      normalizedRequirements.find((r) => r.status === 'unclear')
        ?.requirementId ||
      normalizedRequirements[0]?.requirementId;

    const targetReq = reqById.get(mappedReqId);
    if (targetReq) {
      targetReq.ambiguities.push({
        ambiguityId: `AMB-${String(idx + 1).padStart(3, '0')}`,
        phrase: verifiedLoc.phrase,
        location: verifiedLoc.location,
        startIndex: verifiedLoc.startIndex,
        endIndex: verifiedLoc.endIndex,
        verifiedInSource: verifiedLoc.verifiedInSource,
        whyAmbiguous: amb.whyAmbiguous,
        missingInfo: amb.missingInfo,
        possibleInterpretations: amb.possibleInterpretations || [],
        recommendedQuestion: amb.recommendedQuestion,
        resolved: false,
      });
    }
  });

  // Normalize clarification questions with deterministic IDs and mapped requirement IDs
  const normalizedQuestions = (rawResult.clarificationQuestions || []).map(
    (q, idx) => {
      const mappedReqId =
        idMap.get(q.relatedRequirementId) ||
        (reqById.has(q.relatedRequirementId)
          ? q.relatedRequirementId
          : normalizedRequirements.find((r) => r.status !== 'confirmed')
              ?.requirementId || 'GENERAL');

      return {
        questionId: formatQuestionId(idx),
        requirementId: mappedReqId,
        questionText: q.questionText,
        priority: q.priority,
        reason: q.reason || '',
        impactArea: q.impactArea || 'scope',
        answer: '',
        answerStatus: 'pending',
        followUpCount: 0,
        roundNumber: 1,
      };
    }
  );

  return {
    projectSummary: rawResult.projectOverview || '',
    projectObjectives: rawResult.projectObjectives || [],
    requirements: normalizedRequirements,
    questions: normalizedQuestions,
  };
}

export async function elaborateRequirement({
  projectName,
  projectCategory,
  originalClientRequest,
  requirement,
}) {
  const systemPrompt = `You are a requirements engineering specialist.
Expand a short requirement into a clear, professional, non-assumptive functional description.
Return JSON matching:
{
  "elaboratedDescription": "Clear explanation staying strictly faithful to what the client stated without adding unconfirmed features",
  "suggestions": [
    {
      "text": "Optional feature or detail to ask the client about",
      "rationale": "Why this might be relevant"
    }
  ]
}
NEVER claim suggested features are confirmed.`;

  const userPrompt = `Project: ${projectName} (${projectCategory})
Original Client Request: ${originalClientRequest}
Requirement Title: ${requirement.title}
Requirement Description: ${requirement.description}
Verified Source Evidence: ${(requirement.sourceEvidence || [])
    .map((e) => `"${e.quote}"`)
    .join(', ') || 'None'}`;

  const result = await invokeStructuredAI({
    taskName: 'elaborate_requirement',
    systemPrompt,
    userPrompt,
    schema: ElaborationResultSchema,
    temperature: 0.2,
  });

  return {
    elaboratedDescription: result.elaboratedDescription,
    suggestions: result.suggestions.map((s, idx) => ({
      suggestionId: `${requirement.requirementId}-SUG-${Date.now()}-${idx + 1}`,
      text: s.text,
      rationale: s.rationale || '',
      status: 'pending',
    })),
  };
}
