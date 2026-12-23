import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { ACADEMY_DOMAIN_COVERAGE, ACADEMY_DOMAINS, type AcademyDomain } from "@/data/academy/v3/domains";
import { searchAcademy } from "@/lib/academy";
import { domainProgress, weakDomains, type DomainProgress } from "@/lib/academyMastery";
import type { Academy2Profile } from "@/lib/academy2";
import { Bar, Chip, Empty, label, tx, type Lang } from "./ui";

interface Props {
  lang: Lang;
  profile: Academy2Profile;
  onOpenLesson: (lessonId: string) => void;
  onOpenEmergency: () => void;
}

function domainMatches(domainRecord: AcademyDomain, query: string): boolean {
  const haystack = [
    domainRecord.title.en,
    domainRecord.title.hi,
    domainRecord.subtitle.en,
    domainRecord.subtitle.hi,
    domainRecord.description.en,
    domainRecord.description.hi,
    ...domainRecord.planned.flatMap((topic) => [topic.en, topic.hi]),
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .every((word) => haystack.includes(word));
}

/**
 * The searchable knowledge library: all 34 domains with their published
 * lessons and honestly-labelled planned topics. Search also runs the shared
 * emergency classifier; urgent wording surfaces Emergency Mode first.
 */
export function LibraryView({ lang, profile, onOpenLesson, onOpenEmergency }: Props) {
  const [query, setQuery] = useState("");
  const trimmed = query.trim();
  const search = useMemo(() => (trimmed ? searchAcademy(trimmed) : null), [trimmed]);
  const weak = useMemo(() => weakDomains(profile, 3), [profile]);
  const progressByDomain = useMemo(() => {
    const map = new Map<string, DomainProgress>();
    for (const row of ACADEMY_DOMAIN_COVERAGE) {
      const progress = domainProgress(profile, row.domain.id);
      if (progress) map.set(row.domain.id, progress);
    }
    return map;
  }, [profile]);

  const visible = trimmed
    ? ACADEMY_DOMAINS.filter(
        (domainRecord) =>
          domainMatches(domainRecord, trimmed) ||
          (search?.hits.some((hit) => domainRecord.lessonIds.includes(hit.lesson.id)) ?? false),
      )
    : ACADEMY_DOMAINS;
  const lessonHits = search?.hits ?? [];

  return (
    <div className="la3-library">
      <header className="ac2-page-head">
        <h1>{label(lang, "library")}</h1>
        <p className="ac2-hint">
          {label(lang, "libraryDomains")} · {ACADEMY_DOMAIN_COVERAGE.filter((row) => row.state === "published").length}{" "}
          {lang === "hi" ? "प्रकाशित क्षेत्र" : "published domains"} · {label(lang, "educationalOnly")}
        </p>
      </header>

      <div className="la3-search">
        <label htmlFor="la3-library-q">{label(lang, "librarySearchLabel")}</label>
        <div className="la3-search-row">
          <Search aria-hidden="true" className="size-4" />
          <input
            id="la3-library-q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={label(lang, "librarySearchLabel")}
          />
        </div>
      </div>

      {search && search.triageLevel >= 2 && (
        <div className="la3-emergency-note" role="alert">
          <strong>{label(lang, "emergencyTitle")}</strong>
          <p>{label(lang, "emergencyBody")}</p>
          <div className="la3-emergency-actions">
            <a className="ac2-btn ac2-btn-danger" href="tel:112">
              {label(lang, "call112")}
            </a>
            <button type="button" className="ac2-btn" onClick={onOpenEmergency}>
              {label(lang, "emergencyNow")}
            </button>
          </div>
        </div>
      )}

      {weak.length > 0 && !trimmed && (
        <p className="ac2-hint">
          {label(lang, "weakDomainHint")}:{" "}
          {weak.map((row) => `${tx(lang, row.domain.title)} (${row.percent}%)`).join(" · ")}
        </p>
      )}

      {trimmed && lessonHits.length > 0 && (
        <section className="la3-lesson-hits" aria-label={label(lang, "lessons")}>
          <h2>
            <BookOpen aria-hidden="true" className="size-4" /> {label(lang, "lessons")}
          </h2>
          <ul>
            {lessonHits.map((hit) => (
              <li key={hit.lesson.id}>
                <button type="button" className="la3-lesson-hit" onClick={() => onOpenLesson(hit.lesson.id)}>
                  <span>{tx(lang, hit.lesson.title)}</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {visible.length === 0 ? (
        <Empty>{label(lang, "libraryNoResults")}</Empty>
      ) : (
        <div className="la3-domain-grid">
          {visible.map((domainRecord) => {
            const progress = progressByDomain.get(domainRecord.id);
            const row = ACADEMY_DOMAIN_COVERAGE.find((entry) => entry.domain.id === domainRecord.id);
            return (
              <article key={domainRecord.id} className="la3-domain-card" data-state={row?.state ?? "in-preparation"}>
                <div className="la3-domain-head">
                  <span className="la3-domain-index">{String(domainRecord.index).padStart(2, "0")}</span>
                  <div>
                    <h2>{tx(lang, domainRecord.title)}</h2>
                    <p className="ac2-hint">{tx(lang, domainRecord.subtitle)}</p>
                  </div>
                  {row?.state === "in-preparation" && <Chip tone="amber">{label(lang, "domainInPreparation")}</Chip>}
                </div>
                <p>{tx(lang, domainRecord.description)}</p>
                {progress && progress.lessons > 0 && (
                  <div className="la3-domain-progress">
                    <Bar value={progress.percent} label={tx(lang, domainRecord.title)} />
                    <span className="ac2-hint">
                      {progress.completed}/{progress.lessons} · {progress.percent}%
                    </span>
                  </div>
                )}
                {row && row.lessons.length > 0 && (
                  <ul className="la3-domain-lessons">
                    {row.lessons.map((lesson) => (
                      <li key={lesson.id}>
                        <button type="button" className="la3-lesson-link" onClick={() => onOpenLesson(lesson.id)}>
                          {tx(lang, lesson.title)} <ArrowRight aria-hidden="true" className="size-3.5" />
                        </button>
                        {progress && profile.completions[lesson.id]?.completedAt && (
                          <Chip tone="green">{label(lang, "lessonComplete")}</Chip>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {domainRecord.planned.length > 0 && (
                  <div className="la3-domain-planned">
                    <h3>{label(lang, "plannedNext")}</h3>
                    <ul>
                      {domainRecord.planned.map((topic, index) => (
                        <li key={index}>{tx(lang, topic)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
