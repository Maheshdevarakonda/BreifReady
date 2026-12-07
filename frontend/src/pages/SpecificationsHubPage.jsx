import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';
import { api, extractErrorMessage } from '../api/client.js';
import { AppShell } from '../components/layout/AppShell.jsx';
import { StatusBadge } from '../components/ui/Badge.jsx';

export function SpecificationsHubPage() {
  const [specs, setSpecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/specifications')
      .then(({ data }) => setSpecs(data.specifications || []))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load specifications.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      title="Project Specifications"
      subtitle="Editable technical specifications, evidence traceability matrices, and deliverables checklists."
    >
      {loading && (
        <div className="bg-white border border-[#E7E7E5] rounded-2xl p-10 text-center text-sm text-[#737373]">
          Loading specifications...
        </div>
      )}
      {error && (
        <div className="bg-white border border-[#D95757]/30 rounded-2xl p-6 text-sm text-[#D95757]">
          {error}
        </div>
      )}

      {!loading && !error && specs.length === 0 && (
        <div className="bg-white border border-[#E7E7E5] rounded-3xl p-12 text-center">
          <FileText className="w-8 h-8 text-[#7357FF] mx-auto mb-3" />
          <h2 className="font-display text-lg font-bold">
            No specifications generated yet
          </h2>
          <p className="text-sm text-[#737373] mt-1 max-w-md mx-auto">
            Open any project workspace and click “Generate Specification” to
            compile confirmed requirements and unresolved decisions.
          </p>
          <Link
            to="/projects"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111111] text-white text-sm font-medium"
          >
            Browse Projects
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {specs.map((spec) => (
          <div
            key={spec._id}
            className="bg-white border border-[#E7E7E5] rounded-2xl p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono-meta text-xs text-[#737373]">
                  Updated {new Date(spec.updatedAt).toLocaleDateString()}
                </span>
                {spec.project && <StatusBadge status={spec.project.workflowStatus} />}
              </div>
              <h2 className="font-display text-lg font-bold text-[#111111]">
                {spec.projectOverview?.projectName || spec.project?.projectName}
              </h2>
              <p className="text-xs text-[#737373] mt-1 line-clamp-2">
                {spec.projectOverview?.summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-xs font-mono-meta">
                <span className="text-[#238B64]">
                  {spec.confirmedScope?.length || 0} confirmed items
                </span>
                <span className="text-[#B87714]">
                  {spec.unresolvedDecisions?.length || 0} TBC items
                </span>
                <span className="text-[#111111]">
                  {spec.deliverables?.filter((d) => d.completed).length || 0}/
                  {spec.deliverables?.length || 0} deliverables done
                </span>
              </div>
            </div>

            <Link
              to={`/projects/${spec.projectId}/specification`}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-[#2a2a2a] text-white text-xs font-medium"
            >
              Open & Export Specification
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
