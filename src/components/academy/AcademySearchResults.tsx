import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CircleHelp, Search, ShieldAlert } from "lucide-react";
import { academyModuleById, academyLevelById } from "@/data/academy";
import type { AcademySearchResult } from "@/lib/academy";
import { pick, uiText, type Lang } from "./shared";

interface Props {
  lang: Lang;
  result: AcademySearchResult;
  onSearch: (query: string) => void;
}

export function AcademySearchResults({ lang, result, onSearch }: Props) {
  const [query, setQuery] = useState(result.query);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) onSearch(trimmed);
  };
  const reasonKeys = {
    title: "reasonTitle",
    topic: "reasonTopic",
    term: "reasonTerm",
    summary: "reasonSummary",
    body: "reasonBody",
  } as const;

  return (
    <>
      <header className="ac-page-head">
        <span className="ll-eyebrow">
          <Search aria-hidden="true" className="size-3.5" />
          {uiText(lang, "searchHeading")}
        </span>
        <h1 className="ac-page-title">{uiText(lang, "searchHeading")}</h1>
        <form className="ac-search" role="search" onSubmit={submit}>
          <label className="ac-search-label" htmlFor="academy-search-again">
            {uiText(lang, "searchLabel")}
          </label>
          <div className="ac-search-row">
            <Search aria-hidden="true" className="ac-search-icon" />
            <input
              id="academy-search-again"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={uiText(lang, "searchPlaceholder")}
            />
            <button type="submit" className="ac-search-button">
              {uiText(lang, "searchButton")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </div>
        </form>
      </header>

      {result.triageLevel >= 2 && (
        <div className="ac-emergency ac-emergency--search" role="alert">
          <ShieldAlert aria-hidden="true" />
          <div>
            <strong>{uiText(lang, "emergencyTitle")}</strong>
            <p>{uiText(lang, "emergencyCopy")}</p>
            <div className="ac-emergency-actions">
              <Link to="/emergency" className="ac-emergency-link">
                {uiText(lang, "emergencyMode")} <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
              <Link to="/saath" className="ac-emergency-link ac-emergency-link--quiet">
                {uiText(lang, "saathNumbers")}
              </Link>
            </div>
          </div>
        </div>
      )}

      <section className="ll-section" aria-labelledby="ac-search-results">
        <div className="ll-section-head">
          <h2 id="ac-search-results" className="ll-section-title">
            <BookOpen aria-hidden="true" /> {uiText(lang, "searchHeading")}
          </h2>
          <span className="ac-muted">
            {uiText(lang, "resultsFor")} “{result.query}” · {result.hits.length}
          </span>
        </div>

        {result.hits.length === 0 ? (
          <div className="ac-empty-block">
            <p>{uiText(lang, "noResults")}</p>
            <div className="ac-search-actions">
              <Link to="/academy" search={{ view: "curriculum" }} className="ll-viewall">
                {uiText(lang, "browseCurriculum")} <ArrowRight aria-hidden="true" className="size-3.5" />
              </Link>
              <Link to="/academy" search={{ view: "tutor" }} className="ll-viewall">
                <CircleHelp aria-hidden="true" className="size-3.5" />{" "}
                {lang === "hi" ? "अकादमी ट्यूटर से पूछें" : "Ask the Academy Tutor"}
              </Link>
            </div>
          </div>
        ) : (
          <ul className="ac-results">
            {result.hits.map((hit) => {
              const module = academyModuleById(hit.lesson.moduleId);
              const level = module ? academyLevelById(module.level) : undefined;
              return (
                <li key={hit.lesson.id}>
                  <Link to="/academy" search={{ lesson: hit.lesson.id }} className="ac-result">
                    <span className="ac-result-top">
                      <span className="ac-result-title">{pick(lang, hit.lesson.title)}</span>
                      <span className="ac-tag">{uiText(lang, reasonKeys[hit.reason])}</span>
                    </span>
                    <span className="ac-result-snippet">{hit.snippet || pick(lang, hit.lesson.summary)}</span>
                    <span className="ac-result-meta">
                      {level ? pick(lang, level.title) : ""}
                      {module ? ` · ${pick(lang, module.title)}` : ""} · {hit.lesson.readingMinutes}{" "}
                      {uiText(lang, "readingTime")}
                    </span>
                    <span className="ac-result-cta">
                      {uiText(lang, "startLesson")} <ArrowRight aria-hidden="true" className="size-4" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <p className="ac-disclaimer">{uiText(lang, "educationNotice")}</p>
    </>
  );
}
