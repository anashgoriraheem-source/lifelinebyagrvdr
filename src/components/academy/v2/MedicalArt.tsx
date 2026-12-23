import { useId, type ReactNode } from "react";

/**
 * Topic-specific medical illustration plates for the academy.
 *
 * Every plate is original inline SVG: no raster assets, no network requests,
 * crisp at any size and themed from the crimson / gold palette. Each lesson
 * maps to the plate of its actual subject, so the heart lesson shows a heart,
 * the stroke lesson a brain and the first-aid lesson a first-aid scene — the
 * same decorative plate is never reused for unrelated topics.
 */

export type ArtTopic =
  | "heart"
  | "brain"
  | "lungs"
  | "cells"
  | "immune"
  | "body"
  | "firstaid"
  | "cpr"
  | "emergency"
  | "infection"
  | "medicine"
  | "mental"
  | "child"
  | "environment"
  | "evidence"
  | "lab"
  | "vitals"
  | "publichealth"
  | "poison";

const LESSON_TOPICS: Record<string, ArtTopic> = {
  "heart-attack-angina": "heart",
  stroke: "brain",
  asthma: "lungs",
  "diabetes-hypoglycaemia": "vitals",
  seizures: "brain",
  sepsis: "infection",
  "dengue-malaria-fever": "environment",
  "cells-tissues": "cells",
  "heart-circulation": "heart",
  "infection-basics": "infection",
  "immune-response": "immune",
  "evidence-literacy": "evidence",
  "emergency-recognition": "emergency",
  "first-aid-foundations": "firstaid",
  "heat-illness": "environment",
  "scenario-collapse": "emergency",
  "public-health": "publichealth",
  "cpr-choking": "cpr",
  "severe-bleeding-burns": "firstaid",
  "body-organisation": "body",
  "vital-signs": "vitals",
  "blood-pressure": "vitals",
  "medication-safety": "medicine",
  "health-myths": "evidence",
  "depression-anxiety": "mental",
  "medical-tests": "lab",
  poisoning: "poison",
  "child-fever": "child",
  "scene-safety-calling": "emergency",
  "supporting-distress": "mental",
  "flood-water-safety": "environment",
  "fire-smoke-safety": "environment",
  "household-disaster-preparedness": "publichealth",
  "ethics-consent": "evidence",
  "medicine-and-evidence": "evidence",
  "anatomy-directions-planes": "body",
  "homeostasis-and-feedback": "vitals",
  "inside-the-cell": "cells",
  "genes-inheritance-and-risk": "cells",
  "heart-structure-and-ecg": "heart",
  "how-breathing-works": "lungs",
  "nervous-system-map": "brain",
  "digestive-journey": "body",
  "kidney-filtration": "vitals",
  "thyroid-explained": "vitals",
  "blood-cells-and-groups": "immune",
  "vaccines-how-they-protect": "immune",
  "bacteria-viruses-fungi": "infection",
  "bones-joints-and-muscles": "body",
  "skin-barrier-and-wounds": "firstaid",
  "sensory-organs": "brain",
  "puberty-menstrual-health": "child",
  "pregnancy-warning-signs": "child",
  "ageing-falls-and-frailty": "body",
  "emergency-abcde-awareness": "emergency",
  "shock-and-severe-allergy": "emergency",
  "fractures-and-head-injury": "firstaid",
  "food-nutrients-and-labels": "body",
  "how-medicines-work": "medicine",
  "antibiotics-and-resistance": "medicine",
  "understanding-lab-reports": "lab",
  "healthcare-system-and-teams": "publichealth",
  "cancer-basics-and-screening": "cells",
  "evaluating-health-claims": "evidence",
};

const WORLD_TOPICS: Record<string, ArtTopic> = {
  body: "body",
  "medical-science": "cells",
  "emergency-recognition": "emergency",
  "first-aid": "firstaid",
  "major-emergencies": "heart",
  "common-diseases": "infection",
  "public-health": "publichealth",
  "environment-disaster": "environment",
  medicines: "medicine",
  "mental-health": "mental",
  "special-populations": "child",
  challenge: "cpr",
};

