import { useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { b, type Bi } from "@/data/academy";
import type { Academy2Profile } from "@/lib/academy2";
import { answerAcademyTutor, type AcademyTutorAnswer } from "@/lib/academyTutor";
import { telHref } from "@/lib/sos";
import { emergencyNumbers } from "@/lib/store";
import { useApp } from "@/hooks/useApp";
import { LifeySay } from "./Lifey";
import { Chip, label, tx, type Lang } from "./ui";

interface Props {
  lang: Lang;
  profile: Academy2Profile;
  lessonId?: string;
  onOpenLesson: (lessonId: string) => void;
  onBack: () => void;
}

interface Entry {
  id: number;
  question: string;
  answer: AcademyTutorAnswer;
}

function EmergencyPanel({
  lang,
  dialNumber,
  tone,
}: {
  lang: Lang;
  dialNumber: string;
  tone: "alert" | "note";
}) {
  return (
    <div className="ac2-tutor-emergency" role={tone}>
      <ShieldAlert aria-hidden="true" className="size-5" />
      <div>
        <strong>{label(lang, "emergencyTitle")}</strong>
        <p>{label(lang, "emergencyBody")}</p>
        <div className="ac2-tutor-actions">
          <Link to="/emergency" className="ac2-btn ac2-btn-danger">
            {label(lang, "tutorEmergencyOpen")}
          </Link>
          <Link to="/saath" className="ac2-btn">
            {label(lang, "tutorEmergencyNumbers")}
          </Link>
          <a href={telHref(dialNumber)} className="ac2-btn ac2-btn-danger">
            {label(lang, "tutorEmergencyCall")} {dialNumber}
          </a>
        </div>
      </div>
    </div>
  );
}

function AnswerCard({
  lang,
  answer,
  dialNumber,
  onOpenLesson,
  onAsk,
}: {
  lang: Lang;
  answer: AcademyTutorAnswer;
  dialNumber: string;
  onOpenLesson: (lessonId: string) => void;
  onAsk: (query: string) => void;
}) {
  if (answer.emergency) {
    return (
      <div className="ac2-tutor-answer ac2-tutor-answer--emergency">
        <EmergencyPanel lang={lang} dialNumber={dialNumber} tone="alert" />
        <h2>{tx(lang, answer.title)}</h2>
        {answer.paragraphs.map((paragraph, index) => (
          <p key={index}>{tx(lang, paragraph)}</p>
        ))}
      </div>
    );
  }

  return (
    <article className="ac2-tutor-answer">
      {answer.emergencyNotice && <EmergencyPanel lang={lang} dialNumber={dialNumber} tone="note" />}
      <header className="ac2-tutor-answer-head">
        <Sparkles aria-hidden="true" className="size-4" />
        <h2>{tx(lang, answer.title)}</h2>
      </header>
      {answer.paragraphs.map((paragraph, index) => (
        <p key={index}>{tx(lang, paragraph)}</p>
      ))}
      {answer.terms.length > 0 && (
        <div className="ac2-tutor-terms">
          <h3>{label(lang, "tutorTerms")}</h3>
          <ul>
            {answer.terms.map((term, index) => (
              <li key={index}>
                <strong>{tx(lang, term.term)}</strong>
                <span>{tx(lang, term.meaning)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {answer.lessons.length > 0 && (
        <div className="ac2-tutor-lessons">
          {answer.lessons.map((ref) => (
            <button
              key={ref.lessonId}
              type="button"
              className="ac2-tutor-lesson"
              onClick={() => onOpenLesson(ref.lessonId)}
            >
              <span>
                <strong>{tx(lang, ref.title)}</strong>
                <em>{tx(lang, ref.reason)}</em>
              </span>
              <span className="ac2-tutor-lesson-cta">
                {label(lang, "tutorOpenLesson")} <ArrowRight aria-hidden="true" className="size-4" />
              </span>
            </button>
          ))}
        </div>
      )}
      {answer.followUps.length > 0 && (
        <div className="ac2-tutor-followups" role="group" aria-label={label(lang, "tutorSuggested")}>
          {answer.followUps.map((item, index) => (
            <button
              key={index}
              type="button"
              className="ac2-tutor-chip"
              onClick={() => onAsk(item.query)}
            >
              {tx(lang, item.label)}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

/**
 * Learning-only Academy tutor. It is a distinct view inside `/academy` and does
 * not link into the emergency assistant. Every answer comes from the on-device
 * lesson text and dictionary; the tutor never changes XP, streaks or progress.
 */
export function TutorView({ lang, profile, lessonId, onOpenLesson, onBack }: Props) {
  const emergency = useApp(emergencyNumbers);
  const dialNumber = emergency.general || "112";
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [contextLessonId, setContextLessonId] = useState<string | undefined>(lessonId);
  const seq = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo<{ label: Bi; query: string }[]>(
    () => [
      { label: b("What is the heart?", "हृदय क्या है?"), query: "what is the heart" },
      {
        label: b("Heart attack warning signs", "हृदयाघात के चेतावनी संकेत"),
        query: "heart attack warning signs",
      },
      { label: b("What should I revise?", "मुझे क्या दोहराना चाहिए?"), query: "what should I revise" },
      {
        label: b("Explain blood pressure simply", "रक्तचाप को सरल भाषा में समझाएँ"),
        query: "explain blood pressure simply",
      },
    ],
    [],
  );

  const ask = (raw: string) => {
    const question = raw.trim();
    if (!question) return;
    const answer = answerAcademyTutor(question, {
      lessonId: contextLessonId,
      profile,
      now: new Date(),
    });
    const nextContext = answer.lessons[0]?.lessonId;
    if (nextContext) setContextLessonId(nextContext);
    seq.current += 1;
    const id = seq.current;
    setEntries((previous) => [...previous, { id, question, answer }]);
    setQuery("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(query);
  };

  return (
    <div className="ac2-tutor">
      <nav className="ac2-breadcrumb" aria-label={label(lang, "dashboard")}>
        <button type="button" className="ac2-link" onClick={onBack}>
          <ArrowLeft aria-hidden="true" className="size-4" /> {label(lang, "dashboard")}
        </button>
      </nav>

      <header className="ac2-page-head la-page-head-rich">
        <div>
          <Chip tone="gold">
            <Stethoscope aria-hidden="true" className="size-3.5" /> {label(lang, "academyTutor")}
          </Chip>
          <h1>{label(lang, "tutorTitle")}</h1>
          <p className="ac2-hint">{label(lang, "tutorIntro")}</p>
        </div>
      </header>

      <div className="la-page-guide">
        <LifeySay lang={lang} mood="teaching" size={104} text={label(lang, "tutorSeparateNote")} />
      </div>

      <form className="ac2-tutor-form" role="search" onSubmit={submit}>
        <div className="ac2-search">
          <Search aria-hidden="true" className="size-4" />
          <input
            ref={inputRef}
            id="academy-tutor-question"
            type="search"
            value={query}
            placeholder={label(lang, "tutorPlaceholder")}
            aria-label={label(lang, "tutorAskLabel")}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <button type="submit" className="ac2-btn ac2-btn-primary" disabled={!query.trim()}>
          <Sparkles aria-hidden="true" className="size-4" /> {label(lang, "tutorAsk")}
        </button>
      </form>

      {entries.length === 0 ? (
        <section className="ac2-tutor-empty" aria-labelledby="ac2-tutor-suggest-title">
          <h2 id="ac2-tutor-suggest-title">{label(lang, "tutorSuggested")}</h2>
          <div className="ac2-tutor-followups">
            {suggestions.map((item) => (
              <button
                key={item.query}
                type="button"
                className="ac2-tutor-chip"
                onClick={() => ask(item.query)}
              >
                {tx(lang, item.label)}
              </button>
            ))}
          </div>
          <p className="ac2-hint">{label(lang, "tutorNotSaved")}</p>
        </section>
      ) : (
        <div className="ac2-tutor-thread" role="log" aria-live="polite">
          {entries.map((entry) => (
            <section key={entry.id} className="ac2-tutor-turn">
              <p className="ac2-tutor-question">
                <span>{label(lang, "tutorYou")}</span> {entry.question}
              </p>
              <AnswerCard
                lang={lang}
                answer={entry.answer}
                dialNumber={dialNumber}
                onOpenLesson={onOpenLesson}
                onAsk={ask}
              />
            </section>
          ))}
          <div className="ac2-tutor-thread-foot">
            <button type="button" className="ac2-btn" onClick={() => setEntries([])}>
              {label(lang, "tutorClear")}
            </button>
            <p className="ac2-hint">{label(lang, "tutorNotSaved")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
