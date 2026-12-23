import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  Cross,
  HeartPulse,
  HelpCircle,
  MapPin,
  Phone,
  ShieldAlert,
  Siren,
  TriangleAlert,
  Users,
} from "lucide-react";
import { GUIDES, type Guide } from "@/lib/firstAid";
import { label, type Lang } from "./ui";

/**
 * The Academy's Emergency view (reference composite, bottom right).
 *
 * Safety rules that override the reference art:
 *  - the SOS control is a plain `tel:` link to 112 (India's emergency number),
 *    shown before any decoration, and 108 is named as the ambulance line;
 *  - every row opens first-aid steps with "Call 112" at the top;
 *  - nothing is dialled, texted or notified automatically and the copy never
 *    claims anyone was alerted or that help is on the way;
 *  - location is requested only when "Your Location" is tapped, and it is
 *    displayed for reading to the operator, never sent.
 */

interface Row {
  id: string;
  title: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  icon: typeof Siren;
  guides: string[];
}

const ROWS: Row[] = [
  {
    id: "medical",
    title: { en: "Medical Emergency", hi: "चिकित्सीय आपातकाल" },
    subtitle: { en: "(Serious condition)", hi: "(गंभीर स्थिति)" },
    icon: Siren,
    guides: ["unconscious", "breathing"],
  },
  {
    id: "accident",
    title: { en: "Accident / Injury", hi: "दुर्घटना / चोट" },
    subtitle: { en: "(Immediate help)", hi: "(तुरंत मदद)" },
    icon: TriangleAlert,
    guides: ["bleeding", "fracture"],
  },
  {
    id: "heart",
    title: { en: "Heart Attack / Stroke", hi: "हार्ट अटैक / स्ट्रोक" },
    subtitle: { en: "(Emergency support)", hi: "(आपातकालीन सहायता)" },
    icon: HeartPulse,
    guides: ["chest-pain", "stroke"],
  },
  {
    id: "other",
    title: { en: "Other Emergency", hi: "अन्य आपातकाल" },
    subtitle: { en: "(Get assistance)", hi: "(सहायता पाएँ)" },
    icon: HelpCircle,
    guides: [],
  },
];

function guideById(id: string): Guide | undefined {
  return GUIDES.find((guide) => guide.id === id);
}

/** An original, abstract night-street scene — no photograph, no third-party art. */
function StreetScene() {
  return (
    <svg className="lae-scene-art" viewBox="0 0 900 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="lae-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a0208" />
          <stop offset="0.6" stopColor="#12020a" />
          <stop offset="1" stopColor="#070003" />
        </linearGradient>
        <radialGradient id="lae-red" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff2b3f" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff2b3f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lae-blue" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#3aa0ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#3aa0ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="900" height="420" fill="url(#lae-sky)" />
      <g fill="#170310" opacity="0.95">
        <rect x="0" y="120" width="150" height="210" />
        <rect x="160" y="86" width="120" height="244" />
        <rect x="620" y="104" width="130" height="226" />
        <rect x="760" y="140" width="140" height="190" />
      </g>
      <g fill="#f9a63a" opacity="0.35">
        {Array.from({ length: 22 }, (_, i) => (
          <rect key={i} x={12 + (i % 11) * 78} y={150 + Math.floor(i / 11) * 54} width="14" height="20" rx="2" />
        ))}
      </g>
      <ellipse cx="360" cy="250" rx="190" ry="120" fill="url(#lae-red)" />
      <ellipse cx="620" cy="270" rx="150" ry="100" fill="url(#lae-blue)" />
      <g fill="#0d0206">
        <rect x="240" y="250" width="230" height="86" rx="18" />
        <rect x="330" y="214" width="120" height="52" rx="14" />
        <rect x="470" y="262" width="120" height="74" rx="14" />
        <circle cx="292" cy="344" r="24" />
        <circle cx="420" cy="344" r="24" />
        <circle cx="520" cy="342" r="20" />
      </g>
      <g fill="#f0091f" opacity="0.85">
        <rect x="300" y="276" width="54" height="10" rx="5" />
        <rect x="322" y="254" width="10" height="54" rx="5" />
      </g>
      <path d="M0 360h900v60H0z" fill="#0a0205" />
      <path d="M0 384h900" stroke="#ff8a1f" strokeOpacity="0.25" strokeWidth="3" strokeDasharray="40 34" />
    </svg>
  );
}

