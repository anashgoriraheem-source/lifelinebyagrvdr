import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, ShieldAlert } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { LanguageOnboarding } from "@/components/LanguageOnboarding";

export const Route = createFileRoute("/")({ ssr: false, component: ChooseMode });

/**
 * The only page without navigation: a deliberate choice between the two
 * experiences. Each mode has its own dashboard, navigation and visual language.
 */
function ChooseMode() {
  return (
    <main id="main-content" tabIndex={-1} className="ll-choose">
      <div className="ll-choose-inner">
        <div className="ll-choose-brand">
          <BrandMark size={92} />
          <h1>Lifeline</h1>
          <p>Learn · Prepare · Excel</p>
        </div>

        <div className="ll-choose-grid">
          <section className="ll-choose-card" aria-labelledby="choose-learn">
            <span className="ll-choose-icon">
              <BookOpen aria-hidden="true" />
            </span>
            <h2 id="choose-learn">Learning mode</h2>
            <p>
              Medical literacy, first-aid education, safety awareness and practice assessments — in
              a calm, guided study space.
            </p>
            <Link to="/learn" className="ll-cta">
              Start learning <ArrowRight aria-hidden="true" />
            </Link>
          </section>

          <section className="ll-choose-card ll-choose-card--emergency" aria-labelledby="choose-emergency">
            <span className="ll-choose-icon">
              <ShieldAlert aria-hidden="true" />
            </span>
            <h2 id="choose-emergency">Emergency mode</h2>
            <p>
              A large press-and-hold SOS, your trusted contacts, location status and alarm controls.
              Built for speed and high contrast.
            </p>
            <Link to="/emergency" className="ll-cta">
              Open emergency <ArrowRight aria-hidden="true" />
            </Link>
          </section>
        </div>

        <div className="ll-choose-links">
          <Link to="/contacts">Emergency contacts</Link>
          <Link to="/account">Account &amp; privacy</Link>
          <a href="/offline.html">Offline page</a>
          <Link to="/terms">Medical terms</Link>
        </div>

        <div className="mt-6 text-left">
          <LanguageOnboarding />
        </div>

        <p className="ll-choose-foot">
          Lifeline is not an emergency service. Call your local emergency number first. Educational
          content does not replace professional medical advice.
        </p>
      </div>
    </main>
  );
}
