import { env } from '../../config/env.js';
import { invokeStructuredAI } from './llmClient.js';
import { SpecificationDraftSchema } from './schemas.js';

/**
 * Compiles the full editable project specification strictly from verified DB records.
 * Uses AI (when configured) to draft cohesive summaries, page breakdowns, and deliverables
 * from CONFIRMED requirements only — never promoting unconfirmed assumptions.
 */
export async function compileProjectSpecification({
  project,
  requirements,
  questions,
  history,
}) {
  const confirmedReqs = requirements.filter((r) => r.status === 'confirmed');
  const unresolvedReqs = requirements.filter((r) => r.status !== 'confirmed');

  const historyByReq = new Map();
  for (const h of history) {
    const arr = historyByReq.get(h.requirementId) || [];
    arr.push(h);
    historyByReq.set(h.requirementId, arr);
  }

  const questionsByReq = new Map();
  for (const q of questions) {
    const arr = questionsByReq.get(q.requirementId) || [];
    arr.push(q);
    questionsByReq.set(q.requirementId, arr);
  }

  // Deterministic sections built strictly from verified DB state
  const confirmedScope = confirmedReqs.map((r) => ({
    requirementId: r.requirementId,
    title: r.title,
    description: r.elaboratedDescription || r.description,
    evidenceQuote:
      r.sourceEvidence
        ?.filter((e) => e.verified)
        .map((e) => `"${e.quote}"`)
        .join('; ') || 'Confirmed via client clarification',
  }));

  const functionalRequirements = confirmedReqs
    .filter((r) => ['functional', 'feature', 'scope', 'objective'].includes(r.category))
    .map((r) => ({
      requirementId: r.requirementId,
      title: r.title,
      description: r.elaboratedDescription || r.description,
      priority: r.priority,
      status: 'Confirmed',
    }));

  const nfrCategories = ['Performance', 'Security', 'Accessibility', 'Reliability', 'Scalability'];
  const confirmedNfrs = confirmedReqs.filter((r) => r.category === 'non_functional');
  const nonFunctionalRequirements =
    confirmedNfrs.length > 0
      ? confirmedNfrs.map((r) => ({
          category: r.title,
          requirementId: r.requirementId,
          description: r.elaboratedDescription || r.description,
          status: 'Confirmed',
        }))
      : nfrCategories.map((cat) => ({
          category: cat,
          requirementId: 'TBC',
          description: 'To be confirmed with the client.',
          status: 'To be confirmed',
        }));

  // Ensure unmentioned standard NFRs remain marked To be confirmed
  if (confirmedNfrs.length > 0) {
    for (const cat of nfrCategories) {
      const covered = confirmedNfrs.some(
        (n) =>
          n.title.toLowerCase().includes(cat.toLowerCase()) ||
          n.description.toLowerCase().includes(cat.toLowerCase())
      );
      if (!covered) {
        nonFunctionalRequirements.push({
          category: cat,
          requirementId: 'TBC',
          description: 'To be confirmed with the client.',
          status: 'To be confirmed',
        });
      }
    }
  }

  const confirmedRoles = confirmedReqs
    .filter((r) => r.category === 'user_role')
    .map((r) => ({
      roleName: r.title,
      permissions: r.elaboratedDescription || r.description,
      status: 'Confirmed',
      requirementId: r.requirementId,
    }));

  const technicalRequirements = confirmedReqs
    .filter((r) => ['technical', 'constraint'].includes(r.category))
    .map((r) => ({
      area: r.title,
      specification: r.elaboratedDescription || r.description,
      status: 'Confirmed',
    }));

  const designRequirements = confirmedReqs
    .filter((r) => r.category === 'design')
    .map((r) => ({
      area: r.title,
      specification: r.elaboratedDescription || r.description,
      status: 'Confirmed',
    }));

  const unapprovedSuggestions = [];
  for (const r of requirements) {
    for (const s of r.suggestions || []) {
      if (s.status !== 'accepted') {
        unapprovedSuggestions.push({
          requirementId: r.requirementId,
          suggestionText: s.text,
          status: s.status === 'rejected' ? 'Rejected' : 'Pending client approval',
        });
      }
    }
  }

  const clientResp = confirmedReqs
    .filter((r) => r.category === 'client_responsibility')
    .map((r) => `${r.requirementId}: ${r.description}`);
  const devResp = confirmedReqs
    .filter((r) => r.category === 'developer_responsibility')
    .map((r) => `${r.requirementId}: ${r.description}`);
  const tbcResp = unresolvedReqs
    .filter((r) =>
      ['client_responsibility', 'developer_responsibility'].includes(r.category)
    )
    .map((r) => `${r.title}: To be confirmed`);

  if (tbcResp.length === 0 && (clientResp.length === 0 || devResp.length === 0)) {
    tbcResp.push(
      'Content, brand assets, third-party API credentials, and hosting responsibilities: To be confirmed'
    );
  }

  const confirmedDeadlines = confirmedReqs.filter((r) => r.category === 'deadline');
  const milestones = confirmedDeadlines.map((r) => ({
    title: r.title,
    targetDate: r.description,
    status: 'Confirmed',
  }));

  const acceptanceCriteria = confirmedReqs
    .filter((r) => r.category === 'acceptance_criteria')
    .map((r) => ({
      requirementId: r.requirementId,
      criterion: r.description,
      status: 'Confirmed',
    }));

  if (acceptanceCriteria.length === 0) {
    acceptanceCriteria.push({
      requirementId: 'TBC',
      criterion: 'No explicit acceptance criteria confirmed yet — pending client decision.',
      status: 'Pending decision',
    });
  }

  const unresolvedDecisions = unresolvedReqs.map((r) => {
    const linkedQ = (questionsByReq.get(r.requirementId) || [])[0];
    return {
      requirementId: r.requirementId,
      title: r.title,
      status: r.status === 'missing' ? 'Missing' : 'Unclear',
      reason: r.explanation || 'Requires further clarification before development.',
      recommendedQuestion:
        linkedQ?.questionText ||
        r.suggestedClarification ||
        'Confirm exact scope and expectations with the client.',
    };
  });

  // Also include unresolved contradictions from history
  for (const h of history) {
    for (const c of h.detectedContradictions || []) {
      if (!c.resolved) {
        unresolvedDecisions.push({
          requirementId: h.requirementId,
          title: `Contradiction on ${h.requirementId}`,
          status: 'Contradiction',
          reason: c.explanation,
          recommendedQuestion: c.resolutionQuestion,
        });
      }
    }
  }

  const traceabilityMatrix = requirements.map((r) => {
    const reqHist = historyByReq.get(r.requirementId) || [];
    const reqQs = questionsByReq.get(r.requirementId) || [];
    const latestHist = reqHist[reqHist.length - 1];
    const latestQ = reqQs[reqQs.length - 1];

    return {
      requirementId: r.requirementId,
      title: r.title,
      originalWording:
        r.sourceEvidence?.map((e) => `"${e.quote}"`).join(' | ') ||
        (r.status === 'missing' ? 'Not present in original request' : 'Added/updated during review'),
      clarificationQuestion:
        latestHist?.originalQuestion || latestQ?.questionText || 'None required',
      clientAnswer:
        latestHist?.clientAnswer || latestQ?.answer || 'Awaiting response',
      finalStatus: r.status,
      finalRequirement: r.elaboratedDescription || r.description,
    };
  });

  // Default deliverables derived strictly from confirmed requirements + accepted suggestions
  let summary =
    project.projectSummary ||
    `Project specification for ${project.projectName} (${project.projectCategory}).`;
  let websitePagesAndFeatures = confirmedReqs
    .filter((r) => ['functional', 'feature', 'deliverable'].includes(r.category))
    .map((r) => ({
      name: r.title,
      description: r.elaboratedDescription || r.description,
      status: 'confirmed',
      requirementId: r.requirementId,
    }));

  let deliverables = confirmedReqs.map((r, idx) => ({
    deliverableId: `DEL-${String(idx + 1).padStart(3, '0')}`,
    title: r.title,
    category: r.category,
    sourceType: 'confirmed',
    completed: false,
    requirementId: r.requirementId,
    notes: r.description,
  }));

  // Add accepted suggestions as confirmed deliverables, pending suggestions as suggested
  for (const r of requirements) {
    for (const s of r.suggestions || []) {
      if (s.status === 'accepted') {
        deliverables.push({
          deliverableId: `DEL-${String(deliverables.length + 1).padStart(3, '0')}`,
          title: s.text,
          category: r.category,
          sourceType: 'confirmed',
          completed: false,
          requirementId: r.requirementId,
          notes: 'Approved suggestion',
        });
      } else if (s.status === 'pending') {
        deliverables.push({
          deliverableId: `DEL-${String(deliverables.length + 1).padStart(3, '0')}`,
          title: s.text,
          category: r.category,
          sourceType: 'suggested',
          completed: false,
          requirementId: r.requirementId,
          notes: 'Optional suggestion (not yet confirmed by client)',
        });
      }
    }
  }

  let aiEnhanced = false;
  if (env.isAiConfigured && confirmedReqs.length > 0) {
    try {
      const aiDraft = await invokeStructuredAI({
        taskName: 'draft_specification_summary',
        systemPrompt: `You are BriefReady's technical specification writer.
Draft an executive project summary, confirmed website pages/modules list, and actionable development deliverables checklist strictly from the CONFIRMED requirements provided.
Do NOT invent features, deadlines, or user roles that are not in the confirmed list. Mark any optional suggested deliverable as sourceType: "suggested".`,
        userPrompt: `Project: ${project.projectName} (${project.projectCategory})
Original Client Request: ${project.originalClientRequest}
Confirmed Requirements:
${confirmedReqs
  .map((r) => `- ${r.requirementId}: ${r.title} — ${r.elaboratedDescription || r.description}`)
  .join('\n')}
Unresolved items count: ${unresolvedReqs.length}`,
        schema: SpecificationDraftSchema,
        temperature: 0.15,
      });

      summary = aiDraft.summary;
      if (aiDraft.websitePagesAndFeatures?.length > 0) {
        websitePagesAndFeatures = aiDraft.websitePagesAndFeatures;
      }
      if (aiDraft.deliverables?.length > 0) {
        deliverables = aiDraft.deliverables.map((d, idx) => ({
          deliverableId: `DEL-${String(idx + 1).padStart(3, '0')}`,
          title: d.title,
          category: d.category,
          sourceType: d.sourceType,
          completed: false,
          requirementId: d.requirementId || '',
          notes: '',
        }));
      }
      aiEnhanced = true;
    } catch (err) {
      // Keep deterministic specification intact if optional AI summary polishing fails
      console.warn('[SpecGenerator] Using deterministic compilation:', err.message);
    }
  }

  return {
    aiEnhanced,
    specData: {
      projectOverview: {
        projectName: project.projectName,
        projectCategory: project.projectCategory,
        objectives:
          project.projectObjectives?.length > 0
            ? project.projectObjectives
            : confirmedReqs
                .filter((r) => r.category === 'objective')
                .map((r) => r.description),
        originalClientRequest: project.originalClientRequest,
        summary,
      },
      confirmedScope,
      functionalRequirements,
      nonFunctionalRequirements,
      websitePagesAndFeatures,
      userRoles: confirmedRoles,
      technicalRequirements,
      designRequirements,
      unapprovedSuggestions,
      responsibilities: {
        client: clientResp,
        developer: devResp,
        toBeConfirmed: tbcResp,
      },
      deadlines: {
        expectedDeadline: project.expectedDeadline || 'To be confirmed',
        budgetInfo: project.budgetInfo || 'To be confirmed',
        milestones,
      },
      acceptanceCriteria,
      unresolvedDecisions,
      deliverables,
      traceabilityMatrix,
      generatedAt: new Date(),
    },
  };
}
