/**
 * AI Response Sanitizer - Centralized data boundary
 */
function sanitizeAIResponse(rawData) {
	return {
		corrections: (rawData.corrections || []).map((c) => ({
			original: DOMPurify.sanitize(c.original),
			suggestion: DOMPurify.sanitize(c.suggestion),
			explanation: DOMPurify.sanitize(c.explanation),
			type: DOMPurify.sanitize(c.type),
		})),
		rephrasing: (rawData.rephrasing || []).map((r) => ({
			original: DOMPurify.sanitize(r.original),
			alternatives: (r.alternatives || []).map((a) => DOMPurify.sanitize(a)),
		})),
		vocabulary: (rawData.vocabulary || []).map((v) => ({
			word: DOMPurify.sanitize(v.word),
			synonym: DOMPurify.sanitize(v.synonym),
			symbol: DOMPurify.sanitize(v.symbol),
			context: DOMPurify.sanitize(v.context),
		})),
	};
}
window.sanitizeAIResponse = sanitizeAIResponse;
