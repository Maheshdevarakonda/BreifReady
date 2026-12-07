import { z } from 'zod';

const RequirementCategoryEnum = z.enum([
  'objective',
  'scope',
  'functional',
  'non_functional',
  'feature',
  'deliverable',
  'deadline',
  'constraint',
  'client_responsibility',
  'developer_responsibility',
  'design',
  'technical',
  'user_role',
  'acceptance_criteria',
]);

const RequirementStatusEnum = z.enum(['confirmed', 'unclear', 'missing']);
const PriorityEnum = z.enum(['critical', 'high', 'medium', 'low']);

export const EvidenceItemSchema = z.object({
  quote: z.string().min(1),
  startIndex: z.number().int().nonnegative().nullable().optional(),
  endIndex: z.number().int().nonnegative().nullable().optional(),
});

export const ExtractedRequirementSchema = z.object({
  id: z.string().min(1).optional(),
  title: z.string().min(2).max(200),
  description: z.string().min(2),
  status: RequirementStatusEnum,
  category: RequirementCategoryEnum.catch('functional'),
  priority: PriorityEnum.catch('medium'),
  evidence: z.array(EvidenceItemSchema).default([]),
  explanation: z.string().default(''),
  ambiguityExplanation: z.string().nullable().optional(),
  suggestedClarification: z.string().nullable().optional(),
  elaboratedDescription: z.string().nullable().optional(),
  suggestions: z
    .array(
      z.object({
        text: z.string().min(2),
        rationale: z.string().default(''),
      })
    )
    .default([]),
});

export const AmbiguityItemSchema = z.object({
  phrase: z.string().min(1),
  location: z.string().default(''),
  startIndex: z.number().int().nonnegative().nullable().optional(),
  endIndex: z.number().int().nonnegative().nullable().optional(),
  whyAmbiguous: z.string().min(3),
  missingInfo: z.string().min(3),
  possibleInterpretations: z.array(z.string()).default([]),
  recommendedQuestion: z.string().min(5),
  relatedRequirementId: z.string().nullable().optional(),
});

export const ClarificationQuestionItemSchema = z.object({
  relatedRequirementId: z.string().default('GENERAL'),
  questionText: z.string().min(5),
  priority: PriorityEnum.catch('medium'),
  reason: z.string().default(''),
  impactArea: z.string().default('scope'),
});

export const ExtractionResultSchema = z.object({
  projectOverview: z.string().default(''),
  projectObjectives: z.array(z.string()).default([]),
  requirements: z.array(ExtractedRequirementSchema).min(1),
  ambiguities: z.array(AmbiguityItemSchema).default([]),
  clarificationQuestions: z.array(ClarificationQuestionItemSchema).default([]),
});

export const ElaborationResultSchema = z.object({
  elaboratedDescription: z.string().min(5),
  suggestions: z
    .array(
      z.object({
        text: z.string().min(2),
        rationale: z.string().default(''),
      })
    )
    .default([]),
});

export const QuestionGenerationSchema = z.object({
  questions: z.array(ClarificationQuestionItemSchema).min(1),
});

export const AnswerAnalysisSchema = z.object({
  classification: z.enum([
    'complete',
    'incomplete',
    'ambiguous',
    'contradictory',
    'partially_clarified',
  ]),
  reasoning: z.string().min(3),
  updatedRequirementStatus: RequirementStatusEnum,
  clarifiedRequirementText: z.string().default(''),
  contradictions: z
    .array(
      z.object({
        originalStatement: z.string().min(2),
        newResponse: z.string().min(2),
        explanation: z.string().min(3),
        resolutionQuestion: z.string().min(5),
      })
    )
    .default([]),
  newlyIntroducedRequirements: z
    .array(
      z.object({
        title: z.string().min(2),
        description: z.string().min(2),
        category: RequirementCategoryEnum.catch('functional'),
        priority: PriorityEnum.catch('medium'),
        evidenceQuote: z.string().default(''),
      })
    )
    .default([]),
  additionalMissingDecisions: z.array(z.string()).default([]),
  followUpQuestion: z
    .object({
      needed: z.boolean(),
      questionText: z.string().default(''),
      priority: PriorityEnum.catch('high'),
      reason: z.string().default(''),
    })
    .default({ needed: false, questionText: '', priority: 'medium', reason: '' }),
});

export const SpecificationDraftSchema = z.object({
  summary: z.string().min(5),
  confirmedScope: z
    .array(
      z.object({
        requirementId: z.string().default(''),
        title: z.string(),
        description: z.string(),
        evidenceQuote: z.string().default(''),
      })
    )
    .default([]),
  websitePagesAndFeatures: z
    .array(
      z.object({
        name: z.string(),
        description: z.string(),
        status: z.enum(['confirmed', 'to_be_confirmed']).default('confirmed'),
        requirementId: z.string().default(''),
      })
    )
    .default([]),
  deliverables: z
    .array(
      z.object({
        title: z.string().min(2),
        category: z.string().default('Development'),
        sourceType: z.enum(['confirmed', 'suggested']).default('confirmed'),
        requirementId: z.string().default(''),
      })
    )
    .default([]),
});