const ORGAN_TOPICS: Record<string, ArtTopic> = {
  heart: "heart",
  aorta: "heart",
  lungs: "lungs",
  airway: "lungs",
  brain: "brain",
  "spinal-cord": "brain",
  stomach: "body",
  liver: "body",
  intestines: "body",
  kidneys: "vitals",
  spine: "body",
  shoulder: "body",
  "hip-knee": "body",
  thyroid: "vitals",
  pancreas: "vitals",
  spleen: "immune",
  "lymph-nodes": "immune",
  skin: "firstaid",
  eyes: "brain",
  ears: "brain",
  bladder: "vitals",
  gallbladder: "body",
};

export function artTopicForLesson(lessonId: string | undefined, worldId?: string): ArtTopic {
  if (lessonId && LESSON_TOPICS[lessonId]) return LESSON_TOPICS[lessonId];
  if (worldId && WORLD_TOPICS[worldId]) return WORLD_TOPICS[worldId];
  return "body";
}

export function artTopicForOrgan(organId: string, systemId?: string): ArtTopic {
  if (ORGAN_TOPICS[organId]) return ORGAN_TOPICS[organId];
  if (systemId === "cardiovascular") return "heart";
  if (systemId === "respiratory") return "lungs";
  if (systemId === "nervous") return "brain";
  if (systemId === "immune") return "immune";
  if (systemId === "musculoskeletal") return "body";
  return "body";
}

interface Props {
  topic: ArtTopic;
  className?: string;
  /** When provided the plate is announced as an image; otherwise decorative. */
  title?: string;
}

export function MedicalArt({ topic, className, title }: Props) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const bg = `la-art-bg-${uid}`;
  const hot = `la-art-hot-${uid}`;
  const gold = `la-art-gold-${uid}`;
  const cool = `la-art-cool-${uid}`;

  return (
    <svg
      className={`la-art${className ? ` ${className}` : ""}`}
      data-topic={topic}
      viewBox="0 0 240 180"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id={bg} cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor="#3a1420" />
          <stop offset="55%" stopColor="#1c0b11" />
          <stop offset="100%" stopColor="#0e0508" />
        </radialGradient>
        <linearGradient id={hot} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef5566" />
          <stop offset="55%" stopColor="#b91f35" />
          <stop offset="100%" stopColor="#5e1322" />
        </linearGradient>
        <linearGradient id={gold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f7d791" />
          <stop offset="55%" stopColor="#d9a441" />
          <stop offset="100%" stopColor="#9b6f34" />
        </linearGradient>
        <linearGradient id={cool} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b78be0" />
          <stop offset="100%" stopColor="#5d3a86" />
        </linearGradient>
      </defs>

      <rect width="240" height="180" fill={`url(#${bg})`} />
      <g className="la-art-grid" aria-hidden="true">
        <circle cx="120" cy="88" r="72" className="la-art-halo" />
        <path d="M120 8v164M12 88h216" className="la-art-axis" />
        <circle cx="120" cy="88" r="58" className="la-art-ring" />
      </g>

      <g className="la-art-shape">{plate(topic, { hot, gold, cool })}</g>

      <g className="la-art-ornaments" aria-hidden="true">
        <path d="M10 26V10h16M214 10h16v16M230 154v16h-16M26 170H10v-16" />
        <circle cx="22" cy="22" r="2.2" />
        <circle cx="218" cy="22" r="2.2" />
        <circle cx="218" cy="158" r="2.2" />
        <circle cx="22" cy="158" r="2.2" />
        <circle cx="42" cy="46" r="1.4" className="la-art-dust" />
        <circle cx="198" cy="52" r="1.8" className="la-art-dust" />
        <circle cx="188" cy="132" r="1.3" className="la-art-dust" />
        <circle cx="54" cy="126" r="1.5" className="la-art-dust" />
      </g>
    </svg>
  );
}

