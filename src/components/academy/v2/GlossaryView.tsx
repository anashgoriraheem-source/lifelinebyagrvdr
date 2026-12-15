import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { GLOSSARY, searchGlossary, type GlossaryEntry } from "@/lib/academyGlossary";
import { LifeySay } from "./Lifey";
import { MedicalArt } from "./MedicalArt";
import { Chip, Empty, label, type Lang } from "./ui";

interface Props {
  lang: Lang;
  initialQuery?: string;
}

export function GlossaryView({ lang, initialQuery = "" }: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [system, setSystem] = useState<string>("all");

  const systems = useMemo(
    () => Array.from(new Set(GLOSSARY.map((entry) => entry.system[lang]))).sort((a, b) => a.localeCompare(b)),
    [lang],
  );

  const results = useMemo(() => {
    const base: GlossaryEntry[] = query.trim() ? searchGlossary(query, 60) : GLOSSARY;
    return system === "all" ? base : base.filter((entry) => entry.system[lang] === system);
  }, [query, system, lang]);

  return (
    <div className="ac2-glossary">
      <header className="ac2-page-head la-page-head-rich">
        <div>
          <h1>{label(lang, "glossary")}</h1>
          <p className="ac2-hint">
            {GLOSSARY.length} {lang === "hi" ? "शब्द" : "terms"} ·{" "}
            {lang === "hi"
              ? "हर शब्द सरल भाषा में, अंग्रेज़ी और हिन्दी दोनों में।"
              : "Every term in plain language, in English and Hindi."}
          </p>
        </div>
        <div className="la-page-head-art" aria-hidden="true">
          <MedicalArt topic="lab" />
        </div>
      </header>

      <div className="la-page-guide">
        <LifeySay lang={lang} mood="teaching" size={104} text={label(lang, "lifeyLessonHint")} />
      </div>

      <div className="ac2-search">
        <Search aria-hidden="true" className="size-4" />
        <input
          type="search"
          value={query}
          placeholder={label(lang, "searchGlossary")}
          aria-label={label(lang, "searchGlossary")}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="ac2-filters" role="group" aria-label={label(lang, "allSystems")}>
        <button type="button" aria-pressed={system === "all"} onClick={() => setSystem("all")}>
          {label(lang, "allSystems")}
        </button>
        {systems.map((name) => (
          <button key={name} type="button" aria-pressed={system === name} onClick={() => setSystem(name)}>
            {name}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <Empty>{label(lang, "noGlossaryResults")}</Empty>
      ) : (
        <ul className="ac2-glossary-list">
          {results.map((entry) => (
            <li key={entry.id}>
              <div className="ac2-glossary-head">
                <h2>{entry.term[lang]}</h2>
                <span className="ac2-glossary-other">{entry.term[lang === "en" ? "hi" : "en"]}</span>
                {entry.pronunciation && (
                  <span className="ac2-glossary-pron">{entry.pronunciation[lang]}</span>
                )}
              </div>
              <p>{entry.meaning[lang]}</p>
              {entry.example && (
                <p className="ac2-glossary-example">
                  <span>{lang === "hi" ? "उदाहरण" : "Example"}:</span> {entry.example[lang]}
                </p>
              )}
              <div className="ac2-glossary-foot">
                <Chip tone="blue">{entry.system[lang]}</Chip>
                {entry.related.length > 0 && (
                  <span className="ac2-hint">
                    {lang === "hi" ? "संबंधित" : "Related"}:{" "}
                    {entry.related.map((related, index) => (
                      <button
                        key={related}
                        type="button"
                        className="ac2-link"
                        onClick={() => setQuery(related)}
                      >
                        {related}
                        {index < entry.related.length - 1 ? ", " : ""}
                      </button>
                    ))}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
