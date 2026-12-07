import { jsPDF } from 'jspdf';

export function buildSpecificationMarkdown(spec) {
  if (!spec) return '';
  const ov = spec.projectOverview || {};
  const lines = [];

  lines.push(`# Project Specification: ${ov.projectName || 'Untitled Project'}`);
  lines.push(`Category: ${ov.projectCategory || 'Other'}`);
  lines.push(`Generated: ${new Date(spec.generatedAt || spec.updatedAt).toLocaleString()}`);
  lines.push('');

  lines.push('## 1. Project Overview');
  lines.push(ov.summary || 'No summary provided.');
  if (ov.objectives?.length) {
    lines.push('\n### Objectives');
    ov.objectives.forEach((o) => lines.push(`- ${o}`));
  }
  lines.push('\n### Original Client Request');
  lines.push(`> ${ov.originalClientRequest || ''}`);
  lines.push('');

  lines.push('## 2. Confirmed Project Scope');
  if (spec.confirmedScope?.length) {
    spec.confirmedScope.forEach((s) =>
      lines.push(`- **${s.requirementId} — ${s.title}**: ${s.description} *(Evidence: ${s.evidenceQuote})*`)
    );
  } else {
    lines.push('- No confirmed scope items yet.');
  }
  lines.push('');

  lines.push('## 3. Detailed Functional Requirements');
  if (spec.functionalRequirements?.length) {
    spec.functionalRequirements.forEach((f) =>
      lines.push(`- **${f.requirementId} (${f.priority}) — ${f.title}**: ${f.description}`)
    );
  } else {
    lines.push('- To be confirmed.');
  }
  lines.push('');

  lines.push('## 4. Non-Functional Requirements');
  (spec.nonFunctionalRequirements || []).forEach((n) =>
    lines.push(`- **${n.category}** [${n.status}]: ${n.description}`)
  );
  lines.push('');

  lines.push('## 5. Website Pages & Functionalities');
  if (spec.websitePagesAndFeatures?.length) {
    spec.websitePagesAndFeatures.forEach((p) =>
      lines.push(`- **${p.name}** (${p.status}): ${p.description}`)
    );
  } else {
    lines.push('- To be confirmed.');
  }
  lines.push('');

  lines.push('## 6. User Roles & Permissions');
  if (spec.userRoles?.length) {
    spec.userRoles.forEach((r) =>
      lines.push(`- **${r.roleName}** (${r.status}): ${r.permissions}`)
    );
  } else {
    lines.push('- To be confirmed (no explicit roles confirmed yet).');
  }
  lines.push('');

  lines.push('## 7. Design & Technical Requirements');
  const designTech = [...(spec.designRequirements || []), ...(spec.technicalRequirements || [])];
  if (designTech.length) {
    designTech.forEach((d) => lines.push(`- **${d.area}** (${d.status}): ${d.specification}`));
  } else {
    lines.push('- To be confirmed.');
  }
  lines.push('');

  lines.push('## 8. Client & Developer Responsibilities');
  lines.push(`- Client: ${(spec.responsibilities?.client || []).join('; ') || 'To be confirmed'}`);
  lines.push(`- Developer: ${(spec.responsibilities?.developer || []).join('; ') || 'To be confirmed'}`);
  if (spec.responsibilities?.toBeConfirmed?.length) {
    lines.push(`- Pending: ${spec.responsibilities.toBeConfirmed.join('; ')}`);
  }
  lines.push('');

  lines.push('## 9. Deadlines & Milestones');
  lines.push(`- Expected Deadline: ${spec.deadlines?.expectedDeadline || 'To be confirmed'}`);
  lines.push(`- Budget: ${spec.deadlines?.budgetInfo || 'To be confirmed'}`);
  (spec.deadlines?.milestones || []).forEach((m) =>
    lines.push(`- Milestone: ${m.title} — ${m.targetDate} (${m.status})`)
  );
  lines.push('');

  lines.push('## 10. Acceptance Criteria');
  (spec.acceptanceCriteria || []).forEach((a) =>
    lines.push(`- [${a.status}] ${a.criterion}`)
  );
  lines.push('');

  lines.push('## 11. Remaining Unresolved Decisions');
  if (spec.unresolvedDecisions?.length) {
    spec.unresolvedDecisions.forEach((u) =>
      lines.push(`- **${u.requirementId} (${u.status}) — ${u.title}**: ${u.reason} | Question: ${u.recommendedQuestion}`)
    );
  } else {
    lines.push('- None remaining.');
  }
  lines.push('');

  lines.push('## 12. Development Deliverables Checklist');
  (spec.deliverables || []).forEach((d) =>
    lines.push(`- [${d.completed ? 'x' : ' '}] ${d.title} (${d.sourceType === 'confirmed' ? 'Confirmed' : 'Suggested — Pending Approval'})`)
  );
  lines.push('');

  lines.push('## 13. Evidence & Traceability');
  (spec.traceabilityMatrix || []).forEach((t) =>
    lines.push(`- **${t.requirementId} (${t.finalStatus})**: Original: ${t.originalWording} -> Q: ${t.clarificationQuestion} -> A: ${t.clientAnswer}`)
  );

  return lines.join('\n');
}

