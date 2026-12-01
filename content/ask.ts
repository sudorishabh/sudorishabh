import askData from './data/ask.json';

/*
 * Starter questions under "Ask my portfolio". Keep them answerable from
 * what's on the page: the assistant only uses the site's own content.
 *
 * Stored in content/data/ask.json (edit at /admin/ask).
 */

export interface AskSuggestion {
  text: string;
}

export const ASK_SUGGESTIONS: string[] = (askData as AskSuggestion[]).map((s) => s.text.trim()).filter(Boolean);