function plate(
  topic: ArtTopic,
  ids: { hot: string; gold: string; cool: string },
): ReactNode {
  const hot = `url(#${ids.hot})`;
  const gold = `url(#${ids.gold})`;
  const cool = `url(#${ids.cool})`;
  const ink = "#2a0d14";
  const ivory = "#f5e6cd";

  switch (topic) {
    case "heart":
      return (
        <g>
          <path
            d="M120 132c-8-10-38-30-42-54-3-17 9-30 24-30 8 0 14 4 18 10 4-6 10-10 18-10 15 0 27 13 24 30-4 24-34 44-42 54z"
            fill={hot}
            stroke={ink}
            strokeWidth="2.4"
          />
          <path d="M120 58c-2 22-1 46 0 68" fill="none" stroke="#f7b6be" strokeOpacity="0.55" strokeWidth="2" />
          <path d="M104 76c8 2 14 8 16 16M136 76c-8 2-14 8-16 16" fill="none" stroke="#f7b6be" strokeOpacity="0.42" strokeWidth="2" />
          <path d="M114 46c-2-12 4-20 14-22M126 46c2-10 8-16 18-16M108 48c-10-8-12-18-8-28" fill="none" stroke={hot} strokeWidth="7" strokeLinecap="round" />
          <path d="M70 146h24l8-14 10 26 10-20 8 8h40" fill="none" stroke={gold} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="146" cy="40" r="4" fill={gold} />
        </g>
      );
    case "brain":
      return (
        <g>
          <path
            d="M84 54c-14 2-22 14-20 28-10 6-12 22-2 32-4 14 6 26 20 26 8 10 24 10 32 2V50c-10-8-22-2-30 4z"
            fill={cool}
            stroke={ink}
            strokeWidth="2.4"
          />
          <path
            d="M138 52c12-8 26-2 30 10 10 4 14 16 8 26 8 10 4 24-8 28-4 12-18 18-30 10-8-4-10-12-8-20"
            fill={hot}
            stroke={ink}
            strokeWidth="2.4"
          />
          <path d="M70 76c8 2 14 8 16 16M64 108c10-2 18 2 24 10M86 70c8 6 12 14 12 24M150 76c8-4 16-4 24 0M146 104c10 4 18 2 26-4" fill="none" stroke={ivory} strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
          <path d="M120 138v16M120 154l-12 8M120 154l12 8" fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round" />
          <g fill={gold}>
            <circle cx="62" cy="48" r="2.6" />
            <circle cx="178" cy="42" r="3" />
            <circle cx="192" cy="120" r="2.2" />
          </g>
          <path d="M62 48l22 14M178 42l-24 14M192 120l-26-8" fill="none" stroke={gold} strokeOpacity="0.45" strokeWidth="1.2" />
        </g>
      );
    case "lungs":
      return (
        <g>
          <path d="M120 34v54" fill="none" stroke={gold} strokeWidth="6" strokeLinecap="round" />
          <path d="M120 60c-10 0-18 6-22 14M120 60c10 0 18 6 22 14M120 76c-8 4-14 10-18 18M120 76c8 4 14 10 18 18" fill="none" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M108 60c-24-2-42 16-44 42-2 24 12 38 32 34 14-3 20-14 20-30V66c0-4-3-6-8-6z"
            fill={hot}
            stroke={ink}
            strokeWidth="2.4"
          />
          <path
            d="M132 60c24-2 42 16 44 42 2 24-12 38-32 34-14-3-20-14-20-30V66c0-4 3-6 8-6z"
            fill={hot}
            stroke={ink}
            strokeWidth="2.4"
          />
          <path d="M80 94c8 4 12 12 12 22M160 94c-8 4-12 12-12 22M86 118c6 2 10 6 12 12M154 118c-6 2-10 6-12 12" fill="none" stroke={ivory} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
          <path d="M62 54c-6-6-6-16 2-22M178 54c6-6 6-16-2-22" fill="none" stroke={gold} strokeWidth="2" strokeLinecap="round" />
          <circle cx="120" cy="34" r="5" fill={gold} />
        </g>
      );
    case "cells":
      return (
        <g>
          <g fill="none" stroke={gold} strokeOpacity="0.32" strokeWidth="1.2">
            <path d="M120 30v116M62 88h116M80 46l80 84M160 46L80 130" />
          </g>
          <g>
            <circle cx="96" cy="74" r="22" fill={hot} stroke={ink} strokeWidth="2.2" />
            <circle cx="96" cy="74" r="8" fill="#3a0f1c" stroke={gold} strokeWidth="2" />
            <circle cx="146" cy="96" r="25" fill={cool} stroke={ink} strokeWidth="2.2" />
            <circle cx="146" cy="96" r="9" fill="#26133f" stroke={gold} strokeWidth="2" />
            <circle cx="112" cy="122" r="18" fill="#c9853f" stroke={ink} strokeWidth="2.2" />
            <circle cx="112" cy="122" r="6.5" fill="#3f2310" stroke={gold} strokeWidth="2" />
            <circle cx="88" cy="70" r="3" fill={ivory} opacity="0.7" />
            <circle cx="138" cy="90" r="3" fill={ivory} opacity="0.7" />
            <circle cx="106" cy="118" r="2.4" fill={ivory} opacity="0.7" />
          </g>
          <path d="M128 138c8 8 18 10 28 6M60 112c-8 2-12 8-12 16" fill="none" stroke={gold} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "immune":
      return (
        <g>
          <path
            d="M120 28l46 16v38c0 30-18 52-46 66-28-14-46-36-46-66V44z"
            fill={hot}
            stroke={ink}
            strokeWidth="2.4"
          />
          <path d="M120 42l34 12v30c0 22-13 39-34 50-21-11-34-28-34-50V54z" fill="none" stroke={gold} strokeOpacity="0.6" strokeWidth="2" />
          <path d="M120 64v64M100 82h40" fill="none" stroke={ivory} strokeWidth="8" strokeLinecap="round" />
          <g fill={gold}>
            <circle cx="58" cy="58" r="5" />
            <circle cx="186" cy="66" r="4" />
            <circle cx="188" cy="128" r="5" />
            <circle cx="54" cy="126" r="4" />
          </g>
          <path d="M64 62l16 10M180 70l-18 10M182 122l-18-8M60 122l18-8" fill="none" stroke={gold} strokeOpacity="0.5" strokeWidth="1.5" />
        </g>
      );
    case "body":
      return (
        <g>
          <circle cx="120" cy="38" r="16" fill={hot} stroke={ink} strokeWidth="2.2" />
          <path d="M120 56v72M120 62c-12 0-20 6-26 14M120 62c12 0 20 6 26 14M120 86c-8 0-14 4-18 10M120 86c8 0 14 4 18 10" fill="none" stroke={hot} strokeWidth="8" strokeLinecap="round" />
          <path d="M94 76l-8 44M146 76l8 44M120 128l-10 34M120 128l10 34" fill="none" stroke={hot} strokeOpacity="0.75" strokeWidth="6" strokeLinecap="round" />
          <circle cx="120" cy="76" r="9" fill={gold} stroke={ink} strokeWidth="1.6" />
          <circle cx="120" cy="104" r="7" fill={gold} stroke={ink} strokeWidth="1.6" />
          <circle cx="104" cy="108" r="4.5" fill={gold} stroke={ink} strokeWidth="1.4" />
          <circle cx="136" cy="108" r="4.5" fill={gold} stroke={ink} strokeWidth="1.4" />
          <path d="M72 40c-10 18-10 42 0 62M168 40c10 18 10 42 0 62" fill="none" stroke={gold} strokeOpacity="0.4" strokeWidth="2" strokeDasharray="4 6" />
        </g>
      );
    case "firstaid":
      return (
        <g>
          <rect x="58" y="62" width="124" height="76" rx="16" fill={ivory} stroke={ink} strokeWidth="2.6" />
          <rect x="58" y="62" width="124" height="22" rx="12" fill={hot} stroke={ink} strokeWidth="2.4" />
          <path d="M92 62c0-14 8-22 28-22s28 8 28 22" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" />
          <path d="M92 62c0-14 8-22 28-22s28 8 28 22" fill="none" stroke={gold} strokeWidth="3.4" strokeLinecap="round" />
          <rect x="110" y="88" width="20" height="42" rx="4" fill="#b91f35" />
          <rect x="96" y="102" width="48" height="14" rx="4" fill="#b91f35" />
          <path d="M72 146h36l8-10 10 20 10-16 7 6h30" fill="none" stroke={gold} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="180" cy="48" r="4" fill={gold} />
        </g>
      );
    case "cpr":
      return (
        <g>
          <path d="M120 130c-6-8-30-24-34-42-2-13 7-23 18-23 7 0 12 3 16 8 4-5 9-8 16-8 11 0 20 10 18 23-4 18-28 34-34 42z" fill={hot} stroke={ink} strokeWidth="2.2" />
          <g fill={ivory} stroke={ink} strokeWidth="2.2">
            <path d="M86 52c-10-4-22 2-26 12-4 12 2 22 10 26 8 4 18 2 24-4l20 22-18 14 12 14 26-22c6-6 6-16 0-22l-24-24c-6-6-16-8-24-16z" />
            <path d="M154 52c10-4 22 2 26 12 4 12-2 22-10 26-8 4-18 2-24-4l-20 22 18 14-12 14-26-22c-6-6-6-16 0-22l24-24c6-6 16-8 24-16z" />
          </g>
          <path d="M64 132h28l8-12 10 24 10-18 7 6h28" fill="none" stroke={gold} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M120 110v-22M109 99l11-11 11 11" fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "emergency":
      return (
        <g>
          <path d="M120 30l58 96H62z" fill={hot} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M120 58v42" fill="none" stroke={ivory} strokeWidth="8" strokeLinecap="round" />
          <circle cx="120" cy="112" r="5.5" fill={ivory} />
          <path d="M120 22v-8M74 46l-8-8M166 46l8-8M50 100H40M190 100h10" fill="none" stroke={gold} strokeWidth="3" strokeLinecap="round" />
          <path d="M84 146h72" stroke={gold} strokeWidth="3" strokeLinecap="round" />
          <circle cx="58" cy="136" r="6" fill="none" stroke={gold} strokeWidth="2" />
          <circle cx="182" cy="136" r="6" fill="none" stroke={gold} strokeWidth="2" />
        </g>
      );
    case "infection":
      return (
        <g>
          <circle cx="120" cy="88" r="34" fill={hot} stroke={ink} strokeWidth="2.4" />
          <g stroke={hot} strokeWidth="6" strokeLinecap="round">
            <path d="M120 54v-18M120 122v18M86 88H68M154 88h18M96 64L84 52M144 64l12-12M96 112l-12 12M144 112l12 12" />
          </g>
          <g fill={gold} stroke={ink} strokeWidth="1.6">
            <circle cx="120" cy="36" r="6" />
            <circle cx="120" cy="140" r="6" />
            <circle cx="68" cy="88" r="6" />
            <circle cx="172" cy="88" r="6" />
            <circle cx="84" cy="52" r="5" />
            <circle cx="156" cy="52" r="5" />
            <circle cx="84" cy="124" r="5" />
            <circle cx="156" cy="124" r="5" />
          </g>
          <g fill="#3a0c18">
            <circle cx="108" cy="80" r="5" />
            <circle cx="132" cy="80" r="5" />
            <circle cx="120" cy="102" r="5" />
            <circle cx="104" cy="98" r="3.4" />
            <circle cx="136" cy="98" r="3.4" />
          </g>
          <circle cx="116" cy="72" r="5" fill={ivory} opacity="0.4" />
        </g>
      );
    case "medicine":
      return (
        <g>
          <rect x="74" y="72" width="92" height="80" rx="14" fill={ivory} stroke={ink} strokeWidth="2.6" />
          <rect x="88" y="52" width="64" height="22" rx="8" fill={hot} stroke={ink} strokeWidth="2.4" />
          <rect x="104" y="44" width="32" height="12" rx="5" fill={gold} stroke={ink} strokeWidth="2.2" />
          <rect x="108" y="90" width="24" height="48" rx="6" fill="#b91f35" />
          <rect x="96" y="102" width="48" height="24" rx="6" fill="#b91f35" />
          <g transform="rotate(-28 168 126)">
            <rect x="140" y="112" width="58" height="26" rx="13" fill={gold} stroke={ink} strokeWidth="2.4" />
            <path d="M169 112v26" stroke={ink} strokeWidth="2.2" />
            <rect x="142" y="114" width="26" height="22" rx="11" fill={hot} />
          </g>
          <circle cx="62" cy="50" r="4" fill={gold} opacity="0.8" />
          <circle cx="54" cy="64" r="2.4" fill={gold} opacity="0.6" />
        </g>
      );
    case "poison":
      return (
        <g>
          <rect x="86" y="66" width="68" height="88" rx="14" fill={ivory} stroke={ink} strokeWidth="2.6" />
          <rect x="102" y="42" width="36" height="26" rx="6" fill={gold} stroke={ink} strokeWidth="2.4" />
          <rect x="98" y="36" width="44" height="12" rx="5" fill={hot} stroke={ink} strokeWidth="2.2" />
          <path d="M120 86l24 40H96z" fill={hot} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M120 99v14" stroke={ivory} strokeWidth="5" strokeLinecap="round" />
          <circle cx="120" cy="120" r="3.2" fill={ivory} />
          <g fill="none" stroke={gold} strokeWidth="2.2" strokeLinecap="round">
            <path d="M64 100c-8-8-8-20 0-26M176 100c8-8 8-20 0-26M52 146c10 6 22 6 32 0M156 146c10 6 22 6 32 0" />
          </g>
          <circle cx="66" cy="122" r="3" fill={gold} />
          <circle cx="176" cy="122" r="3" fill={gold} />
        </g>
      );
    case "mental":
      return (
        <g>
          <path d="M112 40c-26 0-46 20-46 46 0 18 10 30 22 40 6 6 8 14 8 22v10h46V56c-8-10-18-16-30-16z" fill={cool} stroke={ink} strokeWidth="2.4" />
          <path d="M118 56c10 6 14 18 14 30s-4 24-14 32" fill="none" stroke={ivory} strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M98 74c6 2 10 6 12 12M96 96c6 0 10 2 14 6" fill="none" stroke={ivory} strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
          <path d="M150 104c4-6 14-4 16 4 2 8-4 16-12 20-2-10-8-16-4-24z" fill={hot} />
          <path d="M142 138h26M150 148h16" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
          <g fill={gold}>
            <circle cx="166" cy="46" r="2.6" />
            <circle cx="184" cy="62" r="1.8" />
            <circle cx="60" cy="54" r="2" />
          </g>
        </g>
      );
    case "child":
      return (
        <g>
          <circle cx="104" cy="60" r="24" fill="#f0c9a8" stroke={ink} strokeWidth="2.4" />
          <path d="M80 56c2-20 14-30 28-30s26 10 26 26c-8-4-18-6-28-4-10 2-18 6-26 8z" fill="#3a1f17" stroke={ink} strokeWidth="2.2" />
          <circle cx="96" cy="62" r="3.2" fill={ink} />
          <circle cx="114" cy="62" r="3.2" fill={ink} />
          <path d="M100 72q5 4 10 0" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <path d="M76 106c6-14 18-20 30-20s24 6 30 20l8 40H68z" fill={hot} stroke={ink} strokeWidth="2.4" />
          <path d="M104 88v46" stroke={gold} strokeWidth="3" />
          <rect x="160" y="46" width="22" height="86" rx="11" fill={ivory} stroke={ink} strokeWidth="2.4" />
          <rect x="165" y="86" width="12" height="36" rx="6" fill="#b91f35" />
          <circle cx="171" cy="130" r="8" fill={gold} stroke={ink} strokeWidth="2" />
          <path d="M171 134v14" stroke={ink} strokeWidth="2" />
        </g>
      );
    case "environment":
      return (
        <g>
          <circle cx="104" cy="76" r="30" fill={gold} stroke={ink} strokeWidth="2.4" />
          <g stroke={gold} strokeWidth="5" strokeLinecap="round">
            <path d="M104 30v-12M104 122v14M62 34l8 10M138 34l-8 10M52 76H38M160 76h12" />
          </g>
          <path d="M84 74q6 8 12 0M108 74q6 8 12 0" stroke={ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M96 88q8 6 16 0" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M172 90c-14 18-22 30-22 42 0 12 10 20 22 20s22-8 22-20c0-12-8-24-22-42z" fill={hot} stroke={ink} strokeWidth="2.4" />
          <path d="M164 130c2 8 8 12 16 12" fill="none" stroke={ivory} strokeOpacity="0.6" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M72 142c10-8 20-8 30 0s20 8 30 0" fill="none" stroke={gold} strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case "evidence":
      return (
        <g>
          <rect x="58" y="40" width="94" height="112" rx="10" fill={ivory} stroke={ink} strokeWidth="2.6" />
          <path d="M74 60h48M74 76h60M74 92h40M74 108h54" stroke="#8a7264" strokeWidth="4" strokeLinecap="round" />
          <rect x="74" y="122" width="12" height="18" rx="3" fill={hot} />
          <rect x="92" y="114" width="12" height="26" rx="3" fill={gold} />
          <rect x="110" y="120" width="12" height="20" rx="3" fill={hot} />
          <circle cx="156" cy="96" r="28" fill="rgba(217,164,65,0.16)" stroke={gold} strokeWidth="5" />
          <path d="M176 116l22 22" stroke={gold} strokeWidth="8" strokeLinecap="round" />
          <path d="M144 96l8 8 16-18" fill="none" stroke={ivory} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "lab":
      return (
        <g>
          <path d="M96 42h48M104 42v34l-28 58c-4 8 2 18 12 18h64c10 0 16-10 12-18l-28-58V42" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M96 42h48M104 42v34l-28 58c-4 8 2 18 12 18h64c10 0 16-10 12-18l-28-58V42" fill="none" stroke={ivory} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M88 120h64l-10 20c-2 4-6 6-10 6h-24c-4 0-8-2-10-6z" fill={hot} />
          <circle cx="112" cy="112" r="4" fill={gold} />
          <circle cx="128" cy="104" r="3" fill={gold} />
          <circle cx="138" cy="114" r="2.4" fill={gold} />
          <path d="M152 140l26 16M64 156h54" stroke={gold} strokeWidth="5" strokeLinecap="round" />
          <circle cx="178" cy="52" r="14" fill="none" stroke={gold} strokeWidth="3" />
          <path d="M178 44v8l6 4" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case "vitals":
      return (
        <g>
          <circle cx="120" cy="90" r="44" fill="rgba(20,8,12,0.6)" stroke={gold} strokeWidth="4" />
          <path d="M120 90L92 68" stroke={hot} strokeWidth="5" strokeLinecap="round" />
          <circle cx="120" cy="90" r="6" fill={gold} stroke={ink} strokeWidth="2" />
          <g stroke={gold} strokeWidth="2.4" strokeLinecap="round">
            <path d="M120 52v8M120 120v8M82 90h8M150 90h8M93 63l6 6M141 111l6 6M147 63l-6 6M99 111l-6 6" />
          </g>
          <path d="M62 148h28l8-14 10 26 10-18 7 6h34" fill="none" stroke={hot} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M170 44c-10 14-16 24-16 34 0 10 8 16 16 16s16-6 16-16c0-10-6-20-16-34z" fill={hot} stroke={ink} strokeWidth="2.2" />
          <path d="M164 76c2 6 6 8 12 8" fill="none" stroke={ivory} strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "publichealth":
      return (
        <g>
          <circle cx="120" cy="88" r="46" fill="rgba(200,133,63,0.18)" stroke={gold} strokeWidth="3.4" />
          <path d="M74 88h92M120 42c-16 14-24 30-24 46s8 32 24 46M120 42c16 14 24 30 24 46s-8 32-24 46M82 64h76M82 112h76" fill="none" stroke={gold} strokeOpacity="0.55" strokeWidth="2" />
          <g fill={hot} stroke={ink} strokeWidth="1.8">
            <circle cx="98" cy="70" r="6" />
            <circle cx="138" cy="66" r="5" />
            <circle cx="112" cy="102" r="6" />
            <circle cx="146" cy="106" r="5" />
          </g>
          <path d="M104 70l28-4M104 74l6 24M142 108l-24-6M126 66l14 36" fill="none" stroke={ivory} strokeOpacity="0.45" strokeWidth="1.6" />
          <path d="M62 42c-8 6-8 18 0 24M178 42c8 6 8 18 0 24" fill="none" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="120" cy="36" r="3.4" fill={gold} />
        </g>
      );
    default:
      return null;
  }
}
