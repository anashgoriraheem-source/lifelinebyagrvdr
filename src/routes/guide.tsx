import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bone,
  BookOpen,
  Brain,
  ChevronRight,
  Cookie,
  Droplets,
  Flame,
  Hand,
  HeartPulse,
  Info,
  Search,
  ShieldAlert,
  Skull,
  Thermometer,
  Wind,
  Zap,
} from "lucide-react";
import { CALL_FIRST_COUNT, GUIDE_TOPICS } from "@/data/fieldGuide";

export const Route = createFileRoute("/guide")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Field guide · Lifeline" },
      {
        name: "description",
        content:
          "Browse Lifeline's first-aid field guide: real step-by-step topics with the call-first ones marked.",
      },
      { property: "og:title", content: "Field guide · Lifeline" },
      {
        property: "og:description",
        content:
          "Browse Lifeline's first-aid field guide: real step-by-step topics with the call-first ones marked.",
      },
    ],
  }),
  component: GuidePage,
});

const POPULAR_IDS = ["cpr", "choking", "bleeding", "burns", "stroke", "heat"];

const ICONS: Record<string, typeof BookOpen> = {
  cpr: HeartPulse,
  choking: Wind,
  allergy: Hand,
  "chest-pain": HeartPulse,
  stroke: Brain,
  breathing: Wind,
  poisoning: Skull,
  bleeding: Droplets,
  burns: Flame,
  fall: Bone,
  fainting: Activity,
  seizure: Brain,
  shock: Zap,
  "low-sugar": Cookie,
  "high-sugar": Cookie,
  "high-bp": Activity,
  "heart-racing": HeartPulse,
  heat: Thermometer,
};

/**
 * Field guide (design reference page 4).
 *
 * The catalogue is built from the guides the app already ships — the numbers
 * are counted, not invented. Every row opens the real guide in the assistant.
 */
function GuidePage() {
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return GUIDE_TOPICS.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  const popular = useMemo(
    () => POPULAR_IDS.map((id) => GUIDE_TOPICS.find((t) => t.id === id)).filter(Boolean),
    [],
  );

  return (
    <main id="main-content" tabIndex={-1} className="ll-learn">
      <div className="ll-shell">
        <section className="ll-guide-hero" aria-labelledby="guide-title">
          <div>
            <p className="ll-guide-meta">
              {GUIDE_TOPICS.length} topics <i aria-hidden="true" /> {CALL_FIRST_COUNT} call first
            </p>
            <h1 id="guide-title">
              First Aid,
              <span>Made Simple</span>
            </h1>
            <p>
              Clear, step-by-step guidance for the moments that matter. Every topic is the same
              guide used in the offline field reference.
            </p>
          </div>
          <div className="ll-guide-art" aria-hidden="true">
            <img src="/brand/learn-guide.png" alt="" />
          </div>
        </section>

        <div className="ll-search" role="search">
          <Search aria-hidden="true" className="size-5 shrink-0 text-[#f6b81e]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics — CPR, burns, choking…"
            aria-label="Search first-aid topics"
          />
          <button
            type="button"
            aria-label="Search"
            onClick={() => {
              const first = matches[0];
              if (first) window.location.href = `/assistant?guide=${first.id}`;
            }}
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>

        {query.trim() && (
          <div className="ll-panel mt-4" aria-live="polite">
            <h2>Results for “{query.trim()}”</h2>
            <div className="mt-3 grid gap-2">
              {matches.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No catalogued topic matches that word. Try “CPR”, “bleeding” or “heat”.
                </p>
              )}
              {matches.map((topic) => (
                <a
                  key={topic.id}
                  href={`/assistant?guide=${topic.id}`}
                  className="flex min-h-11 items-center gap-3 rounded-xl border border-[color:var(--ll-line)] px-3 text-sm font-semibold"
                >
                  <BookOpen aria-hidden="true" className="size-4 text-[#f6b81e]" />
                  {topic.title}
                  <ChevronRight aria-hidden="true" className="ms-auto size-4 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>
        )}

        <section className="ll-section" aria-labelledby="popular-title">
          <div className="ll-section-head">
            <h2 id="popular-title" className="ll-section-title">
              <Flame aria-hidden="true" /> Popular topics
            </h2>
            <span className="ll-guide-meta">{GUIDE_TOPICS.length} total</span>
          </div>
          <div className="ll-topics">
            {popular.map((topic) => {
              if (!topic) return null;
              const Icon = ICONS[topic.id] ?? BookOpen;
              return (
                <a key={topic.id} href={`/assistant?guide=${topic.id}`} className="ll-topic">
                  <span className="ll-topic-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <span>
                    <span className="ll-topic-name">
                      {topic.title} <ArrowRight aria-hidden="true" />
                    </span>
                    <span className="ll-topic-sub">
                      {topic.steps} steps{topic.call === "always" ? " · Call first" : ""}
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        <section className="ll-section" aria-labelledby="all-title">
          <div className="ll-section-head">
            <h2 id="all-title" className="ll-section-title">
              <BookOpen aria-hidden="true" /> All guides
            </h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {GUIDE_TOPICS.map((topic) => {
              const Icon = ICONS[topic.id] ?? BookOpen;
              return (
                <a
                  key={topic.id}
                  href={`/assistant?guide=${topic.id}`}
                  className="ll-topic"
                  style={{ minHeight: 66 }}
                >
                  <span className="ll-topic-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="ll-topic-name">{topic.title}</span>
                    <span className="ll-topic-sub">
                      {topic.steps} steps
                      {topic.call === "always" ? " · Call emergency first" : ""}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="ms-auto size-4 shrink-0 text-muted-foreground"
                  />
                </a>
              );
            })}
          </div>
        </section>

        <div className="ll-tip" role="note">
          <Info aria-hidden="true" />
          <span>
            <strong>Call first when it matters</strong>
            <em>
              {CALL_FIRST_COUNT} of these guides tell you to call your local emergency number before
              anything else. A guide is a reminder — it cannot call anyone for you.
            </em>
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/emergency" className="ll-cta ll-cta--outline">
            <ShieldAlert aria-hidden="true" /> Emergency actions
          </Link>
          <Link to="/learn" className="ll-viewall">
            Back to learning
          </Link>
        </div>
      </div>
    </main>
  );
}