export function exportSpecificationToPdf(spec) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (text, size = 13) => {
    ensureSpace(32);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(17, 17, 17);
    doc.text(text, margin, y);
    y += size + 6;
  };

  const addBody = (text, indent = 0, color = [60, 60, 60]) => {
    if (!text) return;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...color);
    const wrapped = doc.splitTextToSize(String(text), maxWidth - indent);
    for (const line of wrapped) {
      ensureSpace(16);
      doc.text(line, margin + indent, y);
      y += 14;
    }
    y += 4;
  };

  const ov = spec.projectOverview || {};
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(17, 17, 17);
  doc.text(ov.projectName || 'BriefReady Project Specification', margin, y);
  y += 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(115, 115, 115);
  doc.text(
    `BriefReady Evidence-Backed Specification · ${ov.projectCategory || ''} · ${new Date(
      spec.generatedAt || Date.now()
    ).toLocaleDateString()}`,
    margin,
    y
  );
  y += 18;
  doc.setDrawColor(231, 231, 229);
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;

  addHeading('1. Project Overview');
  addBody(ov.summary);
  addBody(`Original Client Request: "${ov.originalClientRequest || ''}"`, 8);

  addHeading('2. Confirmed Project Scope');
  if (spec.confirmedScope?.length) {
    spec.confirmedScope.forEach((s) =>
      addBody(`• ${s.requirementId} — ${s.title}: ${s.description} (Evidence: ${s.evidenceQuote})`, 8)
    );
  } else {
    addBody('No confirmed scope items yet.', 8);
  }

  addHeading('3. Detailed Functional Requirements');
  if (spec.functionalRequirements?.length) {
    spec.functionalRequirements.forEach((f) =>
      addBody(`• ${f.requirementId} [${f.priority.toUpperCase()}] ${f.title}: ${f.description}`, 8)
    );
  } else {
    addBody('To be confirmed.', 8);
  }

  addHeading('4. Non-Functional Requirements');
  (spec.nonFunctionalRequirements || []).forEach((n) =>
    addBody(`• ${n.category} [${n.status}]: ${n.description}`, 8)
  );

  addHeading('5. Website Pages & Functionalities');
  if (spec.websitePagesAndFeatures?.length) {
    spec.websitePagesAndFeatures.forEach((p) =>
      addBody(`• ${p.name} (${p.status}): ${p.description}`, 8)
    );
  } else {
    addBody('To be confirmed.', 8);
  }

  addHeading('6. User Roles & Permissions');
  if (spec.userRoles?.length) {
    spec.userRoles.forEach((r) =>
      addBody(`• ${r.roleName} (${r.status}): ${r.permissions}`, 8)
    );
  } else {
    addBody('To be confirmed.', 8);
  }

  addHeading('7. Design & Technical Requirements');
  const designTech = [...(spec.designRequirements || []), ...(spec.technicalRequirements || [])];
  if (designTech.length) {
    designTech.forEach((d) =>
      addBody(`• ${d.area} (${d.status}): ${d.specification}`, 8)
    );
  } else {
    addBody('To be confirmed.', 8);
  }

  addHeading('8. Client & Developer Responsibilities');
  addBody(`Client: ${(spec.responsibilities?.client || []).join('; ') || 'To be confirmed'}`, 8);
  addBody(`Developer: ${(spec.responsibilities?.developer || []).join('; ') || 'To be confirmed'}`, 8);
  if (spec.responsibilities?.toBeConfirmed?.length) {
    addBody(`Pending: ${spec.responsibilities.toBeConfirmed.join('; ')}`, 8);
  }

  addHeading('9. Deadlines & Milestones');
  addBody(`Expected Deadline: ${spec.deadlines?.expectedDeadline || 'To be confirmed'}`, 8);
  addBody(`Budget: ${spec.deadlines?.budgetInfo || 'To be confirmed'}`, 8);

  addHeading('10. Acceptance Criteria');
  (spec.acceptanceCriteria || []).forEach((a) =>
    addBody(`• [${a.status}] ${a.criterion}`, 8)
  );

  addHeading('11. Remaining Unresolved Decisions (To Be Confirmed)');
  if (spec.unresolvedDecisions?.length) {
    spec.unresolvedDecisions.forEach((u) =>
      addBody(`• ${u.requirementId} (${u.status}) ${u.title}: ${u.reason} — Question: ${u.recommendedQuestion}`, 8, [180, 60, 60])
    );
  } else {
    addBody('None remaining.', 8);
  }

  addHeading('12. Development Deliverables Checklist');
  (spec.deliverables || []).forEach((d) =>
    addBody(
      `${d.completed ? '[x]' : '[ ]'} ${d.title} (${
        d.sourceType === 'confirmed' ? 'Confirmed' : 'Suggested — Pending Approval'
      })`,
      8
    )
  );

  addHeading('13. Evidence & Traceability');
  (spec.traceabilityMatrix || []).forEach((t) =>
    addBody(
      `${t.requirementId} [${t.finalStatus}]: Orig: ${t.originalWording} | Q: ${t.clarificationQuestion} | A: ${t.clientAnswer}`,
      8
    )
  );

  const safeFile = (ov.projectName || 'briefready-specification')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`${safeFile || 'specification'}.pdf`);
}
