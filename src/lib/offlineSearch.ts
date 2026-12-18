/**
 * Offline search over the content that ships inside the app bundle and the
 * generated `/offline.html` page.
 *
 * Only public reference material is indexed: the lay-rescuer first-aid guides
 * (English drafts, awaiting clinical review) and the preparedness prompts.
 * Nothing here reads accounts, contacts, health readings or server data, so the
 * search works with no network and with no private data loaded.
 */
import { GUIDES, type Guide } from "./firstAid";
import { PREPAREDNESS_TOPICS, type PreparednessTopic } from "../data/preparedness";

export interface OfflineSearchResult {
  guides: Guide[];
  preparedness: PreparednessTopic[];
  /** True when the query was blank, so the caller can decide what to show. */
  blank: boolean;
}

const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

export function searchOfflineContent(rawQuery: string): OfflineSearchResult {
  const query = normalise(rawQuery);
  if (!query) return { guides: [], preparedness: [], blank: true };
  const terms = query.split(" ").filter(Boolean);
  const matches = (haystack: string) => {
    const text = normalise(haystack);
    return terms.every((term) => text.includes(term));
  };

  const guides = GUIDES.filter((guide) =>
    matches(
      [
        guide.title,
        guide.intro,
        ...guide.keywords,
        ...guide.steps,
        ...(guide.avoid ?? []),
      ].join(" "),
    ),
  );
  const preparedness = PREPAREDNESS_TOPICS.filter((topic) =>
    matches([topic.title, topic.summary, ...topic.checklist].join(" ")),
  );
  return { guides, preparedness, blank: false };
}

export const OFFLINE_GUIDE_COUNT = GUIDES.length;
export const OFFLINE_PREPAREDNESS_COUNT = PREPAREDNESS_TOPICS.length;
