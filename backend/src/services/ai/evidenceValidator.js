/**
 * Deterministic verification of AI-provided evidence quotes against the exact original client request.
 * Never trusts LLM-supplied indices or quotes without checking the source text.
 */

function findQuotePosition(sourceText, quote) {
  if (!sourceText || !quote) return null;

  // 1. Exact substring match
  const exactIdx = sourceText.indexOf(quote);
  if (exactIdx !== -1) {
    return {
      startIndex: exactIdx,
      endIndex: exactIdx + quote.length,
      matchedQuote: sourceText.slice(exactIdx, exactIdx + quote.length),
      exact: true,
    };
  }

  // 2. Case-insensitive match
  const lowerSource = sourceText.toLowerCase();
  const lowerQuote = quote.trim().toLowerCase();
  const ciIdx = lowerSource.indexOf(lowerQuote);
  if (ciIdx !== -1) {
    return {
      startIndex: ciIdx,
      endIndex: ciIdx + lowerQuote.length,
      matchedQuote: sourceText.slice(ciIdx, ciIdx + lowerQuote.length),
      exact: false,
    };
  }

  // 3. Whitespace-collapsed regex match
  const words = quote
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (words.length >= 2) {
    const pattern = new RegExp(words.join('\\s+'), 'i');
    const match = pattern.exec(sourceText);
    if (match) {
      return {
        startIndex: match.index,
        endIndex: match.index + match[0].length,
        matchedQuote: match[0],
        exact: false,
      };
    }
  }

  return null;
}

export function verifyRequirementEvidence(originalClientRequest, requirement) {
  // Missing requirements must NEVER carry fabricated evidence quotations
  if (requirement.status === 'missing') {
    return {
      sourceEvidence: [],
      hasVerifiedEvidence: false,
    };
  }

  const rawEvidence = Array.isArray(requirement.evidence)
    ? requirement.evidence
    : [];

  const verifiedList = [];
  for (const item of rawEvidence) {
    const quote = (item?.quote || '').trim();
    if (!quote) continue;

    const match = findQuotePosition(originalClientRequest, quote);
    if (match) {
      verifiedList.push({
        quote: match.matchedQuote,
        startIndex: match.startIndex,
        endIndex: match.endIndex,
        verified: true,
        verificationNote: match.exact
          ? 'Exact quote verified in original request.'
          : 'Quote verified (case/whitespace normalized) in original request.',
      });
    } else {
      verifiedList.push({
        quote,
        startIndex: null,
        endIndex: null,
        verified: false,
        verificationNote:
          'Warning: Quoted phrase did not match the original client text verbatim. Review manually.',
      });
    }
  }

  // If a requirement was marked confirmed by the AI but has zero verified evidence,
  // downgrade it to unclear so AI assumptions are never presented as confirmed.
  const hasVerifiedEvidence = verifiedList.some((e) => e.verified);

  return {
    sourceEvidence: verifiedList,
    hasVerifiedEvidence,
  };
}

export function verifyAmbiguityLocation(originalClientRequest, ambiguity) {
  const phrase = (ambiguity?.phrase || '').trim();
  const match = findQuotePosition(originalClientRequest, phrase);
  if (match) {
    return {
      phrase: match.matchedQuote,
      location: `Characters ${match.startIndex}–${match.endIndex}`,
      startIndex: match.startIndex,
      endIndex: match.endIndex,
      verifiedInSource: true,
    };
  }

  return {
    phrase,
    location: ambiguity.location || 'Unverified position in source text',
    startIndex: null,
    endIndex: null,
    verifiedInSource: false,
  };
}

export function formatRequirementId(index) {
  return `REQ-${String(index + 1).padStart(3, '0')}`;
}

export function formatQuestionId(index) {
  return `Q-${String(index + 1).padStart(3, '0')}`;
}
