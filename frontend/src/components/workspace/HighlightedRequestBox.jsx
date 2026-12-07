import React from 'react';
import { Lock } from 'lucide-react';

/**
 * Displays the preserved original client request and optionally highlights
 * a selected evidence substring or all detected ambiguous phrases.
 */
export function HighlightedRequestBox({
  originalText,
  activeHighlight = null,
  ambiguities = [],
}) {
  if (!originalText) return null;

  const ranges = [];
  if (
    activeHighlight &&
    typeof activeHighlight.startIndex === 'number' &&
    typeof activeHighlight.endIndex === 'number' &&
    activeHighlight.endIndex > activeHighlight.startIndex
  ) {
    ranges.push({
      start: activeHighlight.startIndex,
      end: activeHighlight.endIndex,
      type: 'evidence',
    });
  } else {
    for (const amb of ambiguities) {
      if (
        !amb.resolved &&
        typeof amb.startIndex === 'number' &&
        typeof amb.endIndex === 'number' &&
        amb.endIndex > amb.startIndex
      ) {
        ranges.push({
          start: amb.startIndex,
          end: amb.endIndex,
          type: 'ambiguity',
        });
      }
    }
  }

  // Sort and de-overlap ranges safely
  ranges.sort((a, b) => a.start - b.start);
  const segments = [];
  let cursor = 0;

  for (const r of ranges) {
    if (r.start < cursor) continue;
    if (r.start > cursor) {
      segments.push({
        text: originalText.slice(cursor, r.start),
        type: 'plain',
      });
    }
    segments.push({
      text: originalText.slice(r.start, r.end),
      type: r.type,
    });
    cursor = r.end;
  }
  if (cursor < originalText.length) {
    segments.push({
      text: originalText.slice(cursor),
      type: 'plain',
    });
  }

  return (
    <div className="bg-white border border-[#E7E7E5] rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="inline-flex items-center gap-1.5 font-mono-meta text-[11px] uppercase tracking-wider text-[#737373]">
          <Lock className="w-3.5 h-3.5 text-[#7357FF]" />
          <span>Original Client Request (Preserved Verbatim)</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#737373]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#A6E7D5]" />
            Evidence Quote
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#F2A6D7]/70" />
            Ambiguous Phrase
          </span>
        </div>
      </div>
      <p className="text-sm text-[#111111] leading-relaxed whitespace-pre-wrap bg-[#F6F6F4] border border-[#E7E7E5] rounded-xl p-4">
        {segments.map((seg, idx) => {
          if (seg.type === 'evidence') {
            return (
              <mark
                key={idx}
                className="bg-[#A6E7D5] text-[#111111] px-1 py-0.5 rounded font-medium"
              >
                {seg.text}
              </mark>
            );
          }
          if (seg.type === 'ambiguity') {
            return (
              <mark
                key={idx}
                className="bg-[#F2A6D7]/55 text-[#111111] px-1 py-0.5 rounded"
                title="Ambiguous wording detected"
              >
                {seg.text}
              </mark>
            );
          }
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        })}
      </p>
    </div>
  );
}
