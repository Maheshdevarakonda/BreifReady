import { Project } from '../../models/Project.js';
import { Requirement } from '../../models/Requirement.js';
import { ClarificationQuestion } from '../../models/ClarificationQuestion.js';

const PRIORITY_WEIGHTS = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const STATUS_SCORES = {
  confirmed: 1.0,
  unclear: 0.5,
  missing: 0.0,
};

export function calculateReadinessMetrics(requirements = [], questions = []) {
  const totalRequirements = requirements.length;
  let confirmedCount = 0;
  let unclearCount = 0;
  let missingCount = 0;
  let criticalUnresolvedCount = 0;

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const req of requirements) {
    if (req.status === 'confirmed') confirmedCount += 1;
    else if (req.status === 'unclear') unclearCount += 1;
    else missingCount += 1;

    if (req.priority === 'critical' && req.status !== 'confirmed') {
      criticalUnresolvedCount += 1;
    }

    const weight = PRIORITY_WEIGHTS[req.priority] || 2;
    const score = STATUS_SCORES[req.status] ?? 0;
    totalWeight += weight;
    earnedWeight += weight * score;
  }

  const readinessScore =
    totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  const pendingQuestionsCount = questions.filter((q) =>
    ['pending', 'sent', 'needs_followup', 'contradiction', 'answered'].includes(
      q.answerStatus
    )
  ).length;

  const resolvedQuestionsCount = questions.filter((q) =>
    ['clarified', 'closed_pending'].includes(q.answerStatus)
  ).length;

  const hasContradictions = questions.some(
    (q) => q.answerStatus === 'contradiction'
  );

  const isReadyForBuild =
    totalRequirements > 0 &&
    criticalUnresolvedCount === 0 &&
    missingCount === 0 &&
    unclearCount === 0 &&
    !hasContradictions;

  return {
    readinessScore,
    totalRequirements,
    confirmedCount,
    unclearCount,
    missingCount,
    criticalUnresolvedCount,
    pendingQuestionsCount,
    resolvedQuestionsCount,
    isReadyForBuild,
    formulaDescription:
      'Weighted score: Confirmed = 100%, Unclear = 50%, Missing = 0% (Priority weights: Critical=4, High=3, Medium=2, Low=1).',
  };
}

export function deriveWorkflowStatus(metrics) {
  if (metrics.totalRequirements === 0) return 'draft';
  if (metrics.isReadyForBuild && metrics.pendingQuestionsCount === 0) {
    return 'completed';
  }
  if (
    metrics.unclearCount > 0 ||
    metrics.missingCount > 0 ||
    metrics.pendingQuestionsCount > 0
  ) {
    return 'needs_clarification';
  }
  return 'in_progress';
}

export async function recalculateAndSaveProjectMetrics(projectId) {
  const [requirements, questions] = await Promise.all([
    Requirement.find({ projectId }).lean(),
    ClarificationQuestion.find({ projectId }).lean(),
  ]);

  const metrics = calculateReadinessMetrics(requirements, questions);
  const workflowStatus = deriveWorkflowStatus(metrics);

  await Project.findByIdAndUpdate(projectId, {
    $set: {
      readinessMetrics: metrics,
      workflowStatus,
    },
  });

  return { metrics, workflowStatus };
}
