import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquareQuote } from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { StatusBadge, PriorityBadge } from '../components/ui/Badge.jsx';

export function ClarificationsHubPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/clarifications')
      .then(({ data }) => setQuestions(data.questions || []))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load clarification sessions.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      title="Clarification Sessions"
      subtitle="All pending, sent, follow-up, and resolved client questions across your projects."
    >
      {loading && (
        <div className="bg-white border border-[#E7E7E5] rounded-2xl p-10 text-center text-sm text-[#737373]">
          Loading clarification sessions...
        </div>
      )}
      {error && (
        <div className="bg-white border border-[#D95757]/30 rounded-2xl p-6 text-sm text-[#D95757]">
          {error}
        </div>
      )}

      {!loading && !error && questions.length === 0 && (
        <div className="bg-white border border-[#E7E7E5] rounded-3xl p-12 text-center">
          <MessageSquareQuote className="w-8 h-8 text-[#7357FF] mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold">
            No clarification questions yet
          </h2>
          <p className="text-sm text-[#737373] mt-1 max-w-md mx-auto">
            Create a client brief and run requirement analysis to generate
            prioritised clarification questions.
          </p>
          <Link
            to="/new-brief"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7357FF] text-white text-sm font-medium"
          >
            Create Brief
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {questions.map((q) => (
          <div
            key={`${q.projectId}-${q.questionId}`}
            className="bg-white border border-[#E7E7E5] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-meta text-xs font-semibold text-[#737373]">
                  {q.questionId} · {q.requirementId}
                </span>
                <PriorityBadge priority={q.priority} />
                <StatusBadge status={q.answerStatus} />
                {q.project && (
                  <span className="text-xs text-[#7357FF] font-medium">
                    {q.project.projectName}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-[#111111]">
                {q.questionText}
              </p>
              {q.answer && (
                <p className="text-xs text-[#737373] truncate">
                  Client reply: “{q.answer}”
                </p>
              )}
            </div>

            {q.project && (
              <Link
                to={`/projects/${q.project._id}?tab=clarification`}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-medium hover:bg-[#2a2a2a]"
              >
                Open Session
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}
