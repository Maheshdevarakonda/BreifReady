import React from 'react';

const STATUS_STYLES = {
  confirmed: 'bg-[#238B64]/10 text-[#238B64] border-[#238B64]/25',
  clarified: 'bg-[#238B64]/10 text-[#238B64] border-[#238B64]/25',
  completed: 'bg-[#238B64]/10 text-[#238B64] border-[#238B64]/25',
  complete: 'bg-[#238B64]/10 text-[#238B64] border-[#238B64]/25',

  unclear: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/30',
  needs_clarification: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/30',
  needs_followup: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/30',
  partially_clarified: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/30',
  ambiguous: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/30',

  missing: 'bg-[#D95757]/10 text-[#D95757] border-[#D95757]/25',
  contradiction: 'bg-[#D95757]/10 text-[#D95757] border-[#D95757]/25',
  contradictory: 'bg-[#D95757]/10 text-[#D95757] border-[#D95757]/25',
  incomplete: 'bg-[#D95757]/10 text-[#D95757] border-[#D95757]/25',

  pending: 'bg-[#F6F6F4] text-[#737373] border-[#E7E7E5]',
  draft: 'bg-[#F6F6F4] text-[#737373] border-[#E7E7E5]',
  sent: 'bg-[#7357FF]/10 text-[#7357FF] border-[#7357FF]/25',
  in_progress: 'bg-[#7357FF]/10 text-[#7357FF] border-[#7357FF]/25',
  closed_pending: 'bg-[#F6F6F4] text-[#525252] border-[#E7E7E5]',
};

const PRIORITY_STYLES = {
  critical: 'bg-[#D95757]/10 text-[#D95757] border-[#D95757]/25',
  high: 'bg-[#E7A23B]/12 text-[#B87714] border-[#E7A23B]/30',
  medium: 'bg-[#7357FF]/10 text-[#7357FF] border-[#7357FF]/20',
  low: 'bg-[#F6F6F4] text-[#737373] border-[#E7E7E5]',
};

const LABELS = {
  confirmed: 'Confirmed',
  unclear: 'Unclear',
  missing: 'Missing',
  needs_clarification: 'Needs Clarification',
  in_progress: 'In Progress',
  completed: 'Completed',
  draft: 'Draft',
  pending: 'Pending',
  sent: 'Sent to Client',
  needs_followup: 'Follow-up Needed',
  clarified: 'Clarified',
  contradiction: 'Contradiction',
  closed_pending: 'Closed (Pending)',
  partially_clarified: 'Partially Clarified',
  complete: 'Complete',
  ambiguous: 'Ambiguous',
  incomplete: 'Incomplete',
  contradictory: 'Contradictory',
};

export function StatusBadge({ status, label }) {
  const key = (status || 'pending').toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      {label || LABELS[key] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const key = (priority || 'medium').toLowerCase();
  const style = PRIORITY_STYLES[key] || PRIORITY_STYLES.medium;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono-meta uppercase tracking-wider font-medium border ${style}`}
    >
      {key}
    </span>
  );
}
