/**
 * Normalizes Arabic text for forgiving live search matching
 * (strips diacritics/tatweel, unifies alef, taa marbuta, and yaa variants).
 */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * Splits text into normal and highlighted segments using Arabic-aware matching
 * without injecting raw HTML.
 */
export function getHighlightSegments(text: string, query: string): HighlightSegment[] {
  const normalizedQuery = normalizeArabic(query);
  if (!normalizedQuery) {
    return [{ text, match: false }];
  }

  // Map each original character index to normalized form
  const normChars: string[] = [];
  const origIndices: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const norm = normalizeArabic(ch);
    if (norm.length === 0) continue;
    for (let j = 0; j < norm.length; j++) {
      normChars.push(norm[j]);
      origIndices.push(i);
    }
  }

  const normText = normChars.join('');
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  let searchFrom = 0;

  while (searchFrom < normText.length) {
    const foundAt = normText.indexOf(normalizedQuery, searchFrom);
    if (foundAt === -1) break;

    const origStart = origIndices[foundAt];
    const lastNormIdx = foundAt + normalizedQuery.length - 1;
    let origEnd = origIndices[lastNormIdx] + 1;

    // Include trailing combining diacritics attached to the last matched char
    while (origEnd < text.length && /[\u064B-\u065F\u0670]/.test(text[origEnd])) {
      origEnd++;
    }

    if (origStart > cursor) {
      segments.push({ text: text.slice(cursor, origStart), match: false });
    }
    segments.push({ text: text.slice(origStart, origEnd), match: true });

    cursor = origEnd;
    searchFrom = foundAt + normalizedQuery.length;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }

  return segments.length > 0 ? segments : [{ text, match: false }];
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to textarea copy method for restricted iframe environments
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