interface Props {
  lang: Lang;
}

export function EmergencyView({ lang }: Props) {
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [fix, setFix] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [fixState, setFixState] = useState<"idle" | "loading" | "denied" | "unavailable" | "error">("idle");

  const L = (en: string, hi: string) => (lang === "hi" ? hi : en);

  const requestLocation = () => {
    if (!("geolocation" in navigator)) {
      setFixState("unavailable");
      return;
    }
    setFixState("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFix({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setFixState("idle");
      },
      (error) => {
        setFixState(error.code === error.PERMISSION_DENIED ? "denied" : "error");
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 0 },
    );
  };

  return (
    <section className="lae" aria-labelledby="lae-title">
      <header className="lae-head">
        <span className="lae-cross" aria-hidden="true">
          <Cross className="size-5" />
        </span>
        <div>
          <h1 id="lae-title">
            Lifeline <span>Emergency</span>
          </h1>
          <p>{L("In an emergency? We're here to help.", "आपातकाल में? हम मदद के लिए यहाँ हैं।")}</p>
        </div>
        <span className="lae-status">
          <span className="lae-dot" aria-hidden="true" />
          {L("Nothing is sent automatically.", "कुछ भी अपने आप नहीं भेजा जाता।")}
        </span>
      </header>

      <div className="lae-panel">
        <div className="lae-scene" aria-hidden="true">
          <StreetScene />
        </div>

        <div className="lae-sos-wrap">
          <a className="lae-sos" href="tel:112" aria-label={L("Call 112 now", "अभी 112 पर कॉल करें")}>
            <span className="lae-sos-rings" aria-hidden="true" />
            <Phone aria-hidden="true" className="size-6" />
            <strong>SOS</strong>
            <span>{L("Tap to call emergency services", "आपातकालीन सेवा को कॉल करने के लिए टैप करें")}</span>
          </a>
          <p className="lae-sos-line">
            {L("Emergency", "आपातकाल")}:{" "}
            <a href="tel:112">112</a> · {L("Ambulance", "एम्बुलेंस")}: <a href="tel:108">108</a>
          </p>
          <p className="lae-sos-note">
            {L(
              "This opens your phone's dialler. Lifeline cannot confirm that a call connected.",
              "यह आपके फ़ोन का डायलर खोलता है। लाइफलाइन पुष्टि नहीं कर सकती कि कॉल जुड़ा।",
            )}
          </p>
        </div>

        <ul className="lae-rows">
          {ROWS.map((row) => {
            const Icon = row.icon;
            const open = openRow === row.id;
            return (
              <li key={row.id} data-open={open || undefined}>
                <button
                  type="button"
                  className="lae-row"
                  aria-expanded={open}
                  onClick={() => setOpenRow(open ? null : row.id)}
                >
                  <span className="lae-row-icon" aria-hidden="true">
                    <Icon className="size-4" />
                  </span>
                  <span className="lae-row-copy">
                    <strong>{lang === "hi" ? row.title.hi : row.title.en}</strong>
                    <small>{lang === "hi" ? row.subtitle.hi : row.subtitle.en}</small>
                  </span>
                  <ChevronDown aria-hidden="true" className="size-4 lae-row-chevron" />
                </button>

                {open && (
                  <div className="lae-steps">
                    <a className="lae-call" href="tel:112">
                      <Phone aria-hidden="true" className="size-4" />
                      {L("Call 112 now", "अभी 112 पर कॉल करें")}
                    </a>
                    {row.guides.length > 0 ? (
                      row.guides.map((guideId) => {
                        const guide = guideById(guideId);
                        if (!guide) return null;
                        return (
                          <div key={guideId} className="lae-guide">
                            <strong>{guide.title}</strong>
                            <ol>
                              {guide.steps.slice(0, 4).map((step) => (
                                <li key={step}>{step}</li>
                              ))}
                            </ol>
                            <a className="lae-more" href={`/assistant?guide=${guide.id}`}>
                              {L("Open the full guide", "पूरी गाइड खोलें")}
                            </a>
                          </div>
                        );
                      })
                    ) : (
                      <p className="lae-guide-note">
                        {L(
                          "Call 112 first. Then open the first-aid guide for your situation, or add a trusted contact so you can reach them quickly.",
                          "पहले 112 पर कॉल करें। फिर अपनी स्थिति के लिए प्राथमिक चिकित्सा गाइड खोलें, या भरोसेमंद संपर्क जोड़ें।",
                        )}
                      </p>
                    )}
                    <p className="lae-guide-note">
                      {L(
                        "These guides are education, not certified first-aid training. Call 112 and follow the operator.",
                        "ये गाइड शिक्षा हैं, प्रमाणित प्राथमिक चिकित्सा प्रशिक्षण नहीं। 112 पर कॉल करें और ऑपरेटर का पालन करें।",
                      )}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="lae-strip">
          <Link to="/contacts" className="lae-strip-item">
            <Users aria-hidden="true" className="size-4" />
            <span>{L("Emergency Contacts", "आपातकालीन संपर्क")}</span>
          </Link>
          <button type="button" className="lae-strip-item" onClick={requestLocation}>
            <MapPin aria-hidden="true" className="size-4" />
            <span>{L("Your Location", "आपकी लोकेशन")}</span>
          </button>
          <Link to="/guide" className="lae-strip-item">
            <HelpCircle aria-hidden="true" className="size-4" />
            <span>{L("Help Guide", "सहायता गाइड")}</span>
          </Link>
        </div>

        {(fixState !== "idle" || fix) && (
          <p className="lae-location" role="status">
            {fixState === "idle" && fix ? (
              <>
                {fix.lat.toFixed(5)}, {fix.lng.toFixed(5)} · ±{Math.round(fix.accuracy)} m —{" "}
                {L(
                  "shown on this screen only so you can read it to the operator. Nothing is sent.",
                  "केवल इस स्क्रीन पर, ताकि आप ऑपरेटर को बता सकें। कुछ भी नहीं भेजा जाता।",
                )}
              </>
            ) : fixState === "loading" ? (
              L("Requesting your location…", "आपकी लोकेशन माँगी जा रही है…")
            ) : fixState === "denied" ? (
              L("Location permission was denied.", "लोकेशन अनुमति अस्वीकृत हुई।")
            ) : fixState === "unavailable" ? (
              L("This browser cannot share a location.", "यह ब्राउज़र लोकेशन नहीं दे सकता।")
            ) : (
              L("No location fix was available.", "कोई लोकेशन नहीं मिली।")
            )}
          </p>
        )}
      </div>

      <footer className="lae-foot">
        <span className="lae-foot-pulse" aria-hidden="true">
          <svg viewBox="0 0 240 30" preserveAspectRatio="none" focusable="false">
            <path
              d="M0 15h64l8-9 9 18 9-22 10 26 9-18 7 6h44l7-6 7 12 7-15 8 19 7-10h44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <strong>{L("Stay calm. Call 112 now.", "शांत रहें। अभी 112 पर कॉल करें।")}</strong>
      </footer>

      <div className="lae-hub">
        <p>
          {L(
            "No one is alerted automatically. Lifeline does not detect emergencies, call, text or notify anyone on its own.",
            "किसी को अपने आप सूचित नहीं किया जाता। लाइफलाइन स्वयं आपातकाल नहीं पहचानती, कॉल, संदेश या सूचना नहीं भेजती।",
          )}
        </p>
        <Link to="/emergency" className="lah-btn lah-btn-ghost">
          <ShieldAlert aria-hidden="true" className="size-4" />
          {L("Open Emergency Mode (press-and-hold SOS)", "आपातकालीन मोड खोलें (SOS दबाकर रखें)")}
        </Link>
      </div>
    </section>
  );
}
