import { AIClassificationResult, WasteCategory } from '../types/ecoloop';

export async function classifyWasteWithGemini(
  imageDataUrl: string,
  hintLocation?: string
): Promise<
  | { ok: true; result: AIClassificationResult }
  | { ok: false; reason: 'not_configured' | 'api_error'; message: string }
> {
  try {
    const res = await fetch('/api/classify-waste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageDataUrl, hintLocation }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (data?.code === 'API_NOT_CONFIGURED' || res.status === 503) {
        return {
          ok: false,
          reason: 'not_configured',
          message: data?.error || 'Gemini API key is not configured on the server.',
        };
      }
      return {
        ok: false,
        reason: 'api_error',
        message: data?.error || `Server error (${res.status})`,
      };
    }
    return {
      ok: true,
      result: data as AIClassificationResult,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      reason: 'api_error',
      message: err instanceof Error ? err.message : 'Network error reaching classification service.',
    };
  }
}

export function runSimulatedClassifier(
  imageUrl: string,
  hintCategory?: WasteCategory,
  hintLocation?: string
): AIClassificationResult {
  const lowerUrl = imageUrl.toLowerCase();
  const lowerLoc = (hintLocation || '').toLowerCase();

  let category: WasteCategory = hintCategory ?? 'mixed plastic';
  let polymerType = 'Mixed Polymer';
  let estimatedKg = 11.5;
  let summary =
    'Mixed urban polymer accumulation detected; schedule standard sorting & wash cycle.';

  if (lowerUrl.includes('bottle') || hintCategory === 'bottles') {
    category = 'bottles';
    polymerType = 'PET #1';
    estimatedKg = 13.8;
    summary =
      'Clustered clear & blue PET beverage bottles detected with low organic contamination.';
  } else if (lowerUrl.includes('packaging') || hintCategory === 'packaging') {
    category = 'packaging';
    polymerType = 'PP/LDPE #4-5';
    estimatedKg = 16.2;
    summary =
      'Takeout containers and carrier films detected; route to compression moulding stream.';
  } else if (hintCategory === 'plastic bags') {
    category = 'plastic bags';
    polymerType = 'LDPE #4';
    estimatedKg = 8.4;
    summary =
      'Lightweight film and carrier bags prone to wind dispersion; prioritize enclosed collection.';
  }

  const urgency =
    lowerLoc.includes('drain') || lowerLoc.includes('harbor') || lowerLoc.includes('culvert')
      ? 'Urgent'
      : estimatedKg >= 12
        ? 'Elevated'
        : 'Standard';

  return {
    source: 'simulated-prototype',
    model: 'ecoloop-vision-sim',
    category,
    estimatedKg,
    confidence: 0.89,
    polymerType,
    urgency,
    summary,
  };
}
